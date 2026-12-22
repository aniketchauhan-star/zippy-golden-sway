#!/usr/bin/env python3
"""Makes every sound of Zippy's Golden Swap: the sound effects, the night behind the game and the three
pieces of music, all cut from real recordings (needs ffmpeg and numpy; curl to fetch).

Asked 2026-12-18: "change the sound effects of the animals, and the BG music should change. Use another BG
music for class 8 students... all the sound effects of animal and other need to be changed. I want natural,
not AI generated." So nothing here is made by a synthesiser or by AI:
- the animals are animals where a recording exists: Swappy (a small golden furry animal, like a kinkajou)
  is a baby kinkajou, Geoffroy's tamarins, spider monkeys and a vervet monkey, recorded at zoos; the gorilla
  roars with a real alpha gorilla's roar (recorded at a zoo in Germany) and beats his chest with a real chest
  beat. Since 2026-12-22 his voice is all gorilla (asked: "make a real gorilla voice"): asleep he hums on each
  breath out and sighs back to sleep with the hum of wild western gorillas (Mondika, Republic of Congo, from
  a study of the calls they make while eating), and he grumbles with a real gorilla's growl. Before, his
  snores, groan and yawn were a real man's; no free recording of a gorilla snoring exists. His stomp and
  fall are still real thumps;
- every other sound is a real object or instrument: a hand bell, a party popper, mouth pops, a wood block,
  a swinging rope, a metal dish, aluminium ingots, coins, a skillet, a brass bell, a church bell tree, a
  kalimba, a marimba, a trumpet, a parchment, an old trunk, a timpani;
- the night is a field recording by a river (crickets, frogs, a waterfall far away), for the moonlit valley;
- the music is played and recorded by musicians (an acoustic guitar with strings, a guitar with a beat, a
  band), chosen for older students: no nursery tunes. The made music in js/audio.js plays only if a file
  can't be loaded.

Almost every source is Freesound CC0 (public domain), the "HQ preview" of the page https://freesound.org/s/<id>/
(FREESOUND below: its title and author). The gorilla's hum and growl come from elsewhere (OTHER below: the
hum is CC BY 4.0, credited in the README; the growl is public domain). `python3 tools/make_sounds.py fetch`
downloads any missing one to art/audio/freesound/<id>.mp3 or art/audio/other/ (both git-ignored). Each sound is cut, faded at its ends, levelled (its loudest
moment at a set loudness, peaks under -1 dBFS) and written to assets/audio/. Nothing is pitch-shifted or
slowed: each sound is heard as it was recorded.

Run from the project folder:   python3 tools/make_sounds.py            (everything)
                                python3 tools/make_sounds.py sfx [cue]  (the effects, or one of them)
                                python3 tools/make_sounds.py snores | night | music
It prints what to paste into the `audio` section of js/content.js (the snores' timing, the night's loop).
ffmpeg: the one on the PATH, else $FFMPEG, else the one in the Python package imageio-ffmpeg
(pip install imageio-ffmpeg).
"""
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FS = ROOT / "art" / "audio" / "freesound"  # the Freesound recordings, by id (fetch)
OTHER_DIR = ROOT / "art" / "audio" / "other"  # the recordings that are not on Freesound (OTHER, fetch)
OUT = ROOT / "assets" / "audio"


def find_ffmpeg():
    p = os.environ.get("FFMPEG") or shutil.which("ffmpeg")
    if p:
        return p
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        sys.exit("ffmpeg is needed: install it, set FFMPEG, or pip install imageio-ffmpeg")


FF = find_ffmpeg()


def run(args):
    if args[0] == "ffmpeg":
        args = [FF] + args[1:]
    return subprocess.run(args, capture_output=True, text=True, check=True)


def run_bytes(args):
    if args[0] == "ffmpeg":
        args = [FF] + args[1:]
    return subprocess.run(args, capture_output=True, check=True).stdout


