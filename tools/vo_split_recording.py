#!/usr/bin/env python3
"""One long recording of the game's lines -> one clip per line, with when each word is said in it.

    ~/tillu-tools/venv/bin/python tools/vo_split_recording.py "voice .mp3" --read docs/VO_RECORDING_SCRIPT.txt
        --check           only report what it found (nothing is written)
        --keys k1 k2 ...  these lines only

--read is the text the recording was made from: its lines, one per row, in the order they are said.
(The venv in ~/tillu-tools has torch, transformers, numpy and soundfile; ffmpeg is in ~/tillu-tools/ffmpeg.)

Written 2026-12-23 for the user's recording of the whole new script (voice .mp3, 9 min 36 s: the 174 lines
of docs/VO_RECORDING_SCRIPT.txt read one after another, in the script's order, not the game's). How:

1. The recording's phrases: the stretches of voice between its silences (below -55 dB for 0.1 s or more;
   the voice stops between lines and between most sentences). Every cut is made in a silence.
2. Whisper (openai/whisper-large-v3-turbo, already downloaded: it runs offline) writes down what is said,
   with a time for each word. It hears the recording in pieces of at most 28 s, cut in silences; the encoder
   keeps no attention maps and the word times come from the decoder's alignment heads, so it fits in memory.
   Kept in ~/.cache/golden-swap/vo/<the recording's sha1>.json.
3. Whisper's words are matched, in order, to the words of the --read lines, so each line's words (and its
   first word's time) are known. Whisper's times run late and wander (here 0.2 s, up to 0.4 s), so each
   line starts at a phrase: the one whose start is nearest its first word's time, all lines in order.
4. Each line of the game (tools/vo_script.json) is then taken from the --read line that says it: the
   whole line, or a sentence of it that has a silence before and after it ("How many pencils were in
   the box originally?"). Words must be the same; a number or a name never differs ("Zippy" for Swappy,
   "x = <value>" for x = 4: such a line is left to the device voice and listed, to be recorded).
   A line said more than once: where Whisper heard it best, then the first time.
5. Each clip runs from just before its voice starts to just after it stops (PRE, POST: silence only,
   never the next line), with 5 ms and 20 ms fades, at the recording's own loudness:
   assets/vo/en/<key>.mp3 (mono, 44.1 kHz, 128 kb/s). When each of its words is said goes to
   tools/vo_words.json with the clip's size, and tools/vo_build.py puts it in js/vo_lines.js, so the
   caption types each word as it is said (and what a line names comes in on its word). A word that opens a
   phrase starts as its sound starts; the others at Whisper's time, moved as much as their phrase's first.
6. JOINS: a line the recording has in two parts, each a phrase by itself ("Now," and "Find the right-hand
   side."), joined with the pause the recording has after the first. PITCH: Swappy's own line is made
   higher (voice and pitch together, the length kept) so it sounds like a small animal (asked 2026-12-22).

Then tools/make_vo_script.py lists the lines still without a clip (docs/VO_LINES_TO_MAKE.txt) and
tools/vo_build.py rebuilds js/vo_lines.js; both are run at the end.
"""
import difflib
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, "tools", "vo_script.json")
CLIPS = os.path.join(ROOT, "assets", "vo", "en")
WORDS = os.path.join(ROOT, "tools", "vo_words.json")
CACHE = os.path.expanduser("~/.cache/golden-swap/vo")
MODEL = "openai/whisper-large-v3-turbo"

QUIET_DB = -55.0  # a 10 ms frame below this is silence (the recording's pauses are digital silence)
MIN_GAP = 0.10  # s: the shortest silence that splits two phrases
PRE, POST = 0.05, 0.15  # s of silence kept before a line's voice starts and after it stops
JOINS = {"checkFindRhsNow": ["Now,", "Find the right-hand side."]}
PITCH = {"zippyChecked": 1.35}  # Swappy's "Phew! Good thing we checked!": 1.35 times higher (5 semitones)


def ffmpeg():
    for p in (shutil.which("ffmpeg"), os.path.expanduser("~/tillu-tools/ffmpeg/bin/ffmpeg")):
        if p and os.path.exists(p):
            return p
    sys.exit("ffmpeg not found (it is in ~/tillu-tools/ffmpeg/bin)")


