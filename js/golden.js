/*
 * Zippy's Golden Swap: what this game adds to Crown Quest's engine (js/engine.js, js/ui.js, js/world.js).
 *
 *   CQ.chooseBlank / CQ.fitBlank / CQ.choose   the Choose box of a blank (from Crown Quest Part 2): a
 *       dashed box with a ?; tapped, its answers drop out of it as golden tiles (js/tiles.js) and the child
 *       drags one in (a tap or Enter sends it gliding in). Wrong: the screen shakes, the tile is struck out
 *       (opts.onMiss runs: a help line), after two the right one glows. Right: green, a tick, the chime,
 *       and the box melts into its answer.
 *   CQ.boardAsk   a row of the balance's working (CQ.eqBoard) with a Choose box in it (Levels 5–8).
 *   CQ.slate      the working with no balance behind it, on the dark (Crown Quest's practice board): rows
 *       written in by hand, Choose boxes, the two that cancel struck through, a term hopping across the =
 *       (transposition), a picture over the working (the word problems).
 *   CQ.golden     the screens made of it: S1 (without the balance), S2 (transposition), S3 (inverse
 *       operations), P (practice), R (two ways to solve an equation), W1–W3 (word problems).
 *
 * Every word is a key in locales/locales.json (T, through js/content.js); every line is said with CQ.say,
 * and what it names comes as the voice says it (CQ.caption.when). Motion is transform and opacity only,
 * time-based (CQ.anim, Web Animations): things ease out as they come and ease in as they go; with reduced
 * motion they fade where they stand. Every step waits through CQ.run, so a jump to another screen stops it.
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;
  const R = CQ.run;
  const T = (id, v) => CQ.T(id, v);
  const say = (id, o) => CQ.say(id, o);
  // as the voice gets to str in the line (as it begins str's last word); at once if the line hasn't it
  const until = (id, str) => R.when(CQ.caption.when(T(id), str));
  const key = (v) => String(v);
  const GLIDE = 520; // ms: rows glide to their new places
  const still = () => CQ.motion.reduced;
  // the widest answer, by its letters (a row is measured with it in its Choose box's place)
  const widest = (options) => options.map(key).reduce((a, o) => (o.length > a.length ? o : a), "");
  // a row with its □ as wide as its widest answer and the box round it
  const measured = (text, options) => (options ? text.replace("□", widest(options).replace(/ = /g, " = ") + "  ") : text);
  // the last answer of a set: praise, over a shower of confetti from it
  function praise(el) {
    const c = el && CQ.centerOf(el);
    CQ.fx.confetti(CQ.ui.layer, c ? c.x : 960, c ? c.y : 420, 44);
    CQ.audio.play("confetti");
  }

  // ------------------------------------------------------------------ the Choose box
  CQ.chooseBlank = function () {
    return CQ.el("span", "pr-box p2-box", null, "?");
  };
  // A Choose box as wide as the widest of its answers in its row's own letters, so the box is the size of
  // what goes in it.
  CQ.fitBlank = function (blank, options) {
    if (!blank || !blank.parentNode || !options || !options.length) return;
    const probe = CQ.el("span", "p2-measure", blank.parentNode);
    let w = 0;
    options.forEach((o) => {
      probe.innerHTML = CQ.rich(key(o));
      w = Math.max(w, probe.offsetWidth);
    });
    const fs = parseFloat(getComputedStyle(probe).fontSize) || 1;
    probe.remove();
    blank.style.minWidth = (w / fs).toFixed(3) + "em";
  };
  // opts: within() -> { l, r } (stage px: the strip its tiles keep inside); onMiss(misses) (awaited after a
  // wrong answer, before the next try: a help line); cells() (what glides as the box melts into its
  // answer; by default the other parts of its row). Returns { promise, cancel }: the promise resolves with
  // { ok, value, el } once right ({ cancelled } after a jump to another screen).
  CQ.choose = function (blank, options, answer, opts) {
    opts = opts || {};
    let misses = 0;
    let finished = false;
    let resolve;
    const promise = new Promise((res) => (resolve = res));
    const tray = CQ.el("div", "p2-tiles", CQ.ui.layer);
    // the tiles drop out under their box (over it only if there is no room under it), inside within(); a
    // row too wide for that room (three equations beside the balance) goes on two rows
    const place = () => {
      const r = blank.getBoundingClientRect();
      const a = CQ.stage.toStage(r.left, r.top);
      const z = CQ.stage.toStage(r.right, r.bottom);
      const lim = (opts.within && opts.within()) || { l: 40, r: CQ.W - 40 };
      const lo = Math.max(40, lim.l);
      const hi = Math.min(CQ.W - 40, lim.r);
      tray.style.maxWidth = "";
      tray.style.flexWrap = "";
      if (tray.offsetWidth > hi - lo) {
        tray.style.maxWidth = hi - lo + "px";
        tray.style.flexWrap = "wrap";
        tray.style.rowGap = "24px";
      }
      const w = tray.offsetWidth;
      const h = tray.offsetHeight;
      const gap = Math.min(40, CQ.H - 24 - h - z.y);
      tray.style.left = CQ.clamp((a.x + z.x) / 2 - w / 2, lo, Math.max(lo, hi - w)) + "px";
      tray.style.top = (gap >= 14 ? z.y + gap : a.y - 30 - h) + "px";
    };
    const ctl = CQ.numberTiles(tray, blank, options, {
      label: C().ui.answers,
      openLabel: C().ui.chooseLabel,
      html: (v) => `<span class="nt-face">${CQ.rich(key(v))}</span>`,
      speak: (v) => CQ.speakable(key(v)),
      same: (a, b) => key(a) === key(b),
      place,
    });
    // the keyboard: ← → ↑ ↓ Home and End move between the tiles still there, Enter or Space sends one in
    tray.addEventListener("keydown", (e) => {
      const list = ctl.list.filter((t) => t.tabIndex === 0);
      if (!list.length) return;
      const at = list.indexOf(document.activeElement);
      let to = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") to = list[at < 0 ? 0 : (at + 1) % list.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = list[at < 0 ? 0 : (at - 1 + list.length) % list.length];
      else if (e.key === "Home") to = list[0];
      else if (e.key === "End") to = list[list.length - 1];
      if (!to) return;
      e.preventDefault();
      to.focus({ preventScroll: true });
    });
    const finish = (res) => {
      if (finished) return;
      finished = true;
      ctl.done();
      CQ.anim(tray, [{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: CQ.EASE.in, keep: false }).then(() => tray.remove());
      tray.style.opacity = "0";
      resolve(res);
    };
    CQ.run.onCancel(() => finish({ cancelled: true }));
    // right: the tiles go, the box melts into its answer, and what stands round it glides
    const settle = async () => {
      blank.classList.add("melt");
      CQ.anim(tray, [{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: CQ.EASE.in, keep: false });
      tray.style.opacity = "0";
      await CQ.sleep(340);
      const s = CQ.el("span", "p2-ans");
      s.innerHTML = CQ.rich(key(answer));
      const row = blank.closest(".pr-row") || blank.parentNode;
      const cells = (opts.cells ? opts.cells() : row ? [...row.children] : []).filter((c) => c !== blank && !c.contains(blank));
      CQ.flip(cells, () => blank.replaceWith(s), GLIDE);
      return s;
    };
    (async () => {
      ctl.nudge(8000); // the hand shows how after 8 s with nothing done
      if (!CQ.store.get("tileMenuSeen", false)) {
        CQ.store.set("tileMenuSeen", true);
        setTimeout(() => !finished && ctl.demo(), 700); // the first time ever, at once
      }
      for (;;) {
        const v = await ctl.take();
        if (finished || v == null) return;
        if (key(v) === key(answer)) {
          CQ.track("answer", { step: "choose", choice: key(v), correct: true, attempt: misses + 1 });
          await ctl.right();
          if (finished) return;
          const s = await settle();
          return finish({ ok: true, value: key(v), el: s });
        }
        misses++;
        CQ.track("answer", { step: "choose", choice: key(v), correct: false, attempt: misses });
        await ctl.wrong(true); // back to its tile, struck out
        if (finished) return;
        if (opts.onMiss) await opts.onMiss(misses);
        if (finished) return;
        if (misses >= 2) ctl.glow(answer);
      }
    })().catch(() => finish({ cancelled: true }));
    return { promise, cancel: () => finish({ cancelled: true }) };
  };

  // ------------------------------------------------------------------ a Choose box in the balance's working
  // A row of CQ.eqBoard with a □: written in (measured with its widest answer in the box's place, so its
  // = stays under the others), the □ a Choose box the child picks from until right; the answer stays in the
  // row. o: { onMiss, final (x found: green, with praise) }. Resolves with the row.
  CQ.boardAsk = async function (text, options, answer, o) {
    o = o || {};
    const eb = CQ.eqBoard;
    const writing = R.when(eb.set(text, { measure: measured(text, options) }));
    const row = eb.el.lastElementChild;
    const at = row && [...row.querySelectorAll(".wch")].find((c) => c.textContent === "□");
    const blank = CQ.chooseBlank();
    blank.style.visibility = "hidden"; // (it comes once the row is written)
    if (at) at.replaceWith(blank);
    else row.appendChild(blank);
    CQ.fitBlank(blank, options);
    await writing;
    blank.style.visibility = "";
    CQ.anim(blank, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 300, easing: CQ.EASE.back, keep: false });
    // its tiles stay in the working's room, never over the balance
    const room = () => {
      const k = CQ.stage.scale || 1;
      const s = CQ.stage.el.getBoundingClientRect();
      return { l: (eb.el.getBoundingClientRect().left - s.left) / k, r: CQ.W - 40 };
    };
    await R.when(CQ.choose(blank, options, answer, { within: room, onMiss: o.onMiss }).promise);
    row.eqText = text.replace("□", key(answer));
    if (o.final) {
      row.classList.add("final");
      praise(row);
    }
    await R.wait(350);
    return row;
  };

  // ------------------------------------------------------------------ the slate
  // Crown Quest's practice board (styles.css: .pr-board, .pr-main, .pr-work, .pr-row): the working on the
  // dark, the balance and Grumble faded away behind it. One slate goes from screen to screen without the
  // balance (S1 to W3), each handing it on to the next (handOver), into the finale, which lifts it.
  const SL = { BASE: 80, MIN: 50, MAX: 132 };
  // ⟦…⟧ in a row: a term that moves (its own span, .sl-mv); □: a Choose box's place (.sl-slot)
  const rowHTML = (s) => CQ.rich(s).replace(/⟦(.+?)⟧/g, '<span class="sl-mv">$1</span>').replace("□", '<span class="sl-slot"></span>');
  // A row of the working: its left side, = and its right side, each a cell of the grid (no " = ": one cell
  // across the three, .pall). Not shown yet.
  function makeRow(text, cls) {
    const row = CQ.el("div", "pr-row " + (cls || ""));
    const i = text.indexOf(" = ");
    row.cells =
      i < 0
        ? [CQ.el("span", "pall", row, rowHTML(text))]
        : [CQ.el("span", "pl", row, rowHTML(text.slice(0, i))), CQ.el("span", "pe", row, "="), CQ.el("span", "pr", row, rowHTML(text.slice(i + 3)))];
    row.text = text;
    return row;
  }
  // how many times bigger an element is drawn than its own size (a card shown big in the middle)
  const drawnAt = (el) => {
    const h = el.offsetHeight;
    return h ? el.getBoundingClientRect().height / ((CQ.stage.scale || 1) * h) : 1;
  };

  class Slate {
    constructor(wrap) {
      this.wrap = wrap;
      this.board = wrap.querySelector(".sl-board");
      this.main = this.board.querySelector(".pr-main");
      this.work = this.main.querySelector(".pr-work:not(.pr-probe)");
      this.probe = this.main.querySelector(".pr-probe");
      this.size = parseFloat(this.work.style.fontSize) || SL.BASE;
      this.glideEnd = 0;
    }
    // every part of the working that stands by itself, for a glide
    parts() {
      return [...this.board.querySelectorAll(".pr-row > *")];
    }
    // the change made, and the parts glide from where they stood (one glide at a time)
    async glide(change, scale) {
      const left = this.glideEnd - performance.now();
      if (left > 0) await R.wait(left);
      CQ.flip(this.parts(), change, GLIDE, { scale });
      this.glideEnd = performance.now() + GLIDE;
    }
    // The biggest size (px) at which these rows (texts, or [text, options] for a row with a □) fit the
    // working's room, MAX at most and MIN at least, found in an unseen copy of the working.
    fit(rows) {
      const p = this.probe;
      p.style.fontSize = SL.BASE + "px";
      p.replaceChildren(...rows.map((r) => (Array.isArray(r) ? makeRow(measured(r[0], r[1])) : makeRow(r))));
      const w = p.offsetWidth;
      const h = p.offsetHeight;
      p.replaceChildren();
      const cs = getComputedStyle(this.main);
      const roomW = this.main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const roomH = this.main.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (!w || !h || roomW <= 0 || roomH <= 0) return SL.BASE;
      return CQ.clamp(Math.floor(0.97 * SL.BASE * Math.min(roomW / w, roomH / h)), SL.MIN, SL.MAX);
    }
    setSize(px) {
      this.size = px;
      this.work.style.fontSize = px + "px";
    }
    // a row's cells written in by hand, one after another (each: ms a letter)
    async write(row, each) {
      let at = 0;
      CQ.audio.play("ui.pop", { volume: 0.5 });
      row.cells.forEach((c) => {
        c.style.opacity = "";
        at = CQ.writeIn(c, at, each || 50) + 80;
      });
      await R.wait(at);
    }
    // A new row under the others (they glide to make room), written in. o: { also (a change made in the
    // same glide), scale (what changed size grows or shrinks to it), hold (its moving terms wait unseen:
    // hop), work (another working on the slate: the recap's boxes) }. Resolves with the row.
    async add(text, cls, o) {
      o = o || {};
      const row = makeRow(text, cls);
      CQ.hideNow(row.cells);
      if (o.hold) row.querySelectorAll(".sl-mv").forEach((e) => (e.style.visibility = "hidden"));
      await this.glide(() => {
        if (o.also) o.also();
        (o.work || this.work).appendChild(row);
      }, o.scale);
      await this.write(row, o.each);
      return row;
    }
    // A row with a Choose box in its □'s place (CQ.choose): written in, the box popping in as it ends, and
    // the child picks until right. o: { cls, onMiss, work, stopOnMiss (a wrong pick ends it: the row comes
    // back with missed set, its box still empty; the word problems then solve it together) }. Resolves with
    // the row (the answer in it).
    async ask(text, options, answer, o) {
      o = o || {};
      const row = makeRow(text, o.cls);
      const blank = CQ.chooseBlank();
      blank.textContent = "​"; // (no letter of its own to write; its ? comes with the box)
      blank.style.visibility = "hidden";
      const slot = row.querySelector(".sl-slot");
      if (slot) slot.replaceWith(blank);
      else row.cells[row.cells.length - 1].appendChild(blank);
      CQ.hideNow(row.cells);
      await this.glide(() => {
        (o.work || this.work).appendChild(row);
        CQ.fitBlank(blank, options); // (as wide as its widest answer: nothing moves when one goes in)
      });
      await this.write(row);
      blank.textContent = "?";
      blank.style.visibility = "";
      CQ.audio.play("ui.pop", { volume: 0.6 });
      CQ.anim(blank, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 300, easing: CQ.EASE.back, keep: false });
      let stopped = false;
      const ch = CQ.choose(blank, options, answer, {
        within: () => this.within(),
        onMiss: o.stopOnMiss
          ? () => {
              stopped = true;
              ch.cancel();
            }
          : o.onMiss,
        cells: () => this.parts(),
      });
      await R.when(ch.promise);
      if (stopped) {
        row.missed = true;
        return row;
      }
      row.text = text.replace("□", key(answer));
      await R.wait(GLIDE);
      return row;
    }
    // the board's left and right edges (stage px): the tiles stay inside
    within() {
      const r = this.board.getBoundingClientRect();
      return { l: CQ.stage.toStage(r.left, r.top).x, r: CQ.stage.toStage(r.right, r.bottom).x };
    }
    // x found: the row green, with praise
    final(row) {
      row.classList.add("final");
      praise(row.cells[row.cells.length - 1]);
    }
    // the boxes round what was done to both sides back to plain (lit only while the step is talked about)
    unmark() {
      this.board.querySelectorAll(".same").forEach((e) => e.classList.add("unmark"));
    }
    // Things on the slate fade away and are gone, what stays gliding into the room they leave.
    async drop(els) {
      els = els.filter((e) => e && e.isConnected);
      if (!els.length) return;
      const faded = els.reduce((a, e) => a.concat(e.classList.contains("pr-row") ? [...e.children] : [e]), []);
      await R.when(Promise.all(faded.map((e) => CQ.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 360, easing: CQ.EASE.in, essential: true }))));
      await this.glide(() => els.forEach((e) => e.remove()));
    }
    // Everything on the slate fades away (a new screen begins on it): the rows, a picture, cards, boxes.
    async clearAll() {
      const extra = [...this.board.children].filter((e) => e !== this.main);
      const rows = [...this.work.children];
      const all = extra.concat(rows);
      if (all.length) {
        await R.when(Promise.all(all.map((e) => CQ.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: CQ.EASE.in, essential: true }))));
        all.forEach((e) => e.remove());
      }
      this.board.classList.remove("pic-top", "words", "no-ask", "ways-on");
      await R.wait(150);
    }
    // The two that cancel in a step on both sides struck through (Crown Quest's practice: one line through
    // "− 4 + 4" on the left side), and they fade back. A division (3x ÷ 3): a line through the 3 of 3x and
    // one through ÷ 3.
    async strike(row) {
      const cell = row && row.cells && row.cells[0];
      const both = cell && cell.querySelector(".both");
      if (!both) return;
      const chars = [...cell.querySelectorAll(".wch")].filter((c) => !both.contains(c) && c.compareDocumentPosition(both) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (/^÷/.test(both.textContent.trim())) {
        const x = chars.findIndex((c) => c.textContent === "x" && c.closest(".v"));
        let k = x;
        while (k > 0 && /\d/.test(chars[k - 1].textContent)) k--;
        if (x < 1 || k === x) return; // (no number before x)
        const coef = chars.slice(k, x);
        const a = document.createRange();
        a.setStartBefore(coef[0]);
        a.setEndAfter(coef[coef.length - 1]);
        const b = document.createRange();
        b.setStartBefore(both);
        b.setEndAfter(both);
        CQ.audio.play("ui.swoosh", { volume: 0.4 });
        await R.when(Promise.all([a, b].map((r) => this.line(cell, r))));
        coef.forEach((ch) => ch.classList.add("cancelled"));
        both.classList.add("cancelled");
        await R.wait(300);
        return;
      }
      if (!/^[+−-]/.test(both.textContent.trim())) return;
      let k = chars.length - 1;
      while (k >= 0 && /\s/.test(chars[k].textContent)) k--;
      const numEnd = k;
      while (k >= 0 && /[\d.]/.test(chars[k].textContent)) k--;
      if (k === numEnd) return; // (no number before it)
      while (k >= 0 && /\s/.test(chars[k].textContent)) k--;
      if (k < 0 || !/[+−-]/.test(chars[k].textContent)) return;
      const range = document.createRange();
      range.setStartBefore(chars[k]);
      range.setEndAfter(both);
      CQ.audio.play("ui.swoosh", { volume: 0.4 });
      await R.when(this.line(cell, range));
      chars.slice(k).forEach((ch) => ch.classList.add("cancelled"));
      both.classList.add("cancelled");
      await R.wait(300);
    }
    // a line drawn through what range holds, in cell (in em: it keeps to its terms)
    line(cell, range) {
      const r = range.getBoundingClientRect();
      const c = cell.getBoundingClientRect();
      const s = CQ.stage.scale || 1;
      if (!r.width) return Promise.resolve();
      const line = CQ.el("div", "pr-strike", cell);
      const em = parseFloat(getComputedStyle(cell).fontSize) || 80;
      Object.assign(line.style, { left: ((r.left - c.left) / s - 4) / em + "em", width: (r.width / s + 8) / em + "em", top: ((r.top - c.top + r.height * 0.5) / s) / em + "em" });
      return CQ.anim(line, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 420, easing: CQ.EASE.out, essential: true });
    }
    // Transposition: a term hops across the = (Simran's debrief, 2026-12-17: "if we take any value
    // directly, its sign changes"). A copy of `from` (a moving term of a row above: + 3) lifts and flies in
    // an arc to `to` (its place in a row below, unseen until then), its sign turning into the inverse as
    // it passes the top (fromText → toText: − 3); it lands there, lit in gold, and the term it came from
    // fades back where it stood.
    async hop(from, to, fromText, toText) {
      if (!from || !to) return;
      const a = CQ.centerOf(from);
      const b = CQ.centerOf(to);
      if (!a || !b) {
        to.style.visibility = "";
        return;
      }
      const f = CQ.el("div", "sl-hop", null, CQ.rich(fromText));
      f.style.fontSize = parseFloat(getComputedStyle(to).fontSize) * drawnAt(to) + "px";
      from.classList.add("sl-hot");
      CQ.audio.play("ui.swoosh");
      const dur = still() ? 600 : 1150;
      const flight = CQ.fly(CQ.ui.layer, f, a, b, { duration: dur, arc: still() ? 0 : -Math.max(140, Math.abs(b.y - a.y) * 0.5 + 100) });
      await R.wait(dur * 0.45);
      f.innerHTML = CQ.rich(toText); // its sign turns over at the top of its arc
      f.classList.add("turned");
      CQ.audio.play("ui.pop", { volume: 0.6 });
      if (!still()) CQ.anim(f, [{ scale: "1" }, { scale: "1.3", offset: 0.4 }, { scale: "1" }], { duration: 380, easing: "ease-out", keep: false });
      await R.when(flight);
      to.style.visibility = "";
      to.classList.add("sl-hot");
      from.classList.remove("sl-hot");
      from.classList.add("sl-gone");
      if (!still()) CQ.anim(to, [{ scale: "1.3" }, { scale: "1" }], { duration: 380, easing: CQ.EASE.back, keep: false });
      CQ.audio.play("ui.pop");
      await R.wait(400);
    }
    // a word beside a row's right side, written in (S2: Transposition)
    tag(row, text) {
      const cell = row.cells[row.cells.length - 1];
      const t = CQ.el("span", "sl-tag", cell, CQ.rich(text));
      CQ.writeIn(t, 120, 45);
      CQ.audio.play("ui.pop");
      CQ.anim(t, still() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, scale: "0.6" }, { opacity: 1, scale: "1" }], { duration: 380, easing: CQ.EASE.back, keep: false });
      return t;
    }
    // the slate goes on to the next screen as it is (resetScene keeps it: js/flow.js)
    handOver(next) {
      this.wrap.classList.add("handover");
      CQ.flow.handOver = next;
    }
  }

  CQ.slate = {
    // The slate: the one handed over by the screen before (it stays as it is), or a new one, coming in
    // over the scene, which blurs and fades behind it. The balance, Grumble and the bars fade away (the
    // scene comes back with the next balance: resetScene).
    open() {
      let wrap = CQ.ui.overlay.querySelector(".activity.slate-act.handover");
      if (wrap) wrap.classList.remove("handover");
      else {
        wrap = CQ.el("div", "activity practice-act slate-act", CQ.ui.overlay);
        CQ.el("div", "nb-dim", wrap);
        const b = CQ.el("div", "board pr-board sl-board", wrap);
        const main = CQ.el("div", "pr-main", b);
        CQ.el("div", "pr-work", main);
        const probe = CQ.el("div", "pr-work pr-probe", main);
        probe.setAttribute("aria-hidden", "true");
        CQ.soft.set("activity", []);
        CQ.anim(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, essential: true });
        CQ.anim(b, still() ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: "scale(.94)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 600, easing: CQ.EASE.out, essential: true });
        CQ.audio.play("scroll.open");
      }
      const W = CQ.world;
      [W.balanceLayer, W.grumbleLayer, W.barLayer].forEach((l) => CQ.layerTo(l, 0, 600));
      setTimeout(() => wrap.isConnected && CQ.zippy.setVisible(false), 500);
      return new Slate(wrap);
    },
  };

  // ------------------------------------------------------------------ S1: without the balance
  // "Now, let's solve equations without using the balance." The empty slate; "Let's solve another
  // equation.": x − 4 = 7, big; "Add 4 to both sides.": x − 4 + 4 = 7 + 4, the + 4s boxed; "Simplify both
  // sides.": − 4 + 4 struck through, and x = □ (3, 11, 28).
  async function runS1() {
    const S = CQ.slate.open();
    const D = C().noBalance.s1;
    await S.clearAll();
    S.setSize(S.fit([D.eq, D.add, ["x = □", D.choices]]));
    await say("s1a", { advance: "auto" });
    const said = say("s1b", { advance: "auto" });
    await until("s1b", "equation");
    const eq = await S.add(D.eq, "hero");
    await said;
    const said2 = say("s1c", { advance: "auto", pause: 300 });
    await until("s1c", "Add 4");
    const add = await S.add(D.add, null, { also: () => eq.classList.remove("hero"), scale: true });
    await said2;
    say("s1d", { advance: "none" });
    await until("s1d", "Simplify");
    await S.strike(add);
    S.unmark();
    const row = await S.ask("x = □", D.choices, D.x);
    S.final(row);
    await R.wait(1600);
    S.handOver("S2");
  }

  // ------------------------------------------------------------------ S2: transposition
  // "Now let's try another way to solve this equation.": 2x + 3 = 19; "Subtract 3 from both sides.":
  // 2x + 3 − 3 = 19 − 3, + 3 − 3 struck through; "Transposition is a shorter way to write the same
  // operation.": 2x = 19 − 3, its − 3 hopping across from the + 3 of the equation; "This equivalent
  // rearrangement is called transposition.": the long way goes, the − 3 stays lit, Transposition comes
  // beside it; 2x = 16; "Transpose multiplication as division.": x = 16 ÷ 2, its ÷ 2 hopping from the 2 of
  // 2x, Transposition beside it too; "So, x = 8."
  async function runS2() {
    const S = CQ.slate.open();
    const D = C().noBalance.s2;
    await S.clearAll();
    S.setSize(S.fit([D.eq, D.sub, D.two, D.div, `x = ${D.x}`]));
    const said = say("s2a", { advance: "auto" });
    await until("s2a", "quicker way");
    const A = await S.add(D.eq, "hero");
    await said;
    const said2 = say("s2b", { advance: "auto", pause: 300 });
    await until("s2b", "Subtract 3");
    const B = await S.add(D.sub, null, { also: () => A.classList.remove("hero"), scale: true });
    await S.strike(B);
    await said2;
    S.unmark();
    const said3 = say("s2c", { advance: "auto", pause: 300 });
    await until("s2c", "more directly");
    const Cr = await S.add(D.moved, null, { hold: true });
    await S.hop(A.querySelector(".sl-mv"), Cr.querySelector(".sl-mv"), D.hop[0], D.hop[1]);
    await said3;
    const said4 = say("s2d", { advance: "auto", pause: 700 });
    await S.drop([B]);
    await until("s2d", "called transposition");
    const transWord = C().glossary.find((w) => w.id === "transposition").word;
    S.tag(Cr, transWord);
    if (!CQ.gems.have.has("transposition")) CQ.gems.collect("transposition");
    await said4;
    const Dr = await S.add(D.two);
    await R.wait(400);
    const said5 = say("s2e", { advance: "auto", pause: 300 });
    await until("s2e", "Transpose");
    const E = await S.add(D.div, null, { hold: true });
    await S.hop(Dr.querySelector(".sl-mv"), E.querySelector(".sl-mv"), D.hop2[0], D.hop2[1]);
    S.tag(E, transWord); // (this one is a transposition too: the 22 December review)
    await said5;
    const said6 = say("s2f", { advance: "auto", pause: 1200 });
    await until("s2f", "x =");
    const F = await S.add(`x = ${D.x}`);
    S.final(F);
    await said6;
    S.handOver("S3");
  }

  // ------------------------------------------------------------------ S3: the inverse operations
  // "The inverse operation helps us isolate x." Four equations, a card each (Simran's debrief: "place the
  // box in the centre… four different equations in four different boxes"): each card comes in big in the
  // middle, its equation written in; as its line names the operation it lights up, and on "Transpose" the
  // second row is written, the operation hopping across as its inverse; then the card goes to its place,
  // two by two.
  const CARD = { w: 740, h: 330, gx: 40, gy: 40, big: 1.32 };
  async function runS3() {
    const S = CQ.slate.open();
    const list = C().noBalance.inverse;
    await S.clearAll();
    S.board.classList.add("no-ask");
    const grid = CQ.el("div", "inv-grid", S.board);
    const BW = S.board.clientWidth;
    const BH = S.board.clientHeight;
    const x0 = (BW - (2 * CARD.w + CARD.gx)) / 2;
    const y0 = (BH - (2 * CARD.h + CARD.gy)) / 2;
    await say("s3a", { advance: "auto", pause: 200 });
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      const card = CQ.el("div", "inv-card", grid);
      const sx = x0 + (i % 2) * (CARD.w + CARD.gx);
      const sy = y0 + Math.floor(i / 2) * (CARD.h + CARD.gy);
      CQ.box(card, sx, sy, CARD.w, CARD.h);
      const work = CQ.el("div", "pr-work inv-work", card);
      const r1 = makeRow(it.eq);
      const r2 = makeRow(it.to);
      work.append(r1, r2);
      CQ.hideNow([...r1.cells, ...r2.cells]);
      r2.querySelectorAll(".sl-mv").forEach((e) => (e.style.visibility = "hidden"));
      // big in the middle of the board first
      const dx = BW / 2 - (sx + CARD.w / 2);
      const dy = BH / 2 - (sy + CARD.h / 2);
      const big = `translate(${dx}px, ${dy}px) scale(${CARD.big})`;
      card.style.transform = big;
      grid.querySelectorAll(".inv-card.placed").forEach((c) => c.classList.add("back")); // (the ones in their places step back)
      CQ.audio.play("ui.pop");
      await R.when(
        CQ.anim(card, still() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translate(${dx}px, ${dy + 40}px) scale(${CARD.big * 0.9})` }, { opacity: 1, transform: big }], {
          duration: 480,
          easing: CQ.EASE.out,
          keep: false,
          essential: true,
        })
      );
      await S.write(r1, 55);
      const said = say(it.key, { advance: "auto", pause: 400 });
      const mv = r1.querySelector(".sl-mv");
      await until(it.key, it.cue);
      if (mv) mv.classList.add("sl-hot");
      await until(it.key, "Transpose");
      await S.write(r2, 50);
      await S.hop(mv, r2.querySelector(".sl-mv"), it.hop[0], it.hop[1]);
      await said;
      // to its place in the grid
      card.style.transform = "";
      await R.when(
        CQ.anim(card, [{ transform: big }, { transform: "translate(0px, 0px) scale(1)" }], { duration: still() ? 300 : 720, easing: CQ.EASE.inOut, keep: false, essential: true })
      );
      card.classList.add("placed");
      grid.querySelectorAll(".inv-card.back").forEach((c) => c.classList.remove("back"));
    }
    await R.wait(1400);
    S.handOver("P");
  }

  // ------------------------------------------------------------------ the rows of an equation solved
  // An equation's working, a row at a time (practice): a row with a Choose box for the
  // inverse operation (x = 15 □ 7: +, −, ×) or for a value (x = □). o: { voiced: the instructions said
  // (else shown only), lines: false to keep the caption as it is }. Resolves with the last row.
  async function solveRows(S, rows, o) {
    o = o || {};
    let last = null;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (o.lines !== false) say(r.op ? "pOp" : "pVal", { advance: "none", quiet: !o.voiced });
      last = r.op ? await S.ask(`${r.l} = ${r.r}`, r.ops, r.op) : await S.ask(`${r.l} = □`, r.choices, r.v);
    }
    return last;
  }
  // the rows a working will hold, to size it: the equation, and each row with its widest answer
  const rowsToFit = (eq, rows) => [eq].concat(rows.map((r) => (r.op ? [`${r.l} = ${r.r}`, r.ops] : [`${r.l} = □`, r.choices])));
  // Next comes in (bottom right) once an equation is solved, and the next one waits for its tap, or →
  // (Crown Quest's practice); the hand taps it if the child waits. It goes again at the tap.
  async function nextQuestion() {
    CQ.caption.hide();
    CQ.next.showNext(true);
    const nudge = () => CQ.hand.tapAt(CQ.next.tapPoint());
    CQ.idle.arm(nudge, 8000);
    const next = CQ.next.listen();
    try {
      await R.when(next.promise);
    } finally {
      CQ.next.unlisten(next.id);
      if (CQ.idle.fn === nudge) CQ.idle.disarm();
    }
    CQ.next.showNext(CQ.qa); // (gone at once: a quick second tap finds nothing to skip)
    if (CQ.hand.active) CQ.hand.stop();
  }

  // ------------------------------------------------------------------ P: practice
  // "Find the value of x." Five equations (the storyboard's), each solved by transposition, a Choose box a
  // row: the inverse operation, then the value. Each solved one is praised; Next brings the next one.
  async function runPractice(start) {
    const S = CQ.slate.open();
    const P = C().practice;
    await S.clearAll();
    start = CQ.clamp(start || 0, 0, P.length - 1);
    for (let i = start; i < P.length; i++) {
      const p = P[i];
      CQ.store.set("practiceAt", i);
      if (i > start) await S.drop([...S.work.children]);
      S.setSize(S.fit(rowsToFit(p.eq, p.rows)));
      say("pFind", { advance: "none" });
      await until("pFind", "Find");
      await S.add(p.eq);
      await R.when(CQ.turn.quiet());
      const last = await solveRows(S, p.rows, { voiced: i === start });
      S.final(last);
      await R.wait(1500);
      if (i < P.length - 1) await nextQuestion();
    }
    CQ.store.set("practiceAt", 0);
    await say("pDone", { advance: "auto", pause: 900 });
    S.handOver("R");
  }

  // ------------------------------------------------------------------ R: two ways to solve an equation
  // The recap (Simran's debrief: "give an equation on the top, then make two boxes of balance and
  // transposition"): x + 6 = 14 at the top; under it two boxes, Balance (a little balance by its name) and
  // Transposition. "With the balance, we subtract 6 from both sides.": x + 6 − 6 = 14 − 6, struck through,
  // then x = 8; "With transposition, + 6 moves across as − 6.": x = 14 − 6, its − 6 hopping down from the
  // + 6 of the equation, then x = 8; "Both ways give x = 8.": both answers green.
  async function runRecap() {
    const S = CQ.slate.open();
    const D = C().recap;
    await S.clearAll();
    S.board.classList.add("no-ask", "ways-on");
    S.setSize(112);
    const said = say("rTitle", { advance: "auto", pause: 300 });
    await until("rTitle", "two ways");
    const eq = await S.add(D.eq);
    const ways = CQ.el("div", "ways", S.board);
    const box = (cls, title, icon) => {
      const b = CQ.el("div", "way " + cls, ways);
      const h = CQ.el("div", "way-title", b);
      if (icon) h.appendChild(icon);
      CQ.el("span", "way-name", h, CQ.rich(title));
      const w = CQ.el("div", "pr-work way-work", b);
      return { el: b, work: w };
    };
    const icon = CQ.miniBalance ? CQ.miniBalance({ width: 96, left: "coins3", right: "coins3" }) : null;
    if (icon) icon.classList.add("way-icon");
    const bal = box("way-bal", C().ui.ways.balance, icon);
    const tr = box("way-tr", C().ui.ways.transposition, null);
    CQ.audio.play("ui.pop");
    [bal.el, tr.el].forEach((e, i) =>
      CQ.anim(e, still() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(30px) scale(.94)" }, { opacity: 1, transform: "translateY(0) scale(1)" }], {
        duration: 520,
        delay: i * 160,
        easing: CQ.EASE.out,
        keep: false,
        essential: true,
      })
    );
    await said;
    // the balance's way
    const said2 = say("rBalance", { advance: "auto", pause: 300 });
    bal.el.classList.add("lit");
    await until("rBalance", "subtract 6");
    const b1 = await S.add(D.balance, null, { work: bal.work });
    await S.strike(b1);
    S.unmark();
    const b2 = await S.add(`x = ${D.x}`, null, { work: bal.work });
    await said2;
    bal.el.classList.remove("lit");
    // transposition's
    const said3 = say("rTransp", { advance: "auto", pause: 300 });
    tr.el.classList.add("lit");
    await until("rTransp", "we move");
    const t1 = await S.add(D.transp, null, { work: tr.work, hold: true });
    await S.hop(eq.querySelector(".sl-mv"), t1.querySelector(".sl-mv"), D.hop[0], D.hop[1]);
    const t2 = await S.add(`x = ${D.x}`, null, { work: tr.work });
    await said3;
    tr.el.classList.remove("lit");
    const said4 = say("rBoth", { advance: "auto", pause: 1400 });
    await until("rBoth", "x =");
    [b2, t2].forEach((r) => r.classList.add("final"));
    [bal.el, tr.el].forEach((e) => e.classList.add("lit"));
    praise(ways);
    await said4;
    S.handOver("W1");
  }

  // ------------------------------------------------------------------ the word problems' pictures
  // The problem as a picture across the top of the slate, read left to right like its equation (the user's
  // mockups, 2026-12-22: "? pencils + 6 more pencils = 18 pencils", one row, the pictures larger), built as
  // the voice tells the problem (pieces popping in on their words). Its unknown (the box's ?, the price tags,
  // the number of tasks) turns into x as x is named, and into the answer at the end, when the picture comes
  // back. Each piece is the user's own picture, in the cartoon style of a pencil box they drew (2026-12-22:
  // "this type of things I want to create by ChatGPT"; before, photographs, and before those, SVG drawn
  // here), trimmed by tools/make_word_pics.py from art/props/ into assets/word/. Every label in them is empty:
  // the values are written on them here. Its words are keys (pic…). [width, height] as shown.
  const PICS = {
    pbox: [480, 133], // a wooden pencil box, shut; ?, x, then the answer on the label on its lid
    notebook: [185, 247.5], // a school exercise book
    star: [204, 199], // a gold star: the bonus, +4 in its middle
    sticky: [150, 76], // a pad of sticky notes: a task, +3 on its top note
  };
  // six pencils, one of each colour (red, orange, yellow, green, blue, purple), [width, height] as shown: all
  // of one height (the mockup's "uniform" pencils)
  const PENCIL_H = 240;
  const PENCILS = Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => ["pencil-" + i, [26, PENCIL_H]]));
  const picture = (name) => `<img src="assets/word/${name}.webp" alt="" draggable="false" decoding="async">`;
  // loaded with the game's script, so they are in when the word problems come (kept here, so they stay loaded)
  const preloaded = Object.keys(PICS)
    .concat(Object.keys(PENCILS))
    .map((name) => Object.assign(new Image(), { src: `assets/word/${name}.webp` }));
  // a piece sized to its picture
  const sized = (e, name) => {
    const [w, h] = PICS[name] || [(PENCILS[name][0] * PENCIL_H) / PENCILS[name][1], PENCIL_H];
    e.style.width = w.toFixed(1) + "px";
    e.style.height = h + "px";
    return e;
  };
  function wordPic(S, w) {
    const kind = w.pic;
    const host = CQ.el("div", "sl-pic pic-" + kind, S.board);
    host.setAttribute("aria-hidden", "true");
    const gen = CQ.gen;
    // a piece of the picture at (x, y) in its room (its middle), unseen until it pops in
    const piece = (cls, html, x, y) => {
      const e = CQ.el("div", "pic-part " + cls, host, html);
      CQ.pos(e, x, y);
      e.style.opacity = "0";
      return e;
    };
    const IN = "translate(-50%,-50%)";
    // pieces popping in, one after another (gap ms apart)
    const pop = (els, gap) =>
      [].concat(els).forEach((e, i) => {
        if (!e) return;
        setTimeout(() => {
          if (!e.isConnected) return;
          e.style.opacity = "";
          CQ.anim(e, still() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `${IN} translateY(24px) scale(.7)` }, { opacity: 1, transform: `${IN} scale(1)` }], {
            duration: 460,
            easing: CQ.EASE.back,
            keep: false,
          });
          CQ.audio.play("ui.pop", { volume: 0.45 });
        }, i * (gap || 0));
      });
    // pieces dropping into their places from above, one after another (the pencils added)
    const drop = (els, gap) =>
      els.forEach((e, i) =>
        setTimeout(() => {
          if (!e.isConnected) return;
          e.style.opacity = "";
          CQ.anim(e, still() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `${IN} translateY(-150px)` }, { opacity: 1, transform: IN }], {
            duration: 420,
            easing: CQ.EASE.out,
            keep: false,
          });
          CQ.audio.play("ui.tap", { volume: 0.5 });
        }, i * gap)
      );
    const swell = (e) => e && !still() && CQ.anim(e, [{ scale: "1" }, { scale: "1.15", offset: 0.4 }, { scale: "1" }], { duration: 600, easing: "ease-out", keep: false });
    // fn as the voice gets to str in the line (key), unless the quest has moved on meanwhile
    const on = (id, str, fn) => CQ.caption.when(T(id), str).then(() => gen === CQ.gen && host.isConnected && fn());
    // a value written in an element: it pops as it changes (the unknown: ?, then x, then the answer)
    const setVal = (e, html, cls) => {
      if (!e) return;
      e.innerHTML = html;
      if (cls) e.className = e.className.replace(/\b(q|xv|ans)\b/g, "").trim() + " " + cls;
      if (!still()) CQ.anim(e, [{ scale: "0.5", opacity: 0 }, { scale: "1", opacity: 1 }], { duration: 420, easing: CQ.EASE.back, keep: false });
      CQ.audio.play("ui.pop", { volume: 0.6 });
    };
    const P = {
      host,
      light(onOff) {
        host.classList.toggle("lit", onOff !== false);
      },
      // the picture goes while the equation is solved, and comes back at the end
      hide() {
        host.style.opacity = "0";
        return CQ.anim(host, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: CQ.EASE.in, keep: false });
      },
      show() {
        host.style.opacity = "";
        return CQ.anim(host, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: CQ.EASE.out, keep: false });
      },
    };
    const rich = (id, v) => CQ.rich(T(id, { v }));
    if (kind === "pencils") {
      // [box ?] + [6 pencils] = [box 18], each with its words under it
      const box = sized(piece("pic-box", picture("pbox"), 330, 310), "pbox");
      const face = CQ.el("span", "pic-val q", box, "?");
      const boxLabel = piece("pic-label q", rich("picPencils", "?"), 330, 445);
      const plus = piece("pic-sign", "+", 625, 300);
      // six pencils standing side by side, their feet on the boxes' line
      const pencils = Object.keys(PENCILS).map((name, i) => sized(piece("pic-pencil", picture(name), 740 + i * 42, 376 - PENCIL_H / 2), name));
      const moreLabel = piece("pic-label", rich("picMore"), 845, 445);
      const eq = piece("pic-sign", "=", 1060, 300);
      const box2 = sized(piece("pic-box", picture("pbox"), 1350, 310), "pbox");
      CQ.el("span", "pic-val", box2, CQ.rich(key(w.total)));
      const totalLabel = piece("pic-label", rich("picPencils", w.total), 1350, 445);
      P.tell = (id) => {
        on(id, "A box", () => pop([box, boxLabel], 140));
        on(id, "adding 6", () => {
          pop(plus);
          drop(pencils, 150);
          setTimeout(() => pop(moreLabel), 6 * 150 + 200);
        });
        on(id, "are 18", () => pop([eq, box2, totalLabel], 140));
      };
      P.ask = (id) => on(id, "in the box", () => swell(box));
      P.toX = () => {
        setVal(face, CQ.rich("x"), "xv");
        setVal(boxLabel, rich("picPencils", "x"), "xv");
      };
      P.answer = (v) => {
        setVal(face, CQ.rich(key(v)), "ans");
        setVal(boxLabel, rich("picPencils", key(v)), "ans");
      };
    } else if (kind === "notebooks") {
      // three notebooks, a price tag under each, = the total
      const books = [0, 1, 2].map((i) => sized(piece("pic-book", picture("notebook"), 330 + i * 215, 245), "notebook"));
      const tags = [0, 1, 2].map((i) => piece("pic-tag price", `<span class="pic-val q">${rich("picPrice", "?")}</span>`, 330 + i * 215, 430));
      const eq = piece("pic-sign", "=", 970, 270);
      const total = piece("pic-tag big", rich("picTotal"), 1265, 270);
      P.tell = (id) => {
        on(id, "Three identical", () => pop(books.map((b, i) => [b, tags[i]]).flat(), 150));
        on(id, "₹45", () => pop([eq, total], 160));
        on(id, "one notebook", () => swell(books[0])); // "How much does one notebook cost?"
      };
      const all = (html, cls) => tags.forEach((t, i) => setTimeout(() => setVal(t.querySelector(".pic-val"), html, cls), i * 120));
      P.toX = () => all(rich("picPrice", "x"), "xv");
      P.answer = (v) => all(rich("picPrice", key(v)), "ans");
    } else {
      // [the star: 4 bonus points] + [3 points a task, the tasks ?] = [25 points]
      const star = sized(piece("pic-star", picture("star"), 250, 270), "star");
      CQ.el("span", "pic-val star-val", star, CQ.rich("+4"));
      const bonus = piece("pic-label", rich("picBonus"), 250, 445);
      const plus = piece("pic-sign", "+", 450, 270);
      const per = piece("pic-label", rich("picPerTask"), 790, 145);
      const cards = [0, 1, 2].map((i) => {
        const c = sized(piece("pic-task", picture("sticky"), 610 + i * 180, 280), "sticky");
        CQ.el("span", "pic-val task-val", c, CQ.rich("+3"));
        return c;
      });
      const dots = piece("pic-sign small", "…", 1095, 290);
      const tasks = piece("pic-label q", rich("picTasks", "?"), 790, 445);
      const eq = piece("pic-sign", "=", 1200, 270);
      const total = piece("pic-tag big", rich("picTotalPts"), 1410, 270);
      P.tell = (id) => {
        on(id, "4 bonus", () => pop([star, bonus], 140));
        on(id, "3 points", () => pop([plus, per, ...cards, dots], 110));
      };
      P.ask = (id) => {
        on(id, "25 points", () => pop([eq, total], 140));
        on(id, "How many", () => {
          pop(tasks);
          cards.forEach(swell);
        });
      };
      P.toX = () => setVal(tasks, rich("picTasks", "x"), "xv");
      P.answer = (v) => setVal(tasks, rich("picTasks", key(v)), "ans");
    }
    return P;
  }

  // ------------------------------------------------------------------ W1–W3: the word problems
  // The user's mockups (2026-12-22), for all three. The problem told with its picture across the top of
  // the slate; "Let x be…": the picture's unknown turns into x; "Choose the expression that completes the
  // equation.": "□ = 18" under the picture, the expression chosen (a wrong one: the help line, the picture
  // lit). "Let's find the value of x.": the picture goes, the equation rises, and x = □. Right at once:
  // "Correct! There were 12 pencils in the box." Wrong: "Oops! Let's do it together.", and the equation is
  // solved a step at a time ("Subtract 6 from both sides.": x + 6 − 6 = 18 − 6, its − 6s lit; "Let's
  // simplify the left-hand side.": + 6 − 6 struck through, x = 18 − 6; "Find the value of x.": x = □);
  // "That's right!", and "There were 12 pencils in the box." Both ways end on the picture again, its
  // unknown the answer, x = 12 under it (asked: "come back to the first screen where we had ? on the pencil
  // box. Now there we can have 12").
  const NEXT_OF = { W1: "W2", W2: "W3", W3: "finale" };
  // the most the working holds at once, the steps solved together (rows that go once answered gone)
  const guideFit = (S, w) => {
    let rows = [w.eq];
    let size = S.fit(rows.concat([[`x = □`, w.values]]));
    w.guide.forEach((st) => {
      rows = rows.concat([st.ask ? [`${st.ask.l} = □`, st.ask.choices] : st.row]);
      size = Math.min(size, S.fit(rows));
      if (st.drop) rows = rows.filter((r, i) => !st.drop.includes(i));
    });
    return size;
  };
  // the steps solved together: each line said, and its row (the two that cancel struck through first);
  // resolves with the last row
  async function guide(S, steps) {
    let last = null;
    for (const st of steps) {
      if (st.ask) {
        say(st.line, { advance: "none" });
        const before = [...S.work.children];
        last = await S.ask(`${st.ask.l} = □`, st.ask.choices, st.ask.v);
        if (st.drop) await S.drop(st.drop.map((i) => before[i]));
        continue;
      }
      const said = say(st.line, { advance: "auto", pause: 300 });
      await until(st.line, st.cue);
      if (st.strike) {
        await S.strike(last);
        S.unmark();
      }
      last = await S.add(st.row);
      await said;
    }
    return last;
  }
  async function runWord(id) {
    const S = CQ.slate.open();
    const w = C().words.find((x) => x.id === id);
    await S.clearAll();
    S.board.classList.add("words");
    // the working's sizes: under the picture, and by itself
    const full = guideFit(S, w);
    S.board.classList.add("pic-top");
    const under = Math.min(112, S.fit([[`□ = ${w.total}`, w.choices]]));
    S.setSize(under);
    if (id === "W1") await say("w0", { advance: "auto", pause: 300 });
    const pic = wordPic(S, w);
    // the problem, its picture built with the voice (the first line, then the question: pic.ask), and the
    // last line, "Let x be…": the picture's unknown turns into x
    pic.tell(w.lines[0]);
    await say(w.lines[0], { advance: "auto", pause: 500 });
    for (let i = 1; i < w.lines.length; i++) {
      const id = w.lines[i];
      const last = i === w.lines.length - 1;
      const said2 = say(id, { advance: "auto", pause: last ? 400 : 500 });
      if (i === 1 && pic.ask) pic.ask(id);
      if (last) {
        await until(id, "Let x");
        pic.toX();
      }
      await said2;
    }
    // the equation: "□ = 18" under the picture, the expression chosen
    say("wForm", { advance: "none" });
    let helped = false;
    await S.ask(`□ = ${w.total}`, CQ.shuffle(w.choices), w.expr, {
      onMiss: async () => {
        if (helped) return;
        helped = true;
        pic.light(true);
        for (const h of [].concat(w.help)) await say(h, { advance: "auto", pause: 300 });
        pic.light(false);
        say("wForm", { advance: "none", quiet: true });
      },
    });
    await R.wait(500);
    // "Let's find the value of x.": the picture goes, the equation rises to the middle, and x = □
    say("wFind", { advance: "none" });
    await until("wFind", "value");
    pic.hide();
    await S.glide(() => {
      S.board.classList.remove("pic-top");
      S.setSize(full);
    }, true);
    let last = await S.ask("x = □", w.values, w.x, { stopOnMiss: true });
    let end = w.right;
    if (last.missed) {
      // "Oops! Let's do it together.": its row goes, and the equation is solved a step at a time
      const said = say("wOops", { advance: "auto", pause: 300 });
      await S.drop([last]);
      await said;
      last = await guide(S, w.guide);
      S.final(last);
      await say("wRight", { advance: "auto", pause: 200 });
      end = w.done;
    } else {
      S.final(last);
      await R.wait(600);
    }
    // the picture again, x = 12 under it, and its unknown the answer
    // (the other rows fade, x = 12 glides to its place under the picture, and then the picture comes)
    const said4 = say(end, { advance: "auto", pause: 1300 });
    const others = [...S.work.children].filter((r) => r !== last);
    const fading = others.reduce((a, r) => a.concat([...r.children]), []);
    await R.when(Promise.all(fading.map((e) => CQ.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 360, easing: CQ.EASE.in, essential: true }))));
    await S.glide(() => {
      others.forEach((r) => r.remove());
      S.board.classList.add("pic-top");
      S.setSize(under);
    }, true);
    await R.when(pic.show());
    await until(end, key(w.x));
    pic.answer(w.x);
    await said4;
    S.handOver(NEXT_OF[id]);
  }

  CQ.golden = {
    s1: runS1,
    s2: runS2,
    s3: runS3,
    practice: runPractice,
    recap: runRecap,
    word: runWord,
  };
})();