# ---- the recordings ------------------------------------------------------------------------------------
# id -> (HQ preview path under https://cdn.freesound.org/previews/, its title, its author). All CC0.
FREESOUND = {
    # the gorilla
    "397054": ("397/397054_2884295-hq.mp3", "Gorillaschrei.wav", "J0ck0"),  # an alpha gorilla, zoo in Germany
    "367821": ("367/367821_6104883-hq.mp3", "Chest banging.wav", "shutup_outcast"),
    # (his snores, groan and yawn were a man's until 2026-12-22: now a gorilla's, OTHER below)
    "180015": ("180/180015_2524193-hq.mp3", "Stomp.wav", "000600"),
    "614064": ("614/614064_11537497-hq.mp3", "Bodyfall", "magnuswaker"),
    "432170": ("432/432170_2273357-hq.mp3", "Various short blows/puffs of air from male mouth", "rykenn"),
    # Swappy (zoo recordings)
    "852086": ("852/852086_15895934-hq.mp3", "Small Mammals - Kinkajou; Baby Chirping", "TheKingOfGeeks360"),
    "871018": ("871/871018_15895934-hq.mp3", "Primates - Geoffroy's Tamarin, Single", "TheKingOfGeeks360"),
    "843477": ("843/843477_15895934-hq.mp3", "Primates - Geoffroy's Spider Monkey, Take 2", "TheKingOfGeeks360"),
    "850013": ("850/850013_15895934-hq.mp3", "Primates - Geoffroy's Spider Monkey; Drawn-out Squeak", "TheKingOfGeeks360"),
    "879962": ("879/879962_15895934-hq.mp3", "Primates - Vervet Monkey; Alarm Call", "TheKingOfGeeks360"),
    "437953": ("437/437953_2524442-hq.mp3", "G12-21-Monkey Chattering.wav", "craigsmith"),  # playful chatter
    "56271": ("56/56271_91374-hq.mp3", "Water_Gulp.wav", "Q.K."),
    # things and instruments
    "204360": ("204/204360_3279490-hq.mp3", "Hand Bell", "SoundsExciting"),
    "26349": ("26/26349_56897-hq.mp3", "partypopper.flac", "Streety"),
    "416453": ("416/416453_4691210-hq.mp3", "Confetti Rustle.wav", "KalhanRaina"),
    "188381": ("188/188381_3501487-hq.mp3", "3 Popping Pops", "wubitog"),  # soft mouth pops
    "431532": ("431/431532_5485470-hq.mp3", "Popping", "supersound23"),  # a mouth pop
    "53403": ("53/53403_400592-hq.mp3", "wood block.wav", "calaudio"),
    "60007": ("60/60007_71257-hq.mp3", "Swipe Whoosh", "qubodup"),
    "60030": ("60/60030_71257-hq.mp3", "Swosh / Whoosh / Air Cut", "qubodup"),
    "391968": ("391/391968_6450069-hq.mp3", "swinging rope", "ssierra1202"),
    "245754": ("245/245754_3943504-hq.mp3", "Baking dish picked up put down", "redcheek"),
    "179720": ("179/179720_93137-hq.mp3", "dropping_aluminum_ingots2.flac", "wjoojoo"),
    "368203": ("368/368203_3165091-hq.mp3", "Coin Dropped", "kermite607"),  # one coin onto others
    "377552": ("377/377552_1196472-hq.mp3", "Wooden Creak", "Mafon2"),
    "161657": ("161/161657_155902-hq.mp3", "Skillet Hit", "tm1000"),
    "437333": ("437/437333_1738686-hq.mp3", "Bell ringing", "giddster"),  # a small brass bell
    "271355": ("271/271355_2367139-hq.mp3", "PB Bar Chimes (long)", "petebuchwald"),  # a church's bell tree
    "148846": ("148/148846_1558892-hq.mp3", "kalimba for kids", "iluppai"),  # a handmade kalimba
    "242721": ("242/242721_2042115-hq.mp3", "burning air", "sergeeo"),
    # a real marimba, one note each (VSCO 2 Community Edition; the notes as measured)
    "373579": ("373/373579_2475994-hq.mp3", "Marimba - C3 (Marimba_hit_Outrigger_C2_loud_01.wav)", "sgossner"),  # C3
    "373585": ("373/373585_2475994-hq.mp3", "Marimba - F#3 (Marimba_hit_Outrigger_G2_loud_01.wav)", "sgossner"),  # G3
    "373583": ("373/373583_2475994-hq.mp3", "Marimba - E#4 (Marimba_hit_Outrigger_F3_loud_01.wav)", "sgossner"),  # F4
    "373580": ("373/373580_2475994-hq.mp3", "Marimba - C5 (Marimba_hit_Outrigger_C4_loud_01.wav)", "sgossner"),  # C5
    "373586": ("373/373586_2475994-hq.mp3", "Marimba - F#5 (Marimba_hit_Outrigger_G4_loud_01.wav)", "sgossner"),  # G5
    "413203": ("413/413203_2559515-hq.mp3", "Clean and Pompous Fanfare Trumpet.mp3", "joepayne"),
    "753282": ("753/753282_13973196-hq.mp3", "Parchment - Unroll", "Vrymaa"),
    "271378": ("271/271378_4709749-hq.mp3", "Opening Antique Trunk - Latches and Opening.wav", "OverlookHotelRecords"),
    "24840": ("24/24840_164315-hq.mp3", "timp71_G_p5.flac", "spt3125"),  # a timpani, yarn mallet
    "65620": ("65/65620_271450-hq.mp3", "Inhale_10115a.wav", "otherthings"),
    # the night: Gran Sabana, Venezuela, by a river at night (Sennheiser MKH50 + MKH30)
    "466955": ("466/466955_1661766-hq.mp3", "Night close to a river, crickets and frogs, bird sometimes.", "felix.blume"),
    # the music
    "814843": ("814/814843_13228046-hq.mp3", "Wonders [cinematic background music][107 bpm]", "Seth_Makes_Sounds"),
    "691837": ("691/691837_13228046-hq.mp3", "Easy Going Music Loop", "Seth_Makes_Sounds"),
    "477597": ("477/477597_6607652-hq.mp3", "Skibka Music - Winner.mp3", "SkibkaMusic"),
}