# ------------------------------------------------------------------ words -> units
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
NUMBERS = set(ONES) | set(TENS[2:]) | {"hundred", "thousand"}
NAMES = {"swappy", "cluster", "zippy"}


def num(n):
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000:
        r = n % 100
        return ONES[n // 100] + " hundred" + ("" if r == 0 else " and " + num(r))
    r = n % 1000
    return num(n // 1000) + " thousand" + ("" if r == 0 else " " + num(r))


SYM = {"=": " equals ", "+": " plus ", "−": " minus ", "×": " times ", "÷": " divided by ", "≠": " is not equal to "}


def units(text):
    """What a piece of text sounds like, as plain lowercase words: "x + 3 = 8" -> x plus three equals eight,
    "₹45" -> forty five rupees, "2x" -> two x, "LHS" -> l h s, "8-unit" -> eight unit. The same for a line
    of the game, a line of the script and what Whisper heard, so they can be compared word by word."""
    s = str(text)
    for mark in ("{{", "}}", "##", "⟦", "⟧", "<<", ">>", "[[", "]]"):
        s = s.replace(mark, " ")
    s = s.replace("…", " ").replace("’", "'").replace("‘", "'")
    s = re.sub(r"₹\s*(\d+)", lambda m: " " + num(int(m.group(1))) + " rupees ", s)
    s = re.sub(r"\b(LHS|RHS)\b", lambda m: " " + " ".join(m.group(1)) + " ", s, flags=re.I)
    for k, v in SYM.items():
        s = s.replace(k, v)
    s = re.sub(r"(?<=[\dx\s])-(?=\s*[\dx])", " minus ", s)
    s = re.sub(r"(\d+)(?=[a-z])", lambda m: num(int(m.group(1))) + " ", s)
    s = re.sub(r"\d+", lambda m: " " + num(int(m.group(0))) + " ", s)
    s = re.sub(r"[^a-z]+", " ", s.lower().replace("'", ""))
    return s.split()


CMP = {}


def cost(a, b):
    """0 for the same word, 0.3 for the same word spelt a little otherwise (Swoppy, Wohoo), else 1.3."""
    if a == b:
        return 0.0
    if (a, b) not in CMP:
        CMP[(a, b)] = 0.3 if difflib.SequenceMatcher(None, a, b).ratio() >= 0.75 else 1.3
    return CMP[(a, b)]


def align(A, B, gap_a=1.0, gap_b=1.0):
    """A against B, in order: (total cost, for each of A's units B's index or None)."""
    n, m = len(A), len(B)
    D = [[0.0] * (m + 1) for _ in range(n + 1)]
    T = [bytearray(m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        D[i][0], T[i][0] = i * gap_a, 1
    for j in range(1, m + 1):
        D[0][j], T[0][j] = j * gap_b, 2
    for i in range(1, n + 1):
        a, Di, Dp, Ti = A[i - 1], D[i], D[i - 1], T[i]
        for j in range(1, m + 1):
            d = Dp[j - 1] + cost(a, B[j - 1])
            u = Dp[j] + gap_a
            l_ = Di[j - 1] + gap_b
            if d <= u and d <= l_:
                Di[j] = d
            elif u <= l_:
                Di[j], Ti[j] = u, 1
            else:
                Di[j], Ti[j] = l_, 2
    match, i, j = [None] * n, n, m
    while i > 0 or j > 0:
        t = T[i][j]
        if t == 0:
            match[i - 1] = j - 1
            i, j = i - 1, j - 1
        elif t == 1:
            i -= 1
        else:
            j -= 1
    return D[n][m], match


def same_words(game, said):
    """Does `said` (units) say the game's line `game` (units)? (ok, cost): at most one word missed, added or
    different in a line of 8 words or more (none in a shorter one), and never a number or a name."""
    if not said:
        return False, 99.0
    c, match = align(game, said)
    used = {x for x in match if x is not None}
    bad = [game[i] for i in range(len(game)) if match[i] is None or cost(game[i], said[match[i]]) > 1]
    bad += [said[match[i]] for i in range(len(game)) if match[i] is not None and cost(game[i], said[match[i]]) > 1]
    extra = [said[j] for j in range(len(said)) if j not in used]
    n_bad = sum(1 for i in range(len(game)) if match[i] is None or cost(game[i], said[match[i]]) > 1) + len(extra)
    ok = n_bad <= (1 if len(game) >= 8 else 0) and not any(w in NUMBERS or w in NAMES for w in bad + extra)
    return ok, c


# ------------------------------------------------------------------ the recording
def decode(src, tmp):
    ff = ffmpeg()
    w16, w44 = os.path.join(tmp, "r16.wav"), os.path.join(tmp, "r44.wav")
    for out, rate, fmt in ((w16, 16000, "pcm_f32le"), (w44, 44100, "pcm_s16le")):
        subprocess.run([ff, "-hide_banner", "-loglevel", "error", "-y", "-i", src, "-ac", "1", "-ar", str(rate),
                        "-c:a", fmt, out], check=True)
    return sf.read(w16, dtype="float32")[0], sf.read(w44, dtype="float32")[0]


def frames_db(a, sr):
    hop = sr // 100
    n = len(a) // hop
    rms = np.sqrt((a[: n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
    return 20 * np.log10(rms + 1e-9)


def phrases(db):
    """The stretches of voice between silences: [{ on, off, lim_a, lim_b }] (s; lim: the far ends of the
    silences round it, as far as a clip of it may reach)."""
    q = db < QUIET_DB
    runs, s = [], None
    for f, v in enumerate(q):
        if v and s is None:
            s = f
        if not v and s is not None:
            if f - s >= MIN_GAP * 100 or s == 0:
                runs.append((s / 100, f / 100))
            s = None
    end = len(db) / 100
    if s is not None:
        runs.append((s / 100, end))
    if not runs or runs[0][0] > 0:
        runs.insert(0, (0.0, 0.0))
    if runs[-1][1] < end:
        runs.append((end, end))
    return [{"on": r0[1], "off": r1[0], "lim_a": r0[0], "lim_b": r1[1]}
            for r0, r1 in zip(runs[:-1], runs[1:]) if r1[0] - r0[1] >= 0.04]


def timed_words(src, a16, P):
    """Whisper's words over the whole recording, each with its time: [{text, timestamp: [start, end]}]."""
    with open(src, "rb") as f:
        sha = hashlib.sha1(f.read()).hexdigest()
    os.makedirs(CACHE, exist_ok=True)
    cached = os.path.join(CACHE, sha + ".json")
    if os.path.exists(cached):
        with open(cached) as f:
            return json.load(f)["chunks"]
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
    os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")
    import torch
    from transformers import WhisperForConditionalGeneration, WhisperProcessor

    dev = "mps" if torch.backends.mps.is_available() else "cpu"
    proc = WhisperProcessor.from_pretrained(MODEL)
    model = WhisperForConditionalGeneration.from_pretrained(MODEL, attn_implementation="eager", torch_dtype=torch.float32)
    model = model.to(dev).eval()
    tok = proc.tokenizer
    mids = [int((P[k]["off"] + P[k + 1]["on"]) * 50) for k in range(len(P) - 1) if P[k + 1]["on"] - P[k]["off"] >= 0.2]
    end = int(len(a16) / 160)
    cuts = [0]
    while end - cuts[-1] > 2800:  # pieces of at most 28 s, cut in silences
        c = [m for m in mids if cuts[-1] + 300 < m <= cuts[-1] + 2800]
        cuts.append(c[-1] if c else cuts[-1] + 2800)
    cuts.append(end)
    words = []
    for a, b in zip(cuts[:-1], cuts[1:]):
        feats = proc(a16[a * 160 : b * 160], sampling_rate=16000, return_tensors="pt").input_features.to(dev)
        with torch.no_grad():
            enc = model.get_encoder()(feats)  # (no attention maps kept: only the decoder's are needed)
            out = model.generate(encoder_outputs=enc, language="en", task="transcribe", return_token_timestamps=True,
                                 return_dict_in_generate=True, max_new_tokens=400)
        seq, ts = out["sequences"][0].tolist(), out["token_timestamps"][0].tolist()
        piece, last = [], None
        for i, t in enumerate(seq):
            if t >= tok.eos_token_id or t in tok.all_special_ids:
                continue
            txt = tok.decode([t])
            if not piece or txt.startswith(" "):
                piece.append({"text": txt, "timestamp": [a / 100 + ts[i], None]})
            else:
                piece[-1]["text"] += txt
            last = i
        for k, w in enumerate(piece):  # a word ends where the next starts
            nxt = piece[k + 1]["timestamp"][0] if k + 1 < len(piece) else a / 100 + ts[min(last + 1, len(ts) - 1)] + 0.25
            w["timestamp"][1] = max(w["timestamp"][0] + 0.05, nxt)
        words += piece
        print(f"  heard {b / 100:6.1f} s of {end / 100:.1f} s", file=sys.stderr)
        if dev == "mps":
            torch.mps.empty_cache()
    with open(cached, "w") as f:
        json.dump({"source": os.path.basename(src), "model": MODEL, "chunks": words}, f)
    return words


# ------------------------------------------------------------------ the script's lines in the recording
def read_lines(P, words, read):
    """For each line of the --read script: { units, said (Whisper's words matched to them), p0, p1 (its
    phrases), ph (the phrase each unit is said in), t (each unit's start, s), cuts (the units that open a
    phrase) }, and Whisper's lateness."""
    FU = []  # Whisper's words as units, with times
    for w in words:
        s, e = w["timestamp"]
        us = units(w["text"])
        tot = sum(len(u) + 1 for u in us) or 1
        t = s
        for u in us:
            FU.append((u, t))
            t += (e - s) * (len(u) + 1) / tot
    st = np.array([t for _, t in FU])
    lag = float(np.median([st[np.argmin(np.abs(st - p["on"]))] - p["on"] for p in P[1:]]))
    FU = [(u, t - lag) for u, t in FU]
    RU = [units(line.replace("<value>", " ")) for line in read]
    E = [(i, k) for i, us in enumerate(RU) for k in range(len(us))]
    _, match = align([RU[i][k] for i, k in E], [u for u, _ in FU], 1.0, 0.9)
    L = [{"units": us, "heard": [None] * len(us)} for us in RU]
    for (i, k), j in zip(E, match):
        if j is not None:
            L[i]["heard"][k] = j
    # each line's first word: when Whisper heard it (a line whose first words it missed: earlier, by them)
    T = []
    for ln in L:
        k = next((k for k, j in enumerate(ln["heard"]) if j is not None), None)
        T.append(FU[ln["heard"][k]][1] - 0.3 * k if k is not None else None)
    for i in range(len(T)):
        if T[i] is None:
            T[i] = (T[i - 1] if i else 0.0) + 1.0
    # the phrase each line starts at: nearest its first word, every line later than the one before
    # (a phrase after a short silence, inside a sentence, costs a little more)
    on = [p["on"] for p in P]
    short = [0.15 if k and p["on"] - p["lim_a"] < 0.2 else 0.0 for k, p in enumerate(P)]
    n, m = len(L), len(P)
    INF = float("inf")
    D = [[abs(on[k] - T[0]) + short[k] for k in range(m)]]
    B = [[0] * m]
    for i in range(1, n):
        best, arg, row, brow = INF, -1, [INF] * m, [0] * m
        for k in range(m):
            if k >= 1 and D[i - 1][k - 1] < best:
                best, arg = D[i - 1][k - 1], k - 1
            row[k] = best + abs(on[k] - T[i]) + short[k]
            brow[k] = arg
        D.append(row)
        B.append(brow)
    starts = [min(range(m), key=lambda k: D[n - 1][k])]
    for i in range(n - 1, 0, -1):
        starts.append(B[i][starts[-1]])
    starts.reverse()
    for i, ln in enumerate(L):
        p0 = starts[i]
        p1 = (starts[i + 1] if i + 1 < n else m) - 1
        ln["p0"], ln["p1"] = p0, p1
        # its words' times: each in the phrase it starts in; a phrase's first word on the sound's start
        t = [FU[j][1] if j is not None else None for j in ln["heard"]]
        ph = []
        for k in range(len(t)):
            if t[k] is None:
                ph.append(None)
                continue
            q = p0
            while q < p1 and P[q + 1]["on"] <= t[k] + 0.15:
                q += 1
            ph.append(q)
        for k in range(len(ph)):
            if ph[k] is None:
                ph[k] = ph[k - 1] if k else p0
        if ph:
            ph[0] = p0
        for k in range(1, len(ph)):
            ph[k] = max(ph[k], ph[k - 1])
        cuts = [k for k in range(len(ph)) if k == 0 or ph[k] != ph[k - 1]]
        for c, k in enumerate(cuts):
            k2 = cuts[c + 1] if c + 1 < len(cuts) else len(t)
            p = P[ph[k]]
            known = [x for x in t[k:k2] if x is not None]
            d = max(-0.35, min(0.35, p["on"] - known[0])) if known else 0.0
            for x in range(k, k2):
                t[x] = p["on"] if x == k else (None if t[x] is None else min(p["off"] - 0.05, max(p["on"], t[x] + d)))
            for x in range(k, k2):
                if t[x] is None:
                    nxt = next((y for y in t[x + 1 : k2] if y is not None), p["off"])
                    t[x] = (t[x - 1] + nxt) / 2
        ln["t"], ln["ph"], ln["cuts"] = t, ph, cuts
        got = [j for j in ln["heard"] if j is not None]  # what Whisper heard from its first word to its last
        ln["said"] = [FU[j][0] for j in range(got[0], got[-1] + 1)] if got else []
    return L, lag


def find(game, L, P):
    """Where the recording says the game's line (units): the best { line, a, b (its units in that line),
    on, off, lim_a, lim_b } or None. A whole line before a sentence of one; then the one Whisper heard
    as the line says; then the first."""
    best = None
    for i, ln in enumerate(L):
        us = ln["units"]
        whole_heard = same_words(us, ln["said"])[0]
        for a in ln["cuts"]:
            for b in ln["cuts"][1:] + [len(us)]:
                if b <= a or abs((b - a) - len(game)) > 1:
                    continue
                ok, c = same_words(game, us[a:b])
                if not ok:
                    continue
                whole = (a, b) == (0, len(us))
                score = (0 if whole else 1, 0 if whole_heard else 1, c, i)
                if best is None or score < best["score"]:
                    p0, p1 = ln["ph"][a], ln["ph"][b - 1]
                    best = {"score": score, "line": i, "a": a, "b": b, "whole": whole, "on": P[p0]["on"],
                            "off": P[p1]["off"], "lim_a": P[p0]["lim_a"], "lim_b": P[p1]["lim_b"]}
    return best


def word_times(text, ln, f):
    """[start, end] (s, in the recording) of each word of `text` (split at spaces, as the caption shows
    it), from its units' times in the --read line."""
    t = ln["t"][f["a"] : f["b"]]
    out, k = [], 0
    for tok in text.split():
        n = len(units(tok))
        out.append([t[min(k, len(t) - 1)] if n else None, None])
        k += n
    out[0][0] = f["on"]
    for i in range(1, len(out)):
        out[i][0] = max(out[i][0] if out[i][0] is not None else 0, out[i - 1][0] + 0.03)
    for i in range(len(out)):
        out[i][1] = out[i + 1][0] if i + 1 < len(out) else f["off"]
    return out


# ------------------------------------------------------------------ cutting
def encode(x, dst, pitch=None):
    ff = ffmpeg()
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as t:
        tmp = t.name
    sf.write(tmp, x, 44100, subtype="PCM_16")
    af = ["-af", f"asetrate={44100 * pitch:.0f},aresample=44100,atempo={1 / pitch:.6f}"] if pitch else []
    subprocess.run([ff, "-hide_banner", "-loglevel", "error", "-y", "-i", tmp, *af, "-ac", "1", "-ar", "44100",
                    "-c:a", "libmp3lame", "-b:a", "128k", dst], check=True)
    os.unlink(tmp)


def clip(a44, parts):
    """The samples of a line (its parts joined by the recording's own pause after each) and its words'
    times in the clip."""
    chunks, times, t = [], [], 0.0
    for i, (f, words) in enumerate(parts):
        a = f["on"] if i else max(f["lim_a"], f["on"] - PRE)
        b = min(f["lim_b"], f["off"] + POST) if i == len(parts) - 1 else f["off"]
        x = a44[int(round(a * 44100)) : int(round(b * 44100))].copy()
        if i == 0 and f["on"] - a < PRE:  # (the recording's very first word: the same lead-in as the others)
            pad = PRE - (f["on"] - a)
            x = np.concatenate([np.zeros(int(round(pad * 44100)), dtype=x.dtype), x])
            a -= pad
        times += [[s - a + t, e - a + t] for s, e in words]
        if i < len(parts) - 1:
            x = np.concatenate([x, np.zeros(int(max(0.15, min(0.35, f["lim_b"] - f["off"])) * 44100), dtype=x.dtype)])
        t += len(x) / 44100
        chunks.append(x)
    x = np.concatenate(chunks)
    n_in, n_out = min(len(x), 220), min(len(x), 882)  # 5 ms in, 20 ms out
    x[:n_in] *= np.linspace(0, 1, n_in)
    x[len(x) - n_out :] *= np.linspace(1, 0, n_out)
    return x, times


def main():
    args = sys.argv[1:]
    if not args or "--read" not in args:
        sys.exit(__doc__)
    src = os.path.abspath(args[0])
    read_path = args[args.index("--read") + 1]
    check = "--check" in args
    only = args[args.index("--keys") + 1 :] if "--keys" in args else None
    with open(read_path, encoding="utf-8") as f:
        read = [x.strip() for x in f if x.strip()]
    with open(SCRIPT, encoding="utf-8") as f:
        script = json.load(f)
    if only:
        script = [e for e in script if e["key"] in only]
    tmp = tempfile.mkdtemp()
    a16, a44 = decode(src, tmp)
    db = frames_db(a44, 44100)
    P = phrases(db)
    words = timed_words(src, a16, P)
    L, lag = read_lines(P, words, read)
    print(f"{os.path.basename(src)}: {len(a44) / 44100:.1f} s, {len(P)} phrases, {len(words)} words heard "
          f"(Whisper's times {lag:.2f} s late, corrected); {len(read)} lines read")
    doubt = [(i, ln) for i, ln in enumerate(L) if not same_words(ln["units"], ln["said"])[0]]
    if doubt:
        print("Read lines Whisper heard otherwise there (check these by ear):")
        for i, ln in doubt:
            print(f"  {i + 1:3d} {P[ln['p0']]['on']:7.2f}-{P[ln['p1']]['off']:7.2f} s  read:  {read[i]}\n"
                  f"{'':23s}heard: {' '.join(ln['said'])}")
    found, missing, report = {}, [], []
    for ent in script:
        key = ent["key"]
        texts = JOINS.get(key, [ent["line"]])
        parts = []
        for text in texts:
            f = find(units(text), L, P)
            if not f:
                break
            parts.append((f, word_times(text, L[f["line"]], f)))
        if len(parts) < len(texts):
            missing.append(key)
            continue
        found[key] = parts
        where = " + ".join(f"line {f['line'] + 1}" + ("" if f["whole"] else " (a sentence of it)") for f, _ in parts)
        report.append(f"  {key:16s} {parts[0][0]['on']:7.2f}-{parts[-1][0]['off']:7.2f} s  {where}")
    print(f"Found {len(found)} of {len(script)} lines:")
    print("\n".join(report))
    if missing:
        print("Not in the recording as the game says them (the device voice keeps reading them): " + ", ".join(missing))
    if check:
        return
    os.makedirs(CLIPS, exist_ok=True)
    timed = {}
    if os.path.exists(WORDS):
        with open(WORDS, encoding="utf-8") as f:
            timed = json.load(f)
    for key, parts in found.items():
        x, times = clip(a44, parts)
        dst = os.path.join(CLIPS, key + ".mp3")
        encode(x, dst, PITCH.get(key))
        timed[key] = {
            "bytes": os.path.getsize(dst),
            "words": [round(v, 2) for s, e in times for v in (s, e)],
            "from": f"{os.path.basename(src)} " + " + ".join(f"{f['on']:.2f}-{f['off']:.2f} s" for f, _ in parts),
        }
    with open(WORDS, "w", encoding="utf-8") as f:
        json.dump(dict(sorted(timed.items())), f, indent=0, ensure_ascii=False)
        f.write("\n")
    print(f"{len(found)} clips -> assets/vo/en/, their word timings -> tools/vo_words.json")
    for tool in ("make_vo_script.py", "vo_build.py"):
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", tool)], check=True)
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