# The recordings that are not on Freesound: id -> (file in art/audio/other/, its URL, what it is, its author and
# licence). Asked 2026-12-22: "make a real gorilla voice". Free recordings of a gorilla's voice are rare: these
# are wild gorillas humming and a zoo gorilla's growl.
OTHER = {
    # Luef, Breuer & Pika (2016), "Food-Associated Calling in Gorillas (Gorilla g. gorilla) in the Wild", PLOS ONE
    # 11(2): e0144197, its supporting files S3 and S4: wild western lowland gorillas humming as they eat
    # (Mondika, Republic of Congo). CC BY 4.0: credited in the README.
    "plos-hum-1": ("plos-hum-1.wav", "https://journals.plos.org/plosone/article/file?type=supplementary&id=10.1371/journal.pone.0144197.s003",
                   "S3 File. Kusu humming (Pteleopsis hylodendron)", "E. M. Luef, T. Breuer, S. Pika, CC BY 4.0"),
    "plos-hum-2": ("plos-hum-2.wav", "https://journals.plos.org/plosone/article/file?type=supplementary&id=10.1371/journal.pone.0144197.s004",
                   "S4 File. Kusu humming (Pteleopsis hylodendron)", "E. M. Luef, T. Breuer, S. Pika, CC BY 4.0"),
    # MediaCollege.com's "Gorilla 2" (Animals > Primates), marked public domain ("PD") there: a gorilla's hoots,
    # growls and roars (11 kHz, 8 bit: an old recording, cleaned with a noise filter, "dn")
    "mc-gorilla-2": ("mc-gorilla-2.wav", "https://www.mediacollege.com/downloads/sound-effects/animals/primates/gorilla-02.wav",
                     "Gorilla 2", "MediaCollege.com, public domain"),
}


def src(i):
    """The local file of a recording, by its Freesound id or its OTHER id."""
    return OTHER_DIR / OTHER[i][0] if i in OTHER else FS / f"{i}.mp3"


def fetch():
    FS.mkdir(parents=True, exist_ok=True)
    OTHER_DIR.mkdir(parents=True, exist_ok=True)
    for i, (path, title, who) in FREESOUND.items():
        dst = FS / f"{i}.mp3"
        if not dst.exists() or dst.stat().st_size < 1000:
            subprocess.run(["curl", "-sf", "--retry", "2", "-o", str(dst), "https://cdn.freesound.org/previews/" + path], check=True)
            print("fetched", i, title, "by", who)
    for i, (name, url, title, who) in OTHER.items():
        dst = OTHER_DIR / name
        if not dst.exists() or dst.stat().st_size < 1000:
            subprocess.run(["curl", "-sfL", "--retry", "2", "-A", "Mozilla/5.0", "-o", str(dst), url], check=True)
            print("fetched", i, title, "by", who)


# ---- loudness --------------------------------------------------------------------------------------------
def loudness(path):
    """Integrated loudness (LUFS) of a file."""
    out = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128", "-f", "null", "-"]).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])


def true_peak(path):
    out = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    return float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", out)[-1])


def loudest_moment(path):
    """The loudest 400 ms of a file (momentary loudness, LUFS): how loud a short burst sounds."""
    out = run(["ffmpeg", "-hide_banner", "-nostats", "-v", "verbose", "-i", str(path), "-af", "ebur128=framelog=verbose", "-f", "null", "-"]).stderr
    return max(float(x) for x in re.findall(r" M:\s*(-?[\d.]+)", out))


def encode_levelled(src, dst, gain, extra=("-ac", "1", "-ar", "44100", "-q:a", "4")):
    """Write src at +gain dB as MP3, a little quieter if its peaks would go over -1 dBFS."""
    for _ in range(4):
        run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", f"volume={gain:.2f}dB", *extra[:-2], "-c:a", "libmp3lame", *extra[-2:], str(dst)])
        over = true_peak(dst) + 1.0
        if over <= 0:
            return
        gain -= over + 0.1


# ---- the sound effects -----------------------------------------------------------------------------------
# A layer: (Freesound id, start s, length s, at s, gain dB, extra) with extra keys hp / lp (Hz) and fin / fout
# (fade s). cue: (file in assets/audio/, layers, loudest moment LUFS). The game plays each file for its cue
# (CONTENT.audio.overrides, js/content.js); the made sound of js/audio.js only if the file can't play.
SFX = {
    # The gorilla (a wrong swap: he grumbles, stands, beats his chest, roars and stomps, sighs, flops down asleep).
    # His grumble (a near miss, being woken, a tap while he sleeps): a real gorilla's low growl
    "grumble.mumble": ("grumble-mumble", [("mc-gorilla-2", 4.76, 0.76, 0, 0, {"hp": 60, "lp": 3500, "dn": -40, "fout": 0.2})], -18.0),
    "dust.puff": ("dust-puff", [("432170", 8.42, 0.32, 0, 0, {"fout": 0.1})], -23.0),  # he lands: a puff of dust
    # (two fast beats: from his roar sheet's frame 5, fists on his chest, to its roar, frame 7: js/world.js)
    "grumble.chest": ("grumble-chest", [("367821", 14.76, 0.42, 0, 0, {"fout": 0.1})], -18.0),
    "grumble.roar": ("grumble-roar", [("397054", 0.12, 1.65, 0, 0, {"hp": 35, "fout": 0.6})], -16.0),
    "grumble.stomp": ("grumble-stomp", [("180015", 1.0, 0.7, 0, 0, {"fout": 0.3})], -17.0),
    # his yawn as he settles back to sleep: a wild gorilla's deep hum, its hiss filtered out (from just after a
    # click in the forest at 0.36 s)
    "grumble.yawn": ("grumble-yawn", [("plos-hum-2", 0.39, 1.48, 0, 0, {"hp": 45, "lp": 1200, "dn": -45, "fin": 0.08, "fout": 0.45})], -18.0),
    "grumble.flop": ("grumble-flop", [("614064", 0.0, 0.78, 0, 0, {"fout": 0.2})], -18.0),
    # Swappy: a baby kinkajou, tamarins, spider monkeys, a vervet monkey. 2026-12-22 (asked: Swappy "need a good
    # voice so that user can listen properly"): each about 3 dB louder, and his "hmm" and blink are the
    # kinkajou's fullest chirps (they were a faint chirp in 0.7 s of near silence, and one chirp and a whisper)
    # (its length is winLaugh in js/content.js: his next line waits for it)
    "zippy.win": ("zippy-win-laugh", [("871018", 0.93, 1.12, 0, 0, {"hp": 300, "fout": 0.2})], -14.0),  # bright calls
    "zippy.laugh": ("zippy-laugh", [("437953", 12.0, 1.5, 0, 0, {"hp": 250, "fout": 0.25})], -15.5),  # playful chatter
    "zippy.giggle": ("zippy-giggle", [("843477", 0.48, 0.58, 0, 0, {"hp": 250, "fout": 0.08})], -16.0),  # a chitter
    "zippy.whee": ("zippy-whee", [("850013", 0.0, 0.57, 0, 0, {"hp": 300, "fout": 0.12})], -15.5),  # a rising squeak
    "zippy.eek": ("zippy-eek", [("879962", 0.25, 0.25, 0, 0, {"hp": 300, "fout": 0.06})], -16.0),  # an alarm call
    "zippy.catch": ("zippy-catch", [("852086", 1.02, 0.2, 0, 0, {"hp": 300, "fout": 0.05})], -17.5),  # one chirp
    "zippy.hmm": ("zippy-hmm", [("852086", 1.33, 0.38, 0, 0, {"hp": 300, "fin": 0.01, "fout": 0.1})], -17.5),  # a curious chirrup
    "zippy.blink": ("zippy-blink", [("852086", 0.33, 0.4, 0, 0, {"hp": 300, "fout": 0.06})], -18.5),  # two chirps
    "zippy.gulp": ("zippy-gulp", [("56271", 0.0, 0.17, 0, 0, {"fout": 0.03})], -17.0),  # a real gulp
    "slide.up": ("slide-up", [("391968", 1.2, 0.8, 0, 0, {"fin": 0.1, "fout": 0.2})], -21.0),  # the vine swings
    "slide.down": ("slide-down", [("391968", 0.25, 0.95, 0, 0, {"fin": 0.05, "fout": 0.25})], -21.0),
    # the treasure room's alarm (the balance tips): a hand bell shaken hard
    "alarm": ("alarm-bell", [("204360", 0.08, 1.25, 0, 0, {"fout": 0.3})], -17.0),
    # the gold bars, the coins, the balance
    "bar.pick": ("bar-pick", [("245754", 0.6, 0.45, 0, 0, {"fout": 0.15})], -22.0),  # a metal dish lifted
    "bar.place": ("bar-place", [("179720", 0.48, 0.38, 0, 0, {"fout": 0.12})], -20.0),  # an ingot set down
    "bar.return": ("bar-return", [("60030", 0.0, 0.44, 0, 0, {})], -23.0),
    "bar.crack": ("bar-crack", [("179720", 0.83, 0.5, 0, 0, {"fout": 0.2}),
                                ("271355", 0.3, 0.6, 0.05, -9, {"fout": 0.4})], -19.0),
    "bar.merge": ("bar-merge", [("271355", 0.3, 0.9, 0, 0, {"fout": 0.3}), ("60030", 0.0, 0.44, 0, -8, {})], -20.0),
    "coin.clink": ("coin-clink", [("368203", 0.0, 0.3, 0, 0, {"fout": 0.08})], -21.0),  # one coin dropped
    "balance.creak": ("balance-creak", [("377552", 0.0, 0.92, 0, 0, {"fout": 0.15})], -21.0),
    "balance.clang": ("balance-clang", [("161657", 0.27, 1.3, 0, 0, {"fout": 0.5})], -19.0),  # a skillet struck
    "balance.level": ("balance-level", [("437333", 0.95, 1.4, 0, 0, {"fout": 0.6})], -21.0),  # a brass bell
    # taps, pops and swooshes of the screens
    "ui.tap": ("ui-tap", [("53403", 0.0, 0.25, 0, 0, {"fout": 0.08})], -25.0),
    "ui.pop": ("ui-pop", [("188381", 0.58, 0.3, 0, 0, {"fout": 0.06})], -23.0),
    "thought.pop": ("thought-pop", [("431532", 0.13, 0.3, 0, 0, {"fout": 0.06})], -22.0),
    "ui.swoosh": ("ui-swoosh", [("60007", 0.0, 0.42, 0, 0, {"fout": 0.1})], -25.0),
    "name.burst": ("name-burst", [("148846", 1.48, 0.95, 0, 0, {"fout": 0.3})], -20.0),  # two kalimba notes
    "torch.fwoom": ("torch-fwoom", [("242721", 1.0, 0.8, 0, 0, {"fin": 0.05, "fout": 0.25})], -20.0),
    # a marimba: C5 then G5 (right), F4 C5 G5 (look here), G3 then C3 (try again); a bell tree; a trumpet
    "correct": ("correct", [("373580", 0.0, 0.7, 0, 0, {"fout": 0.3}), ("373586", 0.0, 0.8, 0.13, 0, {"fout": 0.4})], -19.0),
    "focus.in": ("focus-in", [("373583", 0.0, 0.5, 0, -2, {"fout": 0.25}), ("373580", 0.0, 0.5, 0.11, -1, {"fout": 0.25}),
                              ("373586", 0.0, 0.6, 0.22, 0, {"fout": 0.3})], -23.0),
    "tryagain": ("tryagain", [("373585", 0.0, 0.45, 0, 0, {"fout": 0.2}), ("373579", 0.0, 0.6, 0.16, -2, {"fout": 0.3})], -22.0),
    "crown.sparkle": ("crown-sparkle", [("271355", 0.2, 1.0, 0, 0, {"fout": 0.4})], -20.0),
    "fanfare": ("fanfare", [("413203", 0.22, 1.13, 0, 0, {"fout": 0.3})], -17.0),  # its opening phrase
    "confetti": ("confetti", [("26349", 0.04, 0.45, 0, 0, {"fout": 0.1}),
                              ("416453", 24.1, 1.3, 0.03, -7, {"hp": 280, "fin": 0.012, "fout": 0.8})], -16.5),
    "scroll.open": ("scroll-open", [("753282", 0.55, 0.9, 0, 0, {"fout": 0.25})], -21.0),
    "chest.open": ("chest-open", [("271378", 2.95, 1.4, 0, 0, {"fout": 0.4}),
                                  ("271355", 0.3, 0.8, 0.3, -9, {"fout": 0.4})], -19.0),
    # the start screen: a timpani's boom; Play drawing it all in (a breath in, cut off by a mouth pop as the
    # button vanishes, GULP = 0.845 s in js/audio.js, and a glint of the bell tree)
    "title.boom": ("title-boom", [("24840", 8.27, 1.8, 0, 0, {"fout": 0.9})], -15.0),
    "title.absorb": ("title-absorb", [("65620", 0.27, 0.845, 0, 0, {"fin": 0.1, "fout": 0.02}),
                                      ("188381", 1.6, 0.14, 0.845, 0, {"fout": 0.04}),
                                      ("271355", 0.3, 0.35, 0.915, -14, {"fout": 0.2})], -18.0),
}


def layer_chain(dur, ex):
    f = ["aformat=sample_fmts=fltp:channel_layouts=mono", "aresample=44100"]
    if ex.get("hp"):
        f.append(f"highpass=f={ex['hp']}")
    if ex.get("lp"):
        f.append(f"lowpass=f={ex['lp']}")
    if ex.get("dn"):  # a noise filter (its noise floor, dB), for an old or a field recording
        f.append(f"afftdn=nr=15:nf={ex['dn']}")
    f.append(f"afade=t=in:d={ex.get('fin', 0.004)}")
    fout = ex.get("fout", 0.02)
    f.append(f"afade=t=out:st={max(0.0, dur - fout):.3f}:d={fout:.3f}")
    return f


def level(mix, dst, target):
    """Its loudest moment at `target` LUFS (a short sound measured with silence after it, as it is heard),
    peaks under -1 dBFS, written as a mono MP3."""
    probe = OUT / "_probe.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(mix), "-af", "apad=pad_dur=0.5", "-c:a", "pcm_f32le", str(probe)])
    gain = target - loudest_moment(probe)
    probe.unlink()
    encode_levelled(mix, dst, gain)


def sfx(only=None):
    for cue, (name, layers, target) in SFX.items():
        if only and only not in (cue, name):
            continue
        args, graph, labels = ["ffmpeg", "-v", "error", "-y"], [], []
        for k, (i, ss, dur, at, db, ex) in enumerate(layers):
            args += ["-ss", f"{ss:.3f}", "-t", f"{dur:.3f}", "-i", str(src(i))]
            chain = layer_chain(dur, ex) + [f"volume={db}dB"]
            if at:
                chain.append(f"adelay={int(at * 1000)}")
            graph.append(f"[{k}]" + ",".join(chain) + f"[l{k}]")
            labels.append(f"[l{k}]")
        if len(layers) > 1:
            graph.append("".join(labels) + f"amix=inputs={len(layers)}:duration=longest:normalize=0[out]")
        else:
            graph[-1] = graph[-1][: -len(labels[0])] + "[out]"
        mix = OUT / "_sfx.wav"
        run(args + ["-filter_complex", ";".join(graph), "-map", "[out]", "-c:a", "pcm_f32le", str(mix)])
        level(mix, OUT / f"{name}.mp3", target)
        mix.unlink()
        print(cue, "->", f"assets/audio/{name}.mp3")


# ---- the gorilla's sleep: a hum on each breath out --------------------------------------------------------
# Each "snore" is one sleeping breath (js/world.js, sleep): he breathes in quietly for `lead` s, then hums as he
# breathes out: the hum of a wild gorilla (OTHER, plos-hum-1), from `a` to `b` s of the recording, fading in
# over `fin` s. Asked 2026-12-22: "make a real gorilla voice" (the snores were a man's: no free recording of a
# gorilla snoring exists, and resting gorillas do hum and rumble). (lead, a, b, fin)
SNORES = [(1.5, 0.48, 2.72, 0.06), (1.4, 0.92, 2.72, 0.3)]


def snores():
    for old in OUT.glob("grumble-snore-*.mp3"):
        old.unlink()
    timing = []
    for n, (lead, a, b, fin) in enumerate(SNORES, 1):
        hum, cut = OUT / "_hum.wav", OUT / "_snore.wav"
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", str(src("plos-hum-1")), "-af",
             "aformat=sample_fmts=fltp:channel_layouts=mono,aresample=44100,highpass=f=45,"
             f"afade=t=in:d={fin},afade=t=out:st={b - a - 0.35:.3f}:d=0.35", "-c:a", "pcm_f32le", str(hum)])
        gain = -20.0 - loudness(hum)  # (the hum's own loudness: the quiet breath in is silence)
        run(["ffmpeg", "-v", "error", "-y", "-i", str(hum), "-af", f"adelay={int(lead * 1000)}", "-c:a", "pcm_f32le", str(cut)])
        encode_levelled(cut, OUT / f"grumble-snore-{n}.mp3", gain, ("-ac", "1", "-ar", "24000", "-q:a", "4"))
        hum.unlink()
        cut.unlink()
        timing.append({"cue": f"grumble.snore{n}", "out": lead, "len": round(lead + b - a, 2)})
    return timing


# ---- the night and the music: loops ----------------------------------------------------------------------
def pcm(i, ch):
    import numpy as np

    raw = run_bytes(["ffmpeg", "-v", "error", "-i", str(FS / f"{i}.mp3"), "-ac", str(ch), "-ar", "44100", "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, ch).copy()


def write_mp3(a, dst, target, q, ch):
    """a (samples x channels) levelled to `target` LUFS (integrated), peaks under -1 dBFS, as MP3."""
    raw, wav = OUT / "_loop.raw", OUT / "_loop.wav"
    raw.write_bytes(a.astype("float32").tobytes())
    run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "44100", "-ac", str(ch), "-i", str(raw), "-c:a", "pcm_f32le", str(wav)])
    encode_levelled(wav, dst, target - loudness(wav), ("-ac", str(ch), "-ar", "44100", "-q:a", str(q)))
    raw.unlink()
    wav.unlink()


def night(start=20.0, length=40.0, cross=3.0, handle=0.1, target=-26.0):
    """The night behind the game (466955: crickets, frogs, a waterfall far away): a 40 s loop whose end runs
    into its start (its last 3 s cross-faded into what comes just before its start), with `handle` s of what
    comes before and after it at each end, so the game loops it from `handle` to `handle + length`
    (CONTENT.audio.jungle) clear of the MP3's own edges. Mono, under everything (js/audio.js, ambStart)."""
    import numpy as np

    a = pcm("466955", 1)[:, 0]
    sr = 44100
    s0, n, x, h = int(start * sr), int(length * sr), int(cross * sr), int(handle * sr)
    body = a[s0:s0 + n].copy()
    w = np.arange(x) / x
    body[n - x:] = body[n - x:] * (1 - w) + a[s0 - x:s0] * w
    out = np.concatenate([body[n - h:], body, body[:h]])
    write_mp3(out[:, None], OUT / "night.mp3", target, 7, 1)
    (OUT / "jungle.mp3").unlink(missing_ok=True)  # (the jungle of Crown Quest, replaced)
    print(f"night -> assets/audio/night.mp3: loop {handle} to {handle + length}")
    return {"src": "assets/audio/night.mp3", "from": handle, "to": round(handle + length, 3)}


# The music: name: (id, file, loop start s, loop end s, LUFS). Each file is the piece from its start to the end
# of its loop, then 1.5 s more fading out: served over http the game plays it once from the start and then
# loops [from, to] seamlessly (sample-exact); opened from the folder, the whole file loops, start again.
# The loops were found by matching what follows their end with what follows their start (find_loop).
MUSIC = {
    # the intro chapter: acoustic guitar (a Martin, on a microphone), a keyboard, strings and drums, 107 bpm;
    # it opens with the guitar, then loops its calm half into its full half
    "title": ("814843", "music-intro", 72.85, 180.52, -17.0),
    # the levels: a relaxed guitar with a soft beat, its quiet guitar opening once
    "game": ("691837", "music-game", 20.17, 171.75, -17.0),
    # the finale: an upbeat victory piece
    "finale": ("477597", "music-finale", 8.10, 39.27, -16.0),
}


def find_loop(m, s0, e0, search=0.4):
    """Refines a loop (s0, e0) of the mono signal m: the start on the strongest onset near s0, the end where
    the next 6 s best match the 6 s after the start (log band energies), then to the sample (waveform)."""
    import numpy as np

    sr, hop = 44100, 512
    lo, hi = int((s0 - 0.3) * sr), int((e0 + search + 7) * sr)
    seg = m[:hi]
    n = (len(seg) - 2048) // hop
    idx = np.arange(2048)[None, :] + hop * np.arange(n)[:, None]
    S = np.abs(np.fft.rfft(seg[idx] * np.hanning(2048), axis=1))
    f = np.fft.rfftfreq(2048, 1 / sr)
    edges = np.geomspace(60, 12000, 49)
    F = np.log1p(np.stack([S[:, (f >= a) & (f < b)].sum(1) for a, b in zip(edges[:-1], edges[1:])], 1) * 10)
    flux = np.r_[0, np.maximum(0, np.diff(F, axis=0)).sum(1)]
    a0, a1 = max(0, lo // hop), int((s0 + 0.3) * sr) // hop
    s = a0 + int(np.argmax(flux[a0:a1]))
    W = int(6 * sr / hop)
    A = F[s:s + W].ravel()
    A = (A - A.mean()) / A.std()
    best = (-2.0, 0)
    with np.errstate(all="ignore"):  # (spurious warnings from numpy's matrix product on some Macs)
        for e in range(int((e0 - search) * sr / hop), int((e0 + search) * sr / hop)):
            B = F[e:e + W].ravel()
            B = (B - B.mean()) / (B.std() + 1e-9)
            best = max(best, (float(A @ B) / len(A), e))
    ss, es, N = s * hop, best[1] * hop, 4096
    ref = m[ss:ss + N]
    d = max(range(-hop, hop), key=lambda d: float(np.dot(ref, m[es + d:es + d + N])) / (np.linalg.norm(m[es + d:es + d + N]) + 1e-9))
    return ss, es + d, best[0]


def music(only=None):
    import numpy as np

    sr, cf, tail = 44100, int(0.12 * 44100), int(1.5 * 44100)
    found = {}
    for name, (i, file, s0, e0, target) in MUSIC.items():
        if only and only not in (name, file):
            continue
        a = pcm(i, 2)
        s, e, sim = find_loop(a.mean(1), s0, e0)
        # the loop's last 120 ms cross-faded into what comes just before its start, so [s, e) loops seamlessly
        # (long enough that a browser that keeps the MP3's ~25 ms encoder delay still joins it smoothly);
        # after e, what follows its start, fading out over 1.5 s. The game loops the whole file (it streams
        # it: js/audio.js), so the piece plays on past its loop point, fades out, and starts again
        body = a[:e].copy()
        w = (np.arange(cf) / cf)[:, None]
        body[e - cf:e] = body[e - cf:e] * (1 - w) + a[s - cf:s] * w
        after = a[s:s + tail].copy() * np.linspace(1, 0, tail)[:, None] ** 2
        write_mp3(np.concatenate([body, after]), OUT / f"{file}.mp3", target, 6, 2)
        found[name] = {"src": f"assets/audio/{file}.mp3"}  # content.js adds its `level`
        print(f"music {name} -> assets/audio/{file}.mp3: loop {s / sr:.4f} to {e / sr:.4f} (match {sim:.2f})")
    return found


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    what = sys.argv[1] if len(sys.argv) > 1 else None
    if what == "fetch":
        fetch()
        sys.exit(0)
    fetch()
    if what == "sfx":
        sfx(sys.argv[2] if len(sys.argv) > 2 else None)
    elif what == "snores":
        print("snores:", json.dumps(snores()))
    elif what == "night":
        print("night:", json.dumps(night()))
    elif what == "music":
        print("music:", json.dumps(music(sys.argv[2] if len(sys.argv) > 2 else None)))
    else:
        sfx()
        t = snores()
        n = night()
        m = music()
        print("snores:", json.dumps(t))
        print("night:", json.dumps(n))
        print("music:", json.dumps(m))
