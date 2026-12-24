/*
 * Zippy's Golden Swap: activities (from Zippy's Crown Quest).
 * The formula screen (concept explanations with Back), "Is this an equation?" (a drag sort), and the
 * finale (Zippy dancing).
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;
  const button = (...a) => CQ.button(...a);

  // ------------------------------------------------------------------ equation tokens
  // spec: [{ t: 'x', id: 'x', k: 'var' }, ...]  k: var | op | num | eq
  CQ.eqTokens = function (parent, spec, cls) {
    const e = CQ.el("div", "eqn " + (cls || ""), parent);
    spec.forEach((tk) => {
      const s = CQ.el("span", "tok " + (tk.k || "num") + (tk.cls ? " " + tk.cls : ""), e, tk.k === "var" ? '<i class="v">x</i>' : CQ.rich(tk.t));
      s.dataset.id = tk.id;
    });
    e.deco = CQ.el("div", "deco", e);
    return e;
  };
  // Rectangle of a token group relative to the equation element.
  function groupRect(eqn, ids) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    ids.forEach((id) => {
      const t = eqn.querySelector(`.tok[data-id="${id}"]`);
      if (!t) return;
      x0 = Math.min(x0, t.offsetLeft);
      y0 = Math.min(y0, t.offsetTop);
      x1 = Math.max(x1, t.offsetLeft + t.offsetWidth);
      y1 = Math.max(y1, t.offsetTop + t.offsetHeight);
    });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  }
  CQ.groupRect = groupRect;

  // ------------------------------------------------------------------ the formula screen
  // Level 4's equation, x + 3 = 8, a sign at a time: x, +, the constant 3 (c), =, the right side 8 (r)
  const EQ = [
    { t: "x", id: "x", k: "var" },
    { t: "+", id: "plus", k: "op" },
    { t: "3", id: "c", k: "num" },
    { t: "=", id: "eq", k: "eq" },
    { t: "8", id: "r", k: "num" },
  ];
  const LHS = ["x", "plus", "c"];
  // the words on which x, + and 3 each light as the voice reads "x + 3" (s.cue.hlBy), one after another;
  // before: the words just ahead of the x in the line, so the cue finds that x and not an earlier one
  const SAY_X = (before) => ({ x: before + "x", plus: "x +", c: "+ 3" });

  // The formula screen. The view glides (zooms in and pans) until the balance stands at the left of
  // the screen, on its own ground, bright and sharp, while the rest of the scene goes soft and dark
  // (CQ.balance.present). Then the equation is written in at the right, one sign at a time (review,
  // 2026-11-13: "Animate the balance moving left and the equation moving right"; coming from Level 4's
  // x + 2 = 7 under the balance, that equation glides over instead: run's landed). The part of
  // the balance a beat talks about lights up: the crown for x, a pan for a side, both pans when the
  // sides are equal. Each beat adds tags, boxes and highlights: what stays the same from one beat to
  // the next stays still, and what is new fades in where it stays, one piece at a time. The question
  // bar above says the line. Zippy isn't on this screen: the balance and the maths have it to
  // themselves. On closing, the maths fades and the view glides back to the whole scene.
  // the view: the balance at the LEFT, with room round both pans (x about 80–996 on screen, from under
  // the question bar to near the bottom), and the maths in the room at the right (x 1050–1870). Review,
  // 2026-11-13: "Reduce the balance slightly to give both pans comfortable margins. Animate the balance
  // moving left and the equation moving right", which the user chose over keeping the balance at the
  // right (2026-11-08 to 11-13, "the balance on the right and the equation steps on the left"; it was
  // 1.42 then, its right pan 30 px from the screen's edge). So the view looks past the scene's right
  // edge: there the scene goes on in a mirror image (free: js/world.js, mirrorBackground), blurred and
  // dark under the maths.
  // (the balance is drawn bigger since 2026-11-23, BAL.GROW: the view zooms in that much less and keeps the
  // pivot where it was on the screen, so the side view looks as it did: x 1403, y 550, z 1.3 then)
  const G = CQ.BAL.GROW;
  const ASIDE = { x: CQ.L.BX - (CQ.L.BX - 1403) * G, y: CQ.L.PIVOT_Y - (CQ.L.PIVOT_Y - 550) * G, z: 1.3 / G, free: true };
  CQ.ASIDE = ASIDE; // (the check uses it too: CQ.checkPanel in js/ui.js)
  // A part of the balance glows softly (CQ.focus; review, 2026-11-13: a soft glow round the things, no
  // frame round them): "crown", "left" (the things on the left pan), "right", "both" (both pans' things),
  // "level" or "whole" (the whole balance). Anything else: no glow.
  // The left pan's things glide from where they were to where change() puts them (things it adds come
  // in where they belong; the caller brings them in).
  function glideLeft(change) {
    const b = CQ.balance;
    const was = new Map(b.items.left.map((it) => [it, { x: it.x, y: it.y }]));
    change();
    b.layout("left");
    b.items.left.forEach((it) => {
      const p = was.get(it);
      if (!p || (p.x === it.x && p.y === it.y)) return;
      CQ.anim(it.el, [{ transform: `translate(${p.x - it.x}px, ${p.y - it.y}px)` }, { transform: "translate(0px, 0px)" }], { duration: 560, easing: CQ.EASE.out, keep: false });
    });
  }
  // Putting a value in for x on the balance (review, 2026-11-07: "show the substitution through
  // animation… replace the crown on the left pan with four unit coins. Keep the two existing coins
  // visible, then group all six together"; the same in the check, 2026-11-08). Each crown on the left
  // pan stands for x: it goes, and in its place come that many unit coins, one by one, beside what is
  // there, and then all the coins gather into one group. Where a bar lies beside the crown, or the
  // value is big (Levels 8 and 9), a gold bar of the value takes the crown's place instead. The
  // balance stays level until the working says otherwise (CQ.balance.evaluate: it tips, or levels, the
  // way the pans now weigh). restore puts the crowns back (quick: at once). Both are safe to repeat.
  CQ.xPan = {
    sub: null,
    reset() {
      this.sub = null;
    },
    async put(v) {
      const b = CQ.balance;
      if (this.sub && this.sub.v === v) return; // (already in: the balance stays as the working left it)
      b.target = 0; // level, until the working says otherwise
      if (this.sub) await this.restore(true);
      const crowns = b.items.left.filter((it) => it.type === "crown" && !it.ghost);
      if (!crowns.length) return;
      const others = b.items.left.filter((it) => !crowns.includes(it));
      const asCoins = others.every((it) => it.type === "coin") && Number.isInteger(v) && v > 0 && v * crowns.length + others.length <= 12;
      const sub = (this.sub = {
        v,
        added: [],
        asCoins,
        crowns: crowns.map((c) => ({ at: b.items.left.indexOf(c), slot: c.slot })),
        slots: new Map(others.map((it) => [it, it.slot])),
      });
      CQ.audio.play("ui.swoosh");
      await Promise.all(crowns.map((c) => CQ.anim(c.el, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.4)" }], { duration: 380, easing: CQ.EASE.in, essential: true })));
      if (this.sub !== sub) return;
      glideLeft(() => {
        crowns.forEach((c) => b.removeItem(c));
        if (asCoins) for (let i = 0; i < v * crowns.length; i++) sub.added.push(b.addItem("left", { type: "coin", slot: "subst" }, i));
        else sub.crowns.forEach((c, n) => sub.added.push(b.addItem("left", { type: "bar", value: v, slot: "main" }, n)));
        CQ.hideNow(sub.added.map((it) => it.el));
        sub.added.forEach((it) => {
          it.forX = true; // (counting on from x's value skips these: Balance.autoCount)
        });
      });
      const gap = asCoins ? 170 : 320;
      sub.added.forEach((it, i) =>
        setTimeout(() => {
          if (this.sub !== sub) return;
          it.el.style.opacity = "";
          CQ.anim(it.el, [{ opacity: 0, transform: "scale(0.3)" }, { opacity: 1, transform: "scale(1)" }], { duration: 320, easing: CQ.EASE.back, keep: false });
          CQ.audio.play(asCoins ? "coin.clink" : "ui.pop", { volume: 0.5 });
        }, 120 + i * gap)
      );
      await CQ.run.wait(120 + sub.added.length * gap + 650);
      // (the coins put in for x stay a group of their own beside the others, so 4 + 3 can be seen on the
      // pan: review, 2026-11-13, "Show four replacement coins and three additional coins as distinct
      // groups"; Level 4's try gathers them into one as the left side's value is said: gather)
    },
    // All the coins on the left pan gather into one group (Level 4's try, as "The left-hand side equals
    // 6" is said: review, 2026-11-07, "Keep the two existing coins visible, then group all six together").
    async gather() {
      const sub = this.sub;
      if (!sub || !sub.asCoins || sub.gathered) return;
      sub.gathered = true;
      glideLeft(() => CQ.balance.items.left.forEach((it) => (it.slot = "group")));
      await CQ.run.wait(560);
    },
    async restore(quick) {
      const b = CQ.balance;
      const sub = this.sub;
      if (!sub) return;
      this.sub = null;
      if (!quick) {
        sub.added.forEach((it) => CQ.anim(it.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: CQ.EASE.in }));
        await CQ.run.wait(320);
      }
      glideLeft(() => {
        sub.added.forEach((it) => b.removeItem(it));
        sub.slots.forEach((slot, it) => (it.slot = slot));
        sub.crowns.forEach((c) => {
          const crown = b.addItem("left", { type: "crown", slot: c.slot }, c.at);
          if (!quick) CQ.anim(crown.el, [{ opacity: 0, transform: "scale(0.4)" }, { opacity: 1, transform: "scale(1)" }], { duration: 420, easing: CQ.EASE.back, keep: false });
        });
      });
      b.evaluate(); // the crown is back: level again
    },
  };
  CQ.frameBalance = function (part) {
    const b = CQ.balance;
    const plate = (side) => b.sides[side].g.querySelector(".bal-plate");
    const els = (side, pred) => b.items[side].filter((it) => !pred || pred(it)).map((it) => it.el);
    const parts = {
      crown: () => els("left", (it) => it.type === "crown"),
      left: () => [plate("left")].concat(els("left")),
      right: () => [plate("right")].concat(els("right")),
      both: () => [plate("left"), plate("right")].concat(els("left"), els("right")),
      level: () => [b.rig], // (one glow round all of it)
    };
    parts.whole = parts.level;
    if (!parts[part]) {
      CQ.focus.off();
      return false;
    }
    CQ.focus.on(parts[part], { quiet: true });
    return true;
  };
  CQ.notebook = {
    build(overlay) {
      this.el = CQ.el("div", "notebook hidden", overlay);
      this.stage = CQ.el("div", "nb-stage", this.el);
      this.content = CQ.el("div", "nb-content", this.stage);
      this.isOpen = false;
      this.opens = 0; // counts opens and closes, so a late step of an old one does nothing
      this.shown = null; // the beat on screen: { sig, keys, toks, bal }
    },
    async open() {
      if (this.isOpen) return;
      this.isOpen = true;
      const n = ++this.opens;
      this.el.classList.remove("hidden");
      this.content.innerHTML = "";
      this.stage.style.opacity = ""; // (a close leaves it faded out)
      CQ.xPan.reset(); // no value put in for x yet
      this.shown = null;
      CQ.soft.set("notebook", [CQ.world.balanceLayer], 2); // all but the balance goes soft
      CQ.balance.present(true);
      CQ.audio.play("focus.in");
      await CQ.camera.to(ASIDE.x, ASIDE.y, ASIDE.z, 1400, null, ASIDE.free); // then the first beat writes the equation in
      if (n !== this.opens) return;
      CQ.zippy.setVisible(false); // already unseen under the dark
      await CQ.run.hold(CQ.PACE.settle); // a moment before the equation is written in
    },
    async close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      const n = ++this.opens;
      CQ.audio.play("ui.swoosh");
      CQ.focus.off();
      this.framed = false;
      await CQ.anim(this.stage, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: CQ.EASE.in, essential: true });
      if (n !== this.opens) return;
      this.el.classList.add("hidden");
      this.content.innerHTML = "";
      this.shown = null;
      CQ.zippy.setVisible(true); // still under the dark: he is simply there as it lifts
      CQ.balance.unswap(); // (the pans' things back where they began: flip)
      CQ.balance.glowSides(false);
      CQ.balance.beam.classList.remove("glow-eq");
      this.panLights(null);
      CQ.balance.present(false);
      CQ.soft.set("notebook", false);
      await CQ.camera.to(960, 540, 1, 1300); // back to the whole scene
      if (n === this.opens) await CQ.run.hold(CQ.PACE.settle); // a moment before the story goes on
    },
    // The formula screen stays open with nothing written on it: Level 4's label activity comes in over it
    // (runL4c), and its next run writes its equation in afresh.
    blank() {
      this.content.innerHTML = "";
      this.stage.style.opacity = "";
      this.shown = null;
      this.landing = null;
      this.framed = false;
      CQ.focus.off(true);
      CQ.balance.unswap();
      CQ.balance.glowSides(false);
      CQ.balance.beam.classList.remove("glow-eq");
      this.panLights(null);
      CQ.xPan.reset();
    },
    hideNow() {
      this.isOpen = false;
      this.opens++;
      this.shown = null;
      this.landing = null;
      CQ.balance.unswap();
      CQ.balance.glowSides(false);
      CQ.balance.beam.classList.remove("glow-eq");
      this.panLights(null);
      CQ.xPan.reset(); // (the scene is set up again: the crown is back)
      this.framed = false;
      this.content.innerHTML = "";
      this.el.classList.add("hidden");
      CQ.soft.set("notebook", false);
      CQ.balance.present(false, true);
    },
    // Draw one beat. s = { hl, crown, mini, tags, box, boxColor, label, pulse, outline, outlineLabel,
    // lhs, rhs, ghost, title, rows, bal, cue }. crown: the crown over x; mini: the crown and two coins
    // over x + 2 (both fly over from the balance). rows are lines worked out under the equation
    // ({ t, cls }: cls "big", "no" red, "ok" green). bal is the part of the balance the frame goes
    // round: "crown", "left", "right", "both", or "level" (the whole balance, and its centre flashes:
    // the sides are equal). Each piece gets a key; pieces that were already on screen in the last beat
    // stay as they were, so only the new ones catch the eye. A new piece can wait for the words of the
    // line that name it (the question bar types with the voice): a tag's or a row's cue, or
    // s.cue = { title, outline (the outline and its label), label, hl, hlOut, lhs, rhs, bal }; x's power (x¹):
    // s.power = { in, out }.
    render(s) {
      const sig = JSON.stringify(s);
      if (this.shown && this.shown.sig === sig) return this.content.querySelector(".eqn");
      this.renders = (this.renders || 0) + 1; // (cues of a beat drawn before don't act on this one)
      const c = this.content;
      c.innerHTML = "";
      if (!s.flip) CQ.balance.unswap(true); // (Back from the sides interchanged: they go back, as they came)
      CQ.balance.glowSides(false); // (a beat's pans glow only in that beat)
      this.panLights(null);
      CQ.balance.beam.classList.remove("glow-eq");
      const keys = new Set();
      const add = (el, key) => {
        el.dataset.key = key;
        keys.add(key);
        return el;
      };
      const cueFor = (el, part) => {
        if (s.cue && s.cue[part]) el.dataset.cue = s.cue[part];
        return el;
      };
      const eqn = CQ.eqTokens(c, EQ, "big");
      if (s.title) cueFor(add(CQ.el("div", "nb-title", c, s.title), "title:" + s.title), "title");
      const tok = (id) => eqn.querySelector(`.tok[data-id="${id}"]`);
      (s.hl || []).forEach((id) => tok(id).classList.add("hl"));
      if (s.lhs) LHS.forEach((id) => tok(id).classList.add("lhs"));
      if (s.rhs) tok("r").classList.add("rhs");
      (s.pulse || []).forEach((id) => tok(id).classList.add("pulse"));
      // a part of the equation that changes (a highlight, a colour) eases from how it was to how it is.
      // A new highlight or side colour can wait for the voice, each for its own words (s.cue.hl,
      // s.cue.lhs, s.cue.rhs): x can light up on one word and turn teal with x + 2 on a later one. (On a
      // first beat, a part waits in its plain look. Done before anything below measures the page, so a
      // new look is never drawn too early.)
      const before = this.shown || { keys: new Set(), toks: {} };
      const toks = {};
      // (s.cue.hlBy: a sign's own word for its highlight, ahead of s.cue.hl: on "A statement that says two
      // expressions are equal…", x + 3 lights on "two", then 8 on "expressions", then = on "are equal")
      const cueOf = (k, id) => (k === "hl" && s.cue && s.cue.hlBy && s.cue.hlBy[id]) || (s.cue && s.cue[k]);
      eqn.querySelectorAll(".tok").forEach((t) => {
        const now = t.className;
        toks[t.dataset.id] = now;
        const want = now.split(" ");
        let was = before.toks[t.dataset.id];
        // (a highlight with a word of its own waits for it even if the line before ended with it on: it
        // fades back as the line starts and comes again on its word, so = lights on "equal values")
        const waits = want.filter((k) => ["hl", "lhs", "rhs"].includes(k) && cueOf(k, t.dataset.id));
        const start = want.filter((k) => !waits.includes(k)).join(" ");
        if (was == null) {
          if (!waits.length) return;
          was = start;
        }
        if (was === now && !waits.length) return;
        t.className = was;
        void t.offsetWidth; // the old look is drawn first, so the change runs as a CSS transition
        t.className = start;
        waits.forEach((k) => this.onCue(cueOf(k, t.dataset.id), sig, () => t.classList.add(k)));
      });
      // s.fade = { cue, ids }: those signs fade back a little as the voice gets to the word (the side
      // before, as the other side is introduced: review, 2026-11-16, "jab RHS ki baat hoti toh LHS thda
      // fade ho skta hai")
      if (s.fade)
        s.fade.ids.forEach((id) => {
          toks[id] = (toks[id] || "") + " faded";
          this.onCue(s.fade.cue, sig, () => tok(id).classList.add("faded"));
        });
      // s.cue.hlOut: the word on which the highlight goes off again (x lit for "one variable", then only its
      // power 1 for "highest power"); the next beat starts from x plain
      if (s.cue && s.cue.hlOut)
        this.onCue(s.cue.hlOut, sig, () =>
          (s.hl || []).forEach((id) => {
            tok(id).classList.remove("hl");
            if (this.shown && this.shown.sig === sig) this.shown.toks[id] = tok(id).className;
          })
        );
      // The side a line brings in glows on the balance in its colour as the voice names it, with its
      // maths (LHS teal, RHS orange: review, 2026-11-13, "Highlight the seven coins and 7 when
      // introducing the RHS"); a side already brought in stays plain.
      ["lhs", "rhs"].forEach((k) => {
        if (s[k] && s.cue && s.cue[k]) this.onCue(s.cue[k], sig, () => this.sideGlow(k === "lhs" ? "left" : "right"));
      });
      // s.beam: the word on which the level beam lights up, in the same soft gold as the = it goes with,
      // its hub flashing green (level); it stays lit for the rest of the line
      if (s.beam)
        this.onCue(s.beam, sig, () => {
          CQ.balance.beam.classList.add("glow-eq");
          CQ.balance.flashEmblem();
        });
      const d = eqn.deco;
      // x with a value put in for it (s.x): the value stands over the x in a gold box (the x stays
      // underneath, so nothing moves), coming in as the voice says "Replace x with…" (s.cue.x)
      if (s.x != null) {
        const t = tok("x");
        const o = add(CQ.el("div", "x-sub", d, String(s.x)), "xsub:" + s.x);
        CQ.box(o, t.offsetLeft, t.offsetTop, t.offsetWidth, t.offsetHeight);
        if (s.cue && s.cue.x) o.dataset.cue = s.cue.x;
      }
      // x's power: a 1 at the top right of the x (x¹), in its own layer so the equation never moves. It
      // appears as the voice gets to s.power.in and fades as it gets to s.power.out.
      if (s.power) {
        const t = tok("x");
        const p = add(CQ.el("div", "x-power", d, "1"), "power:" + (s.power.in || ""));
        CQ.pos(p, inkX(t).x1 + 3, t.offsetTop + t.offsetHeight * 0.02); // (just clear of the x's arm)
        if (s.power.in) p.dataset.cue = s.power.in;
        if (s.power.out) this.onCue(s.power.out, sig, () => CQ.anim(p, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: CQ.EASE.out }));
      }
      if (s.box) {
        const r = groupRect(eqn, s.box);
        const b = add(CQ.el("div", "grp-box" + (s.boxColor ? " " + s.boxColor : ""), d), "box:" + s.box.join() + (s.boxColor || ""));
        CQ.box(b, r.x - 18, r.y - 4, r.w + 36, r.h + 8);
      }
      if (s.outline) {
        const r = groupRect(eqn, EQ.map((t) => t.id));
        const b = cueFor(add(CQ.el("div", "grp-outline", d), "outline"), "outline");
        CQ.box(b, r.x - 30, r.y - 14, r.w + 60, r.h + 28);
        if (s.outlineLabel) {
          // under the outline, where there is room (review, 2026-11-07: over it, against the question
          // bar, "it looks congested")
          const l = cueFor(add(CQ.el("div", "grp-label below", d, s.outlineLabel), "olabel:" + s.outlineLabel), "outline");
          CQ.pos(l, r.cx, r.y + r.h + 30);
        }
      }
      if (s.label) {
        const r = groupRect(eqn, s.label.ids);
        const l = cueFor(add(CQ.el("div", "grp-label above " + (s.label.color || ""), d, s.label.text), "label:" + s.label.text), "label");
        CQ.pos(l, r.cx, r.y - 22);
      }
      // labels over parts of the equation, each on its own word (s.labels = [{ ids, text, color, cue }]:
      // Constant over the 3 and over the 8)
      (s.labels || []).forEach((lb) => {
        const r = groupRect(eqn, lb.ids);
        const l = add(CQ.el("div", "grp-label above " + (lb.color || ""), d, CQ.rich(lb.text)), "labels:" + lb.ids.join() + ":" + lb.text);
        if (lb.cue) l.dataset.cue = lb.cue;
        CQ.pos(l, r.cx, r.y - 22);
      });
      // one label over two parts, a line drawn down from it to each, ending in a dot on the part
      // (s.fork = { ids: [[…], […]], text, color, cue }: Constant once, over 3 and 8; review, 2026-12-22:
      // "From 3 and 8 make a marking to show constant once"). The lines come first, then the label.
      if (s.fork) {
        const f = s.fork;
        const key = "fork:" + f.text;
        const ends = f.ids.map((ids) => {
          const r = groupRect(eqn, ids);
          return { x: r.cx, y: Math.min(...ids.map((id) => inkTop(tok(id)))) - 14 };
        });
        const cx = (ends[0].x + ends[ends.length - 1].x) / 2;
        const top = Math.min(...ends.map((e) => e.y)) - 78; // (the label's bottom)
        const lines = add(CQ.el("div", "fork-lines " + (f.color || ""), d), key);
        lines.innerHTML =
          `<svg width="${eqn.offsetWidth}" height="${eqn.offsetHeight}" aria-hidden="true">` +
          ends.map((e) => `<path pathLength="1" d="M${e.x} ${e.y} L${cx + (e.x - cx) * 0.22} ${top}"/><circle cx="${e.x}" cy="${e.y}" r="8"/>`).join("") +
          `</svg>`;
        const l = add(CQ.el("div", "grp-label above " + (f.color || ""), d, CQ.rich(f.text)), key);
        CQ.pos(l, cx, top + 6);
        if (f.cue) [lines, l].forEach((el) => (el.dataset.cue = f.cue));
      }
      // pictures over the equation are copies of the things on the balance, and fly over from there
      // (data-fly: which thing on the left pan)
      if (s.crown) {
        const r = groupRect(eqn, ["x"]);
        const i = add(CQ.img("crown", "mini-crown", d), "crown");
        i.dataset.fly = "crown";
        CQ.pos(i, r.cx, r.y - 30);
      }
      if (s.mini) {
        // x + 2 is the crown and the two coins
        const r = groupRect(eqn, LHS);
        const m = add(CQ.el("div", "mini-pic", d), "mini");
        CQ.img("crown", "mp-crown", m).dataset.fly = "crown";
        CQ.img("coin", "mp-coin", m).dataset.fly = "coin:0";
        CQ.img("coin", "mp-coin", m).dataset.fly = "coin:1";
        CQ.pos(m, r.cx, r.y - 34);
      }
      const rowCls = {};
      if (s.rows) {
        const rows = CQ.el("div", "nb-rows", c);
        s.rows.forEach((r) => {
          // each row of the check (cls "side": Try x = 4, LHS = 4 + 2 = 6, RHS = 7; "sol": x ≠ 4 or x = 5 ✓)
          // written plainly, starting at the left, under the equation's x (below), like lines written in a
          // notebook: x + 2 = 7 / Try x = 4 / LHS = 4 + 2 = 6 / RHS = 7 / x ≠ 4 (asked 2026-11-27, the
          // user's choice "C: left edges in one line", as from 2026-11-20 to 11-25; from 2026-11-25 they
          // were in columns, every row's last = under the equation's =, the user's choice "B" then). "Try"
          // smaller, by itself (.tw). A side's value stays on its line, after its expression:
          // LHS = 4 + 2 = 6 (review, 2026-11-19: "23 is equal to should same line in 15 is equal to"; = 6
          // on a line of its own under it, left of 4 + 2, was turned down the same day: "Please don't do
          // this like this… in all game").
          let html = CQ.rich(r.t);
          if (/\btry\b/.test(r.cls || "")) html = html.replace(UI.tryWord, `<span class="tw">${UI.tryWord}</span>`);
          const key = "row:" + r.t;
          const el = add(CQ.el("div", "nb-row " + (r.cls || ""), rows, html), key);
          if (r.cue) el.dataset.cue = r.cue; // it waits until the voice says this
          // a row already there that changes (lit, faded back) eases from how it was
          const was = before.rowCls && before.rowCls[key];
          if (was && was !== el.className) {
            const now = el.className;
            el.className = was;
            void el.offsetWidth;
            el.className = now;
          }
          // (r.unlit = { cue, cls }: those classes come off on a word: the try's gold, as the voice moves on)
          const off = r.unlit ? r.unlit.cls.split(" ") : [];
          rowCls[key] = (el.className + (r.lit ? " " + r.lit.cls : "")).split(" ").filter((k) => k && !off.includes(k)).join(" ");
          if (r.unlit) this.onCue(r.unlit.cue, sig, () => el.classList.remove(...off));
          // r.lit = { cue, cls }: it lights up on a word (the try, as what it means is said; the side
          // before, faded a little as the voice moves on to the other side; both sides, in their
          // colours, on "two sides"). cls: one class or more.
          if (r.lit) this.onCue(r.lit.cue, sig, () => el.classList.add(...r.lit.cls.split(" ")));
          // (no verdict written under the try: the voice says it, x = 4 lit red or green; review,
          // 2026-11-19: "do not write not a solution and this kind of things in this game")
          // r.write = [{ text, cue }]: a new row is written in by hand, part by part, each part as the
          // voice says its word (LHS on "left-hand side", 4 + 2 straight after, = on "equals", 6 on "6")
          if (r.write && !before.keys.has(key)) {
            el.dataset.writes = "1";
            const n = this.renders;
            CQ.writeOut(el, r.write, this.lineText, r.each || 75, () => this.renders === n).catch(() => {});
          }
        });
        // the rows' left edge under the left edge of the equation's x (its letter, inside the token's
        // padding), where they are laid out (no transforms)
        const x = tok("x");
        if (x) {
          const left = (el) => {
            let v = 0;
            for (let e = el; e && e !== c; e = e.offsetParent) v += e.offsetLeft;
            return v;
          };
          const pad = parseFloat(getComputedStyle(x).paddingLeft) || 0;
          rows.style.translate = `${Math.round(left(x) + pad - left(rows))}px 0`;
        }
      }
      // a tag hangs under its part on a straight line that starts with a dot on the part (or on the
      // middle of the part's bracket, or on the bottom of the box round it), like the labels of the
      // activities. t.box: a box in the tag's colour round the part, drawn in when the voice gets to
      // t.boxCue (the line and the word wait for t.cue).
      (s.tags || []).forEach((t) => {
        const ids = Array.isArray(t.ids) ? t.ids : [t.ids];
        const r = groupRect(eqn, ids);
        const row = t.row || 0;
        const y = r.y + r.h + (t.bracket || t.box ? 34 : 14) + row * 66;
        const key = "tag:" + t.text;
        if (t.box) {
          // round the part; the = stays outside, with room on either side of it
          let x0 = r.x - 14;
          let x1 = r.x + r.w + 14;
          const eq = tok("eq");
          if (eq && !ids.includes("eq")) {
            const e = inkX(eq);
            if (r.x + r.w <= eq.offsetLeft + 1) x1 = Math.min(x1, e.x0 - 16); // the box left of the =
            else if (r.x >= eq.offsetLeft + eq.offsetWidth - 1) x0 = Math.max(x0, e.x1 + 16); // right of it
          }
          const bx = add(CQ.el("div", "grp-box tag-box " + (t.color || ""), d), "tagbox:" + t.text);
          CQ.box(bx, x0, r.y - 4, x1 - x0, r.h + 8);
          if (t.boxCue) bx.dataset.cue = t.boxCue;
        }
        if (t.bracket) {
          const br = add(CQ.el("div", "under-bracket " + (t.color || ""), d), key);
          CQ.box(br, r.x - 6, r.y + r.h - 2, r.w + 12, 18);
        }
        const top = t.box ? r.y + r.h + 4 : t.bracket ? r.y + r.h + 13 : r.y + r.h - 6;
        const line = add(CQ.el("div", "tag-line " + (t.color || ""), d), key);
        CQ.box(line, r.cx - 2, top, 4, y - top);
        CQ.el("div", "tag-dot", line);
        const tag = add(CQ.el("div", "tag " + (t.color || ""), d, CQ.rich(t.text)), key);
        if (t.lights) tag.lights = { ids, tok: t.lights.tok, pan: t.lights.pan }; // lit as it comes in (lightTag)
        // a wide tag slides along to stay on the screen and clear of the balance (inside the room at the
        // left, now that the balance is bigger: 2026-11-09); its line still lands on it
        const half = tag.offsetWidth / 2;
        const lo = -eqn.offsetLeft - this.stage.offsetLeft + 24 + half;
        const hi = this.stage.offsetWidth - eqn.offsetLeft - 12 - half;
        CQ.pos(tag, Math.max(lo, Math.min(hi, r.cx)), y);
        if (t.cue) c.querySelectorAll(`[data-key="${CSS.escape(key)}"]`).forEach((el) => (el.dataset.cue = t.cue)); // it waits until the voice says this
        // a side brought in before fades back as the voice moves on to the other side (t.fade: the word),
        // its box, line and label staying in sight, so the new side has the focus (Level 4's RHS line:
        // review, 2026-11-13, "Keep the LHS label visible but fade its highlight so RHS gets the focus")
        if (t.fade)
          this.onCue(t.fade, sig, () => {
            c.querySelectorAll(`[data-key="${CSS.escape(key)}"], [data-key="${CSS.escape("tagbox:" + t.text)}"]`).forEach((el) => el.classList.add("faded"));
            ids.forEach((id) => {
              const k = tok(id);
              if (k) k.classList.add("faded");
            });
          });
      });
      // the first beat: the equation is written in, one sign at a time; the beat's other pieces follow.
      // (Unless it glided in from the scene, Level 4's x + 2 = 7 (run's landed): it takes that one's place
      // at once, under it, and that one fades away.)
      let start = 150;
      if (!this.shown && this.landing) {
        const from = this.landing;
        this.landing = null;
        CQ.anim(from, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, essential: true }).then(() => from.remove());
        start = 450;
      } else if (!this.shown) {
        const signs = eqn.querySelectorAll(".tok");
        const writeEq = () =>
          signs.forEach((t, i) => {
            t.style.opacity = "";
            CQ.anim(t, [{ opacity: 0, translate: "0 14px" }, { opacity: 1, translate: "0 0" }], { duration: 480, delay: 120 + i * 190, easing: CQ.EASE.out, keep: false });
          });
        // s.cue.eqn: the equation is written in as the voice gets to that word ("Let's return to the
        // crown's equation.")
        if (s.cue && s.cue.eqn) {
          CQ.hideNow(signs);
          this.onCue(s.cue.eqn, sig, writeEq);
        } else writeEq();
        start = 120 + signs.length * 190 + 300;
      }
      // First the frame goes round the part of the balance the line is about (the rest of it fades);
      // then what is new comes in, one piece at a time (a tag with its line and bracket): words fade
      // in where they stay, and pictures fly over from the balance last. (s.cue.bal: the part lights up
      // on its word instead, with the maths that waits for the same word: x and the crown together.)
      let framed;
      if (s.bal && s.cue && s.cue.bal) {
        framed = this.light(null, before.bal);
        this.onCue(s.cue.bal, sig, () => this.light(s.bal, null));
      } else framed = this.light(s.bal, before.bal);
      if (framed && this.shown) start = Math.max(start, 550);
      const groups = new Map();
      c.querySelectorAll("[data-key]").forEach((el) => {
        const key = el.dataset.key;
        if (before.keys.has(key)) return;
        if (el.dataset.writes) return; // (a row that writes itself in, with the voice)
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(el);
      });
      const flying = (els) => els.some((el) => el.matches("[data-fly]") || el.querySelector("[data-fly]"));
      // a piece with a cue comes in when the voice says its word (in order, if several share it); a tag
      // with a cue is drawn in then, as tags always are: bracket, line, then its word written in
      const cued = new Map();
      groups.forEach((els, key) => {
        if (!els[0].dataset.cue) return;
        const cue = els[0].dataset.cue;
        if (!cued.has(cue)) cued.set(cue, []);
        cued.get(cue).push([key, els]);
        groups.delete(key);
      });
      cued.forEach((list, cue) => {
        // unseen until then (visibility: a piece's own animation, like the faint 1's blink, can't show it)
        list.forEach(([, els]) => els.forEach((el) => (el.style.visibility = "hidden")));
        this.onCue(cue, sig, () => {
          let n = 0;
          list.forEach(([key, els]) => {
            if (key.startsWith("tag:")) {
              els.forEach((el) => (el.style.visibility = ""));
              CQ.audio.play("ui.pop", { volume: 0.55 });
              this.drawTag(els, 0, true); // (quickly: its word lands while the voice is saying it)
              els.forEach((el) => el.lights && this.lightTag(el.lights));
              return;
            }
            els.forEach((el) => {
              const i = n++;
              setTimeout(() => {
                if (!this.shown || this.shown.sig !== sig) return;
                el.style.visibility = "";
                // a worked-out row pops in; a tag's box is drawn; anything else fades in where it
                // stays, as it does uncued
                if (el.classList.contains("nb-row") || el.classList.contains("x-sub")) CQ.anim(el, [{ opacity: 0, scale: "0.7" }, { opacity: 1, scale: "1.08", offset: 0.7 }, { opacity: 1, scale: "1" }], { duration: 520, easing: CQ.EASE.out, keep: false });
                else if (el.classList.contains("tag-box") || el.classList.contains("grp-outline")) drawBox(el, 0); // a box is drawn
                else if (el.classList.contains("fork-lines")) drawLines(el, 0); // its lines drawn up from the parts
                else CQ.anim(el, [{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], { duration: 600, easing: CQ.EASE.out, keep: false });
                if (i === 0) CQ.audio.play("ui.pop", { volume: 0.55 });
                if (el.classList.contains("grp-label")) writeIn(el, 150, 45); // its name is written in
              }, i * 450);
            });
          });
        });
      });
      const order = [...groups.keys()].sort((a, b) => flying(groups.get(a)) - flying(groups.get(b)));
      let at = start;
      order.forEach((key) => {
        const els = groups.get(key);
        if (this.shown && !flying(els))
          setTimeout(() => {
            if (this.shown && this.shown.sig === sig) CQ.audio.play("ui.pop", { volume: 0.4 });
          }, at);
        if (key.startsWith("tag:")) {
          at = this.drawTag(els, at) + 250; // bracket, line, word: each after the other
          return;
        }
        els.forEach((el) => {
          const fliers = el.matches("[data-fly]") ? [el] : [...el.querySelectorAll("[data-fly]")];
          if (fliers.length) return this.flyIn(fliers, at, sig);
          if (el.classList.contains("tag-box") || el.classList.contains("grp-outline")) return drawBox(el, at); // a box is drawn
          if (el.classList.contains("fork-lines")) return drawLines(el, at);
          CQ.anim(el, [{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], { duration: 600, delay: at, easing: CQ.EASE.out, keep: false });
          if (el.classList.contains("grp-label")) writeIn(el, at + 150, 45); // a label's word is written in
        });
        at += 500;
      });
      this.shown = { sig, keys, toks, bal: s.bal, rowCls };
      // things a beat does as the voice gets to its words (s.steps: { cue, bal, pans, side, sub, gather,
      // restore, tilt, flash }; a step with no cue happens at once): bal moves the frame to that part of
      // the balance (null: no frame); pans: the left pan glows like the LHS and the right pan like the
      // RHS; side: only that pan's things glow, in its side's colour ("left", "right", null: none); sub:
      // that value is put in for x on the balance (substitute); gather: the coins on the left pan gather
      // into one group; restore: the crown is put back; tilt: the balance tips (or levels) the way its
      // pans now weigh; flash: its hub flashes (level)
      const runStep = (st) => {
        if ("bal" in st) {
          this.light(st.bal, this.shown.bal);
          this.shown.bal = st.bal;
        }
        if (st.pans) CQ.balance.glowSides(true);
        if ("side" in st) ["left", "right"].forEach((sd) => CQ.balance.items[sd].forEach((it) => it.el.classList.toggle(sd === "left" ? "glow-lhs" : "glow-rhs", sd === st.side)));
        if (st.gather) CQ.xPan.gather().catch(() => {});
        if (st.restore) this.restore().catch(() => {});
        if (st.sub != null) this.substitute(st.sub).catch(() => {});
        if (st.tilt) CQ.balance.evaluate();
        if (st.flash) CQ.balance.flashEmblem();
        // lit: signs lit in a label's colour ({ ids, tok }); coins: the coins of a pan glow orange, like the
        // constants ("left", "right", "both" or null)
        if (st.lit) this.lightTag({ ids: st.lit.ids, tok: st.lit.tok });
        if ("coins" in st)
          ["left", "right"].forEach((sd) =>
            CQ.balance.items[sd].forEach((it) => it.el.classList.toggle("glow-const", it.type === "coin" && (st.coins === sd || st.coins === "both")))
          );
        if (st.flip) this.flip();
      };
      // s.flip = { cue }: the sides change places, on a copy of the equation under it (flip)
      if (s.flip) {
        const copy = CQ.eqTokens(c, EQ, "big flip-row");
        copy.dataset.key = "flip";
        keys.add("flip");
        copy.querySelectorAll(".tok").forEach((t) => {
          if (LHS.includes(t.dataset.id)) t.classList.add("lhs");
          if (t.dataset.id === "r") t.classList.add("rhs");
        });
        copy.style.visibility = "hidden";
        this.onCue(s.flip.cue, sig, () => this.flip());
      }
      (s.steps || []).forEach((st) => (st.cue ? this.onCue(st.cue, sig, () => runStep(st)) : runStep(st)));
      return eqn;
    },
    // The rows worked out under the equation fade away (a new try begins).
    async clearRows() {
      const rows = this.content.querySelector(".nb-rows");
      if (!rows || !rows.children.length) return;
      await CQ.run.when(CQ.anim(rows, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: CQ.EASE.in, essential: true }));
    },
    // What happens on the balance before a beat's line is said (b.before): the value tried is put in for
    // x (sub: the crown makes way for that many coins, beside the coins there), then the balance tips the
    // way the pans now weigh (tilt), its hub flashing when they are equal (flash); a moment to see it.
    // (Level 4's try, once both sides have been worked out: review, 2026-11-16, "jab LHS and RHS nikal le
    // tb crown ko replace kro and balance tilt kro".)
    async before(o) {
      if (o.sub != null) {
        await CQ.run.when(this.substitute(o.sub));
        await CQ.run.wait(250);
      }
      if (o.tilt) {
        const d = CQ.balance.evaluate();
        if (d === 0 && o.flash) CQ.balance.flashEmblem();
        await CQ.run.wait(d === 0 ? 900 : 1500);
      }
    },
    // A value put in for x on the balance, and the crown put back (CQ.xPan, below).
    substitute(v) {
      return CQ.xPan.put(v);
    },
    restore(quick) {
      return CQ.xPan.restore(quick);
    },
    // fn, when the voice of this beat's line gets to str (the question bar types with it), as long as
    // the beat is still on screen; at the latest after 15 s.
    // A label that names a sign lights it as it comes in, in the label's colour, and what it stands for on
    // the balance (Level 4: "Here x is a variable, and 2 is a constant. We add them together." Review,
    // 2026-11-13: "Reveal labels with the VO: Variable → Constant → Addition, highlighting each matching
    // symbol. Highlight the crown for x, then the two coins for 2. +: Highlight the plus sign"; the + was
    // plain from 2026-11-19 to 2026-12-04). L = { ids, tok: the colour ("var", "op", "const"; none: the
    // sign stays plain), pan: panLights' }.
    lightTag(L) {
      const eqn = this.content.querySelector(".eqn");
      L.ids.forEach((id) => {
        const t = eqn && eqn.querySelector(`.tok[data-id="${id}"]`);
        if (t && L.tok) t.classList.add("lit-" + L.tok);
      });
      if (L.pan) this.panLights(L.pan);
    },
    // The left pan's crown and coins lit with the signs they stand for: "crown" (gold, like x), "coins"
    // (orange, like the constant 3), "both", or null (none). The right pan's coins (lit orange with the 8
    // in "The values of 3 and 8…") go plain each time too: they used to stay lit through the formula
    // screen's later beats (review, 2026-12-22: "The right side coins will not be highlighted… Its
    // getting highlighted everytime").
    panLights(which) {
      CQ.balance.items.left.forEach((it) => {
        it.el.classList.toggle("glow", it.type === "crown" && (which === "crown" || which === "both"));
        it.el.classList.toggle("glow-const", it.type === "coin" && (which === "coins" || which === "both"));
      });
      CQ.balance.items.right.forEach((it) => it.el.classList.remove("glow-const"));
    },
    // One pan's things in its side's colour (left: teal, like the LHS; right: orange, like the RHS).
    sideGlow(side) {
      CQ.balance.items[side].forEach((it) => it.el.classList.add(side === "left" ? "glow-lhs" : "glow-rhs"));
    },
    // "Both sides are equal, even if we interchange them." (Simran's debrief, 2026-12-17: animate the sides
    // interchanging): the copy of the equation under it fades in, then its two sides change places, x + 3
    // over the top to the right and 8 under it to the left, the = staying between them: 8 = x + 3. Once.
    // The balance's pans change places with them, at the same time and the same way: the crown and its
    // three coins over to the right, the 8 coins under them to the left (review, 2026-12-22: "we can
    // interchange the balance LHS and RHS as well with the equation"; CQ.balance.swapPans).
    flip() {
      const row = this.content.querySelector(".flip-row");
      if (!row || row.flipped) return;
      row.flipped = true;
      const toks = [...row.querySelectorAll(".tok")];
      const by = (id) => toks.find((t) => t.dataset.id === id);
      row.style.visibility = "";
      CQ.audio.play("ui.pop", { volume: 0.55 });
      CQ.anim(row, [{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], { duration: 450, easing: CQ.EASE.out, keep: false });
      setTimeout(() => {
        if (!row.isConnected) return;
        const was = new Map(toks.map((t) => [t, t.offsetLeft]));
        // the new order: 8 = x + 3
        [by("r"), by("eq"), by("x"), by("plus"), by("c")].forEach((t) => row.insertBefore(t, row.deco));
        CQ.audio.play("ui.swoosh");
        if (!CQ.balance.swapped) CQ.balance.swapPans(false, 1100);
        const lift = row.offsetHeight * 0.55;
        toks.forEach((t) => {
          const dx = was.get(t) - t.offsetLeft;
          if (!dx) return;
          const dy = t.dataset.id === "r" ? lift : t.dataset.id === "eq" ? 0 : -lift; // (x + 3 over, 8 under)
          CQ.anim(
            t,
            CQ.motion.reduced
              ? [{ opacity: 0.2 }, { opacity: 1 }]
              : [{ translate: `${dx}px 0px` }, { translate: `${dx / 2}px ${dy}px`, offset: 0.5 }, { translate: "0px 0px" }],
            { duration: 1100, easing: CQ.EASE.inOut, keep: false, essential: true }
          );
        });
        setTimeout(() => row.isConnected && CQ.audio.play("ui.pop", { volume: 0.5 }), 1100);
      }, 600);
    },
    // fn when the voice gets to str in this beat's line, as it begins its last word (CQ.caption.when:
    // the question bar follows the voice word by word; a line with no voice, about when a voice would
    // have got there), as long as the beat is still the one on screen.
    onCue(str, sig, fn) {
      const r = this.renders;
      CQ.caption.when(this.lineText, str).then(() => {
        if (this.renders === r && this.shown && this.shown.sig === sig) fn();
      });
    },
    // Copies of things on the left pan fly over to their places on the formula screen (each picture in
    // fliers says which thing it is: "crown", "coin:0"…), one after another, starting at ms.
    flyIn(fliers, ms, sig) {
      CQ.hideNow(fliers);
      const left = CQ.balance.items.left;
      const source = (spec) => (spec === "crown" ? left.find((it) => it.type === "crown") : left.filter((it) => it.type === "coin")[+spec.split(":")[1]]);
      fliers.forEach((f, i) =>
        setTimeout(() => {
          if (!this.shown || this.shown.sig !== sig || !f.isConnected) return;
          const it = source(f.dataset.fly);
          const from = it && CQ.centerOf(it.el);
          const to = CQ.centerOf(f);
          if (!from || !to) return void (f.style.opacity = "");
          const fw = f.getBoundingClientRect().width || 1;
          const copy = f.cloneNode(true);
          copy.removeAttribute("data-fly");
          copy.style.opacity = "";
          copy.style.width = f.getBoundingClientRect().width / CQ.stage.scale + "px";
          copy.classList.add("nb-flyer");
          if (i === 0) CQ.audio.play("ui.swoosh", { volume: 0.6 });
          CQ.fly(CQ.ui.layer, copy, from, to, { duration: 950, arc: -150, scaleFrom: it.el.getBoundingClientRect().width / fw, scaleTo: 1 }).then(() => {
            f.style.opacity = "";
            CQ.audio.play("ui.pop", { volume: 0.45 });
          });
        }, ms + i * 170)
      );
    },
    // A tag comes in as it would be drawn: its bracket, the dot on its part and the line drawn down from
    // it, then the word written in. Returns when it is done (ms from now).
    drawTag(els, at, quick) {
      const br = els.find((e) => e.classList.contains("under-bracket"));
      const line = els.find((e) => e.classList.contains("tag-line"));
      const tag = els.find((e) => e.classList.contains("tag"));
      const k = quick ? 0.5 : 1; // (a tag that comes on its word is drawn in half the time)
      let t = at;
      if (br) {
        CQ.anim(br, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 * k, delay: t, easing: CQ.EASE.out, keep: false });
        t += 280 * k;
      }
      if (line) {
        CQ.anim(line, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 * k, delay: t, keep: false });
        CQ.anim(line, [{ clipPath: "inset(-10px -10px calc(100% - 8px) -10px)" }, { clipPath: "inset(-10px -10px -10px -10px)" }], { duration: 440 * k, delay: t + 120 * k, easing: CQ.EASE.out, keep: false });
        t += 560 * k;
      }
      if (tag) {
        CQ.anim(tag, [{ opacity: 0, scale: "0.85" }, { opacity: 1, scale: "1" }], { duration: 280, delay: t, easing: CQ.EASE.out, keep: false });
        t = writeIn(tag, t + 100, 45);
      }
      return t;
    },
    // The part of the balance this beat is about glows softly (CQ.frameBalance; the maths stays bright
    // beside it). Returns whether the glow moved to something new.
    light(bal, was) {
      if (bal === "level" && was !== "level") CQ.balance.flashEmblem(); // ("whole": the same frame, no flash)
      if (!bal) {
        if (this.framed) CQ.focus.off();
        this.framed = false;
        return false;
      }
      if (bal !== was || !this.framed) CQ.frameBalance(bal);
      this.framed = true;
      return bal !== was;
    },
    // Where the equation will stand when a run begins (stage px): each sign's middle, and the size of its
    // letters, for an equation gliding in to land on (Level 4's x + 2 = 7). Call it once open() has begun.
    placeOf(lower) {
      this.content.classList.toggle("lower", !!lower);
      const e = CQ.eqTokens(this.content, EQ, "big");
      e.style.visibility = "hidden";
      const at = {};
      e.querySelectorAll(".tok").forEach((t) => {
        const r = t.getBoundingClientRect();
        at[t.dataset.id] = CQ.stage.toStage(r.left + r.width / 2, r.top + r.height / 2);
      });
      const size = parseFloat(getComputedStyle(e).fontSize);
      e.remove();
      return { at, size };
    },
    // Run a list of beats with Next / Back. opts.lower: the equation sits lower on the screen (review,
    // 2026-11-07: "It can be little below"), for the runs with little written under it (the words, the
    // linear equation); trying values fills the screen under it, so that run keeps it higher.
    // opts.landed: an equation on screen that has glided to where this one stands (placeOf), which the
    // first beat takes over instead of writing it in.
    async run(beats, opts) {
      this.content.classList.toggle("lower", !!(opts && opts.lower));
      this.landing = (opts && opts.landed) || null;
      let i = 0;
      while (i < beats.length) {
        const b = beats[i];
        this.lineText = CQ.T(b.id, b.vars); // what the line says (things can wait for a word of it)
        if (b.clear) await this.clearRows(); // (the working so far fades away first)
        this.render(b.s);
        if (b.before) await this.before(b.before);
        if (b.gem && !CQ.gems.have.has(b.gem)) CQ.gems.collect(b.gem);
        const r = await CQ.say(b.id, { back: i > 0, vars: b.vars });
        i += r === "back" ? -1 : 1;
        if (i < 0) i = 0;
      }
    },
  };

  // (the words written on the formula screen are in js/content.js: formula; the check's Try in ui)
  const F = C().formula;
  const UI = C().ui;
  // Level 4's formula screen ("Let's find x to help Swappy swap!" to "Even if we interchange the two sides,
  // the equality still holds."): every mark comes as the voice names it, on x + 3 = 8.
  CQ.NB_WORDS = [
    // x and its crown light up as the voice says "find x"
    { id: "l4c1", s: { hl: ["x"], bal: "crown", cue: { hl: "find x", bal: "find x" } } },
    // x and its crown stay lit together, in the same soft gold
    { id: "l4c2", s: { hl: ["x"], bal: "crown" } },
    // A variable: its label comes in under x as the voice names it ("A variable"), and x lights up again
    // with its crown as the voice says "a symbol" (the symbol is x)
    { id: "l4c3", s: { hl: ["x"], bal: "crown", cue: { hl: "a symbol", bal: "a symbol" }, tags: [{ ids: "x", text: F.variable, color: "var", cue: "A variable" }] }, gem: "variable" },
    // The constants: 3 lights in orange with the three coins beside the crown on "3", 8 with the right pan's
    // coins on "8"; on "They are" a line is drawn up from each of them to one Constant label over the two
    // (review, 2026-12-22: "From 3 and 8 make a marking to show constant once"; there was a Constant label
    // over each). The Variable tag kept from the line before fades back, x with it, as the line begins
    // (same review: "Remove variable or dehighlight it").
    {
      id: "l4c4",
      s: {
        tags: [{ ids: "x", text: F.variable, color: "var", fade: "The values" }],
        fork: { ids: [["c"], ["r"]], text: F.constant, color: "const", cue: "They are" },
        steps: [
          { cue: "of 3", lit: { ids: ["c"], tok: "const" }, coins: "left" },
          { cue: "and 8", lit: { ids: ["r"], tok: "const" }, coins: "both" },
        ],
      },
      gem: "constant",
    },
    // x + 3 lights sign by sign as the voice reads it, with the crown and its three coins on "the crown"
    { id: "l4c5", s: { hl: LHS, bal: "left", cue: { hl: "x", hlBy: SAY_X(""), bal: "the crown" } } },
    // its bracket and the Algebraic expression label come in as the voice names it, then x + 3 lights sign
    // by sign as it is read ("Together, they form the algebraic expression x + 3.")
    { id: "l4c6", s: { hl: LHS, bal: "left", cue: { hl: "expression x", hlBy: SAY_X("expression "), bal: "+ 3" }, tags: [{ ids: LHS, text: F.expression, color: "expr", bracket: true, cue: "the algebraic" }] }, gem: "expression" },
    // "The balance shows x + 3 = 8.": the balance, level, on "The balance", and the equation sign by sign
    {
      id: "l4cShows",
      s: {
        hl: ["x", "plus", "c", "eq", "r"],
        bal: "level",
        cue: { bal: "The balance", hl: "shows x", hlBy: { x: "shows x", plus: "x +", c: "+ 3", eq: "3 =", r: "= 8" } },
      },
    },
    // An equation: x + 3 lights on "two", 8 on "expressions", = on "are equal" with the level beam, then the
    // whole equation is outlined and its Equation label comes in on "an equation"
    {
      id: "l4c7",
      s: {
        hl: ["x", "plus", "c", "r", "eq"],
        outline: true,
        outlineLabel: F.equation,
        cue: { hl: "are equal", hlBy: { x: "shows two", plus: "shows two", c: "shows two", r: "two expressions" }, outline: "an equation." },
        beam: "are equal",
      },
      gem: "equation",
    },
    // "A simple equation has one unknown value that we need to find.": x, the unknown, with its crown
    { id: "l4cSimple", s: { hl: ["x"], bal: "crown", cue: { hl: "one unknown", bal: "one unknown" } } },
    // The left-hand side: x + 3 turns teal and a box is drawn round it on "to the left", the = lights on
    // "equal sign", and the label comes in as the voice names it
    {
      id: "l4c8",
      s: {
        lhs: true,
        hl: ["eq"],
        cue: { lhs: "to the left", hl: "equal sign", hlOut: "is the left-hand" },
        tags: [{ ids: LHS, text: F.lhs, color: "lhs", box: true, boxCue: "to the left", cue: "is the left-hand" }],
      },
      gem: "lhs",
    },
    {
      id: "l4c9",
      s: {
        lhs: true,
        rhs: true,
        hl: ["eq"],
        cue: { rhs: "to the right", hl: "equal sign", hlOut: "is the right-hand" },
        tags: [
          { ids: LHS, text: F.lhs, color: "lhs", box: true, fade: "to the right" },
          { ids: ["r"], text: F.rhs, color: "rhs", box: true, row: 1, boxCue: "to the right", cue: "is the right-hand" },
        ],
      },
      gem: "rhs",
    },
    // "Even if we interchange the two sides, the equality still holds.": on "interchange" a copy of the
    // equation comes in under it and its two sides change places, x + 3 hopping over to the right and 8
    // under it to the left: 8 = x + 3 (the storyboard: x + 3 = 8 / 8 = x + 3); both sides glow on their
    // pans on "two sides" (the pans have changed places by then: x + 3 teal on the right, 8 orange on the
    // left, as in the equation), and go plain as the screen goes on
    { id: "l4c10", s: { lhs: true, rhs: true, steps: [{ cue: "two sides", pans: true }], flip: { cue: "interchange" } } },
  ];

  // Things come in one at a time, so a child can follow: each element fades up in turn, gap ms apart
  // (the CSS translate property, so their own transforms are left alone).
  function oneByOne(els, gap, start) {
    CQ.hideNow(els);
    els.forEach((el, i) => {
      if (!el) return;
      CQ.anim(el, [{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], {
        duration: 420,
        delay: (start || 0) + i * (gap || 260),
        easing: CQ.EASE.out,
        keep: false,
        essential: true,
      }).then(() => (el.style.opacity = ""));
    });
  }
  CQ.oneByOne = oneByOne;

  // A straight line from a label (at y0) to the part of an equation it names (at y1), ending in a dot
  // on that part, in equation coordinates. cls gives its colour (c-var, c-eq, c-lhs, c-rhs). (Where it
  // crosses a bracket it just goes over it: the dark band either side of it, "hop", was taken off, user
  // 2026-11-25: "remove this black line".) It is drawn faint; .on runs the colour down it from the label to the part (styles.css, "Labels joined to an
  // equation"). w: how thick it is.
  function leadLine(d, x, y0, y1, cls, w) {
    w = w || 4;
    const e = CQ.el("div", "lead " + (y1 > y0 ? "down " : "up ") + (cls || ""), d);
    CQ.box(e, x - w / 2, Math.min(y0, y1), w, Math.abs(y1 - y0));
    CQ.el("div", "lead-fill", e);
    CQ.el("div", "lead-dot", e);
    return e;
  }

  // The balance fades out (op 0: the label activity is about another equation) and back in (op 1).
  // A layer of the world fades from how it is now to op (1: back to its own look); the balance's, by name.
  CQ.layerTo = function (l, op, ms) {
    const from = parseFloat(getComputedStyle(l).opacity);
    l.style.opacity = op >= 1 ? "" : String(op);
    if (from === op) return Promise.resolve();
    return CQ.anim(l, [{ opacity: from }, { opacity: op }], { duration: ms || 600, easing: "ease", keep: false, essential: true });
  };
  CQ.balanceTo = (op, ms) => CQ.layerTo(CQ.world.balanceLayer, op, ms);

  // ------------------------------------------------------------------ shared board for activities
  // opts.still: the board doesn't grow in (its content comes in by itself: the label activity)
  function board(cls, opts) {
    const wrap = CQ.el("div", "activity " + cls, CQ.ui.overlay);
    CQ.el("div", "nb-dim", wrap);
    CQ.soft.set("activity", []); // the scene blurs behind the activity
    const b = CQ.el("div", "board", wrap);
    CQ.anim(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, essential: true });
    if (!(opts && opts.still)) CQ.anim(b, [{ transform: "scale(.9)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 600, easing: CQ.EASE.out, essential: true });
    CQ.audio.play("scroll.open");
    // the scene's Zippy rests once the dark is in. No Zippy on the activity screens (user, 2026-11-27: the
    // small Zippy in the bottom left corner from the design review of 2026-11-23 taken off)
    setTimeout(() => wrap.isConnected && CQ.zippy.setVisible(false), 500);
    wrap.board = b;
    return wrap;
  }
  // The last answer of a set is praised (the line says it) over a shower of confetti, wherever it is: the
  // label and sort activities, and each practice equation (the learning-section skill: "the LAST answer
  // of a set gets praise, a praise key over a confetti shower").
  function praise(x, y) {
    CQ.fx.confetti(CQ.ui.layer, x || 960, y || 420, 44);
    CQ.audio.play("confetti");
  }
  // ms, delay: how long it fades, and after how long (later and slower when the formula screen's dark
  // comes in under it meanwhile, so the scene never shows through in between)
  function closeBoard(wrap, ms, delay) {
    CQ.soft.set("activity", false);
    if (!CQ.notebook.isOpen) CQ.zippy.setVisible(true); // still under the dark: he is simply there as it lifts (not over a formula screen kept under it)
    return CQ.anim(wrap, [{ opacity: 1 }, { opacity: 0 }], { duration: ms || 480, delay: delay || 0, essential: true }).then(() => wrap.remove());
  }
  // Drag + tap-to-place helper for chips/cards onto targets. (el.sending: a wrong one shaking its head on
  // its way home, out of reach meanwhile.)
  function makeChip(el, home, ctl) {
    let grab = null;
    el.tabIndex = 0;
    const setPos = (p) => CQ.pos(el, p.x, p.y);
    setPos(home);
    CQ.drag(el, {
      enabled: () => !el.placed && !el.sending,
      start: (pt) => {
        grab = { dx: home.x - pt.x, dy: home.y - pt.y, cur: { x: home.x, y: home.y } };
        el.classList.add("dragging");
        CQ.audio.play("bar.pick");
        CQ.hand.stop();
      },
      move: (pt) => {
        grab.cur = { x: pt.x + grab.dx, y: pt.y + grab.dy };
        setPos(grab.cur);
        ctl.hover(grab.cur);
      },
      end: () => {
        el.classList.remove("dragging");
        ctl.hover(null);
        const target = ctl.targetAt(grab.cur);
        if (target) ctl.drop(el, target);
        else ctl.back(el);
      },
      tap: () => {
        el.classList.remove("dragging");
        ctl.select(el);
      },
      key: () => ctl.select(el),
    });
    el.home = home;
    el.goHome = () =>
      CQ.tween(
        280,
        (k) => {
          const from = el.from || home;
          setPos({ x: CQ.lerp(from.x, home.x, k), y: CQ.lerp(from.y, home.y, k) });
        },
        CQ.ease.out
      );
    return el;
  }
  // A control that has been answered is done with: no longer in the keyboard's way (the learning-section
  // skill: controls are "spent once answered").
  function spend(...els) {
    els.forEach((e) => {
      if (!e) return;
      e.tabIndex = -1; // (if it has the focus, Tab still goes on from it to the next one)
      e.setAttribute("aria-disabled", "true");
    });
  }
  function inRect(p, r) {
    return p && p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1;
  }
  function rectOf(el, pad) {
    const r = el.getBoundingClientRect();
    const a = CQ.stage.toStage(r.left, r.top);
    const b = CQ.stage.toStage(r.right, r.bottom);
    pad = pad || 0;
    return { x0: a.x - pad, y0: a.y - pad, x1: b.x + pad, y1: b.y + pad };
  }

  // ------------------------------------------------------------------ Activity: is this an equation?
  // Level 4 (the storyboard's "Now, let's identify a few equations."; Simran's debrief, 2026-12-17: no Yes /
  // No buttons, three or four cards): four cards in a tray in the middle, "Equation" at the left, "Not an
  // equation" at the right. A card dragged (or tapped, then its box tapped) into the right box snaps in
  // with the chime, turning green, and nothing is said (review, 2026-12-22: "Not required. Once correct do
  // not say anything."; it said why, "It shows two expressions are equal."); a wrong box: the screen
  // shakes, red light glows in from its corners and the card
  // goes back to the tray (the same card wrong again: its box glows). The board comes over the formula
  // screen, which is left empty under it for Level 4's next part to write afresh.
  CQ.activityEquations = async function () {
    const c = C().sort;
    const wrap = board("sort-act eqsort-act");
    const TOP = 200;
    const H = 760;
    const PANEL_W = 560;
    const TRAY_W = 400;
    const GAP = 50;
    const CARD = { w: 330, h: 100 };
    const N = c.cards.length;
    const X = { yes: 960 - TRAY_W / 2 - GAP - PANEL_W, tray: 960 - TRAY_W / 2, no: 960 + TRAY_W / 2 + GAP };
    const at = (cls, x, y, w, h) => {
      const e = CQ.el("div", cls, wrap);
      CQ.box(e, x, y, w, h);
      return e;
    };
    const slotAt = (cls, p) => {
      const e = at("card-slot" + (cls ? " " + cls : ""), p.x - CARD.w / 2 - 8, p.y - CARD.h / 2 - 8, CARD.w + 16, CARD.h + 16);
      e.at = p;
      return e;
    };
    const bins = {};
    [
      ["yes", c.yes, "lhs"],
      ["no", c.no, "rhs"],
    ].forEach(([k, label, color]) => {
      const bin = CQ.el("button", "bin " + color, wrap);
      CQ.box(bin, X[k], TOP, PANEL_W, H);
      bin.type = "button";
      CQ.el("div", "bin-head", bin, label);
      bin.kind = k;
      bin.setAttribute("aria-label", label);
      bin.addEventListener("click", () => ctl.tapTarget(bin));
      // where its cards go, one under another, under the heading (open room: nothing tells how many belong)
      const room = (H - 110) / N;
      bin.slots = c.cards.map((_, j) => ({ at: { x: X[k] + PANEL_W / 2, y: TOP + 90 + room * (j + 0.5) } }));
      bin.used = 0;
      bins[k] = bin;
    });
    const tray = at("sort-tray", X.tray, TOP, TRAY_W, H);
    tray.setAttribute("aria-label", C().ui.cardTray);
    const pitch = H / N;
    const traySlots = c.cards.map((_, i) => slotAt("", { x: 960, y: TOP + pitch * (i + 0.5) }));
    let placed = 0;
    let selected = null;
    let finish;
    const done = new Promise((r) => (finish = r));
    const cards = [];
    const ctl = {
      hover(p) {
        Object.values(bins).forEach((bin) => bin.classList.toggle("hover", inRect(p, rectOf(bin, 10))));
      },
      targetAt(p) {
        return Object.values(bins).find((bin) => inRect(p, rectOf(bin, 20)));
      },
      select(el) {
        cards.forEach((cd) => cd.classList.toggle("selected", cd === el && !cd.placed));
        selected = el.placed ? null : el;
        CQ.audio.play("ui.pop");
      },
      tapTarget(bin) {
        if (!selected) return;
        const el = selected;
        selected = null;
        el.classList.remove("selected");
        el.from = el.home;
        this.drop(el, bin);
      },
      back(el) {
        el.from = { x: parseFloat(el.style.left), y: parseFloat(el.style.top) };
        CQ.audio.play("bar.return");
        el.goHome();
      },
      drop(el, bin) {
        const right = el.card.yes ? "yes" : "no";
        if (bin.kind === right) {
          const slot = bin.slots[bin.used++];
          el.placed = true;
          el.classList.add("placed", right === "yes" ? "lin" : "nonlin");
          el.classList.remove("glow", "selected");
          spend(el);
          const from = el.from && el.from !== el.home ? el.from : { x: parseFloat(el.style.left), y: parseFloat(el.style.top) };
          CQ.tween(260, (k) => CQ.pos(el, CQ.lerp(from.x, slot.at.x, k), CQ.lerp(from.y, slot.at.y, k)), CQ.ease.out).then(() => el.isConnected && CQ.answer.right(el, { silent: true }));
          CQ.audio.play("correct");
          CQ.track("answer", { activity: "equations", card: el.card.eq, choice: bin.kind, correct: true });
          placed++;
          // nothing said: the last card in, a moment to see it land, then the praise
          if (placed === cards.length) CQ.run.wait(900).then(finish, () => {});
        } else {
          el.misses = (el.misses || 0) + 1;
          CQ.track("answer", { activity: "equations", card: el.card.eq, choice: bin.kind, correct: false, attempt: el.misses });
          el.sending = true;
          el.from = { x: parseFloat(el.style.left), y: parseFloat(el.style.top) };
          CQ.answer
            .wrong(el)
            .then(() => el.isConnected && el.goHome())
            .then(() => (el.sending = false));
          if (el.misses >= 2) {
            bins[right].classList.add("glow");
            setTimeout(() => bins[right].classList.remove("glow"), 2600);
          }
        }
      },
    };
    c.cards.forEach((card, i) => {
      const el = CQ.el("div", "eq-card", wrap, `<span class="eqc">${CQ.rich(card.eq)}</span>`);
      el.card = card;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", CQ.speakable(card.eq));
      makeChip(el, traySlots[i].at, ctl);
      cards.push(el);
    });
    // the hand shows how: it takes a card from the tray into its box, holding it by its right end
    const showHow = (cd) => {
      const bin = bins[cd.card.yes ? "yes" : "no"];
      const slot = bin.slots[bin.used];
      if (!slot) return;
      const grip = { x: 120, y: 16 };
      const a = CQ.centerOf(cd);
      CQ.hand.drag({ x: a.x + grip.x, y: a.y + grip.y }, { x: slot.at.x + grip.x, y: slot.at.y + grip.y }, 1, {
        carry: () => {
          const w = CQ.el("div", "hand-carry");
          CQ.el("div", "eq-card carried", w, cd.innerHTML);
          return w;
        },
        carryAt: { x: -grip.x, y: -grip.y },
      });
    };
    hideAll([bins.yes, bins.no, tray, ...traySlots, ...cards]);
    // the formula screen under the board is left empty, to be written afresh after it (Level 4's next part)
    setTimeout(() => wrap.isConnected && CQ.notebook.isOpen && CQ.notebook.blank(), 500);
    await CQ.say("l4e1", { advance: "auto", pause: 200 });
    // as the voice says them: the cards in their tray on "simple equation", the two boxes on "the correct box"
    const line = CQ.T("l4eDrag");
    const said = CQ.say("l4eDrag", { advance: "auto", pause: 100 });
    const onWord = (cue) => CQ.run.when(Promise.race([said, CQ.caption.when(line, cue)]));
    await onWord("simple equation");
    comeIn(tray, "rise", 360);
    traySlots.forEach((sl) => comeIn(sl, "rise", 300));
    await CQ.run.wait(200);
    for (const cd of cards) {
      comeIn(cd, "rise", 360);
      await CQ.run.wait(140);
    }
    await onWord("the correct");
    for (const bin of [bins.yes, bins.no]) {
      comeIn(bin, "pop", 360);
      await CQ.run.wait(writeIn(bin.querySelector(".bin-head"), 250, 40) + 80);
    }
    await said;
    showHow(cards[0]);
    CQ.idle.arm(() => {
      const cd = cards.find((x) => !x.placed);
      if (cd) showHow(cd);
    }, 9000);
    await CQ.run.when(done);
    CQ.idle.disarm();
    CQ.hand.stop();
    // every card in: the empty tray goes and the two boxes glide together into the middle, with their cards
    const shift = TRAY_W / 2 + GAP / 2;
    CQ.anim(tray, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: CQ.EASE.in });
    traySlots.forEach((sl) => CQ.anim(sl, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: CQ.EASE.in }));
    await CQ.run.wait(200);
    const glide = (el, dx) => CQ.anim(el, [{ translate: "0px 0px" }, { translate: `${dx}px 0px` }], { duration: 650, easing: CQ.EASE.inOut });
    glide(bins.yes, shift);
    glide(bins.no, -shift);
    cards.forEach((cd) => glide(cd, cd.card.yes ? shift : -shift));
    await CQ.run.wait(700);
    praise(); // (the last card in: praise, over a shower of confetti)
    await CQ.say("l4eDone", { advance: "auto", pause: 300 });
    // the sorted boxes stay until the child taps Next (asked 2026-12-24)
    await CQ.next.wait();
    CQ.flow.tapped = true;
    // the board fades; under it the formula screen, left open and empty (from Level 4's first part), takes over
    await CQ.run.when(closeBoard(wrap, 700));
    CQ.flow.handOver = "L4g";
  };

  // Where a token's sign is actually drawn (its ink, not its padded box), across, in equation
  // coordinates: { x0, x1 }. An x is measured in its own face, where it stands in its token (its italic
  // leans out past its box: measured in the token's face, the ink of Swifty Math's x came out 25 px
  // short, and the 1 of x¹ sat on its arm).
  function inkX(t) {
    const v = t.querySelector ? t.querySelector(".v") : null;
    const e = v || t;
    const cs = getComputedStyle(e);
    const ctx = (inkX.ctx = inkX.ctx || document.createElement("canvas").getContext("2d"));
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = ctx.measureText(e.textContent);
    const left = e === t || e.offsetParent === t.offsetParent ? e.offsetLeft : t.offsetLeft + e.offsetLeft;
    const start = left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
    return { x0: start - m.actualBoundingBoxLeft, x1: start + m.actualBoundingBoxRight };
  }
  // Where a token's sign starts at the top (the top of its ink), down from the top of its equation: its
  // baseline (found with a probe), less how far the glyph stands above it (an x in its own face).
  function inkTop(t) {
    const v = t.querySelector(".v") || t;
    const eqn = t.closest(".eqn");
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    v.appendChild(probe);
    const k = eqn.offsetHeight ? eqn.getBoundingClientRect().height / eqn.offsetHeight : 1;
    const base = (probe.getBoundingClientRect().top - eqn.getBoundingClientRect().top) / k;
    probe.remove();
    const cs = getComputedStyle(v);
    const ctx = (inkX.ctx = inkX.ctx || document.createElement("canvas").getContext("2d"));
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return base - ctx.measureText(v.textContent).actualBoundingBoxAscent;
  }
  // A box is drawn round its part, from left to right, from `at` ms (hidden until then).
  function drawBox(el, at) {
    return CQ.anim(el, [{ clipPath: "inset(-16px 100% -16px -16px)" }, { clipPath: "inset(-16px -16px -16px -16px)" }], { duration: 560, delay: at || 0, easing: CQ.EASE.out, keep: false });
  }
  // A fork's lines (s.fork): each dot pops on its part, then its line is drawn up to the label (a dash
  // drawn out: stroke-dashoffset), from `at` ms.
  function drawLines(el, at) {
    at = at || 0;
    el.querySelectorAll("circle").forEach((c) => CQ.anim(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: at, easing: CQ.EASE.out, keep: false }));
    el.querySelectorAll("path").forEach((p) => {
      p.style.strokeDasharray = "1";
      CQ.anim(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: CQ.motion.reduced ? 1 : 420, delay: at + 120, easing: CQ.EASE.out, keep: false });
    });
  }
  // Letters of el come in one after another, as if written: from `at` ms, `each` ms apart. Returns
  // when it will be done (ms).
  function writeIn(el, at, each) {
    each = each || 45;
    const chars = [];
    const walk = (node) =>
      Array.from(node.childNodes).forEach((c) => {
        if (c.nodeType === 1) return walk(c);
        if (c.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        for (const ch of c.textContent) {
          const sp = document.createElement("span");
          sp.className = "wch";
          sp.textContent = ch;
          frag.appendChild(sp);
          chars.push(sp);
        }
        c.replaceWith(frag);
      });
    walk(el);
    el.classList.add("writing");
    const t0 = performance.now() + (at || 0);
    let shown = 0;
    const step = (now) => {
      if (!el.isConnected) return;
      const k = Math.min(chars.length, Math.floor((now - t0) / each) + 1);
      while (shown < k) chars[shown++].classList.add("on");
      if (shown < chars.length) requestAnimationFrame(step);
      else el.classList.remove("writing");
    };
    requestAnimationFrame(step);
    return (at || 0) + chars.length * each;
  }
  CQ.writeIn = writeIn;
  // Letters of el written in one after another, as if by hand, part by part, each part as the voice of
  // the line says its word (review, 2026-11-16: "animation se dikhao likhte hue: LHS: 4 + 2 = 6", and
  // "when the VO says 7, 7 should appear"): parts = [{ text, cue }] in order, their letters (spaces
  // aside) the letters of el; a part with no cue follows straight on from the one before. each: ms per
  // letter. alive(): false once el's screen has moved on (it stops). Resolves when all is written.
  CQ.writeOut = async function (el, parts, line, each, alive) {
    each = each || 70;
    const chars = [];
    const walk = (node) =>
      Array.from(node.childNodes).forEach((c) => {
        if (c.nodeType === 1) return walk(c);
        if (c.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        for (const ch of c.textContent) {
          const sp = document.createElement("span");
          sp.className = "wch";
          sp.textContent = ch;
          frag.appendChild(sp);
          chars.push(sp);
        }
        c.replaceWith(frag);
      });
    walk(el);
    el.classList.add("writing");
    el.style.visibility = "hidden"; // (a row with a box round it: the box too, until its first part)
    const ok = () => el.isConnected && (!alive || alive());
    // each part's letters (with the spaces before them)
    let k = 0;
    const groups = parts.map((p, i) => {
      const n = String(p.text).replace(/\s+/g, "").length;
      const g = [];
      let got = 0;
      while (k < chars.length && (got < n || (i === parts.length - 1 && k < chars.length))) {
        if (!/\s/.test(chars[k].textContent)) got++;
        g.push(chars[k++]);
      }
      return g;
    });
    for (let i = 0; i < parts.length; i++) {
      if (parts[i].cue) await CQ.caption.when(line, parts[i].cue);
      if (!ok()) return;
      if (i === 0) {
        el.style.visibility = "";
        CQ.anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, keep: false });
      }
      if (i === 0 || parts[i].cue) CQ.audio.play("ui.pop", { volume: 0.45 });
      for (const ch of groups[i]) {
        if (!ok()) return;
        ch.classList.add("on");
        if (!/\s/.test(ch.textContent)) await CQ.sleep(each);
      }
    }
    el.classList.remove("writing");
  };
  // One step at a time, so a child can follow: something comes into view (fade + a little rise, or a
  // pop), and the steps wait for each other (CQ.run.wait stops while the menu is open).
  const showStep = (el, how, ms) => {
    if (!el) return Promise.resolve();
    const kf = how === "pop" ? [{ opacity: 0, scale: "0.6" }, { opacity: 1, scale: "1" }] : [{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }];
    el.style.opacity = "";
    return CQ.anim(el, kf, { duration: ms || 380, easing: how === "pop" ? CQ.EASE.back : CQ.EASE.out, keep: false, essential: true });
  };
  // A board's things come in one at a time, each the way it would be drawn, and wait hidden (and can't
  // be touched) until their turn: "rise" (fade in with a little rise), "pop", "line" (a line drawn out
  // from the part it starts at, its dot first).
  const hideAll = (els) => {
    CQ.hideNow(els);
    els.forEach((e) => e && (e.style.pointerEvents = "none"));
  };
  const comeIn = (el, how, ms) => {
    if (!el) return Promise.resolve();
    el.style.pointerEvents = "";
    if (how === "line") {
      el.style.opacity = "";
      // .up: its part is above it, so it is drawn downwards; otherwise upwards from the part below
      const from = el.classList.contains("up") ? "inset(-10px -10px calc(100% - 8px) -10px)" : "inset(calc(100% - 8px) -10px -10px -10px)";
      return CQ.anim(el, [{ clipPath: from }, { clipPath: "inset(-10px -10px -10px -10px)" }], { duration: ms || 420, easing: CQ.EASE.out, keep: false, essential: true });
    }
    return showStep(el, how, ms);
  };
  // ------------------------------------------------------------------ Finale
  // Only the jungle and Zippy dancing (asked 2026-11-18: "nothing I want, only Zippy is dancing", the
  // voice-over, "without any text", "some magic things happen around him"). The balance, Grumble, the
  // bars and the hanging Zippy are not there (asked 2026-11-19: the last balance showed a moment before
  // it; now the child taps Next on the last practice equation and the board's dark lifts straight onto
  // the jungle); a burst of gold sparkles, and there Zippy stands on the paving, the crown on his head and his bag over his shoulder, dancing and laughing to the finale
  // music: one frame of his sheet per eighth note, so his 8 frames are one bar. Around him a soft gold
  // glow breathes, stars twinkle, gold specks float up, and at the start of every bar a little burst of
  // sparkles pops up somewhere round him. He laughs, and the narrator's line is heard (not shown in the
  // question bar). Then (asked 2026-11-18: "add a mission complete in a magical way in upper side. Upper
  // top. And monkey is dancing for 7 to 8 seconds. And then replay button will come in between. And
  // nothing"): the finale's title (here "Quest complete!", with "All crowns collected!" under it: Simran's
  // debrief, 2026-12-17) drops in across the top letter by letter, each with a little burst of
  // sparkles, stars twinkling round it and a wave of light running through its letters now and then; he
  // dances for four bars (8 s), then holds his pose, fist up and laughing; and the Play again button pops
  // up between the title and his crown, breathing gently, to play the quest again from the start.
  // Nothing else: the corner buttons (the screens list, Play this screen again) stay as everywhere.
  // Smooth: the frames sit side by side on one strip behind a window, and the strip slides (transform
  // only: nothing is redrawn), each frame landing on a whole pixel; the frame on show is worked out from
  // the clock at every screen refresh, so a late refresh never slows the dance or puts it out of step.
  // The magic runs as browser animations (transform and opacity). With Reduced motion he stands still,
  // laughing, and the magic is held lit.
  const DANCE = {
    x: 960, // stage px: the middle of his cell, between his feet (in the middle, with Play again at the
    // bottom centre under him: design review, 2026-11-23, "Move it to the bottom centre"). Since
    // 2026-11-25 nothing else is on the screen with him (user: remove the results row and the balance
    // behind him, "and do this nicely"), so he is a little bigger again and fills the room between the
    // title and the button...
    y: 888, // ...and the paving under them
    scale: 1.2,
    beat: 250, // ms a frame: an eighth note of the finale music (120 BPM, js/audio.js)
    still: 2, // with Reduced motion: frame 2 (fist up, laughing)
    body: -270, // his middle, from his feet (stage px)
  };
  // Where the stars twinkle, from between his feet (stage px): all round him, clear of him, his raised
  // hand and his bag; the top ones clear of the title's letters.
  const STARS = [
    [-306, -480], [-366, -254], [-265, -91], [295, -510], [377, -306], [306, -113],
    [-347, -600], [347, -610], [-438, -428], [449, -173], [458, -469],
  ];
  const SPECKS = 22; // gold specks floating up from the paving round him
  const BAR = 2000; // ms: a bar of the finale music (8 frames); a sparkle burst on each
  const DANCE_FOR = 4 * BAR; // he dances four bars ("7 to 8 seconds"), then holds his pose
  const TITLE = { x: 960, y: 150 }; // the title ("Quest complete!"): its middle, across the top, clear of the corner buttons
  // Play again at the bottom centre, under him (design review, 2026-11-23: "The Play Again button sits
  // between the title and Zippy's crown, so the screen feels crowded. Move it to the bottom centre"). (The
  // review's results row under the title, the crowns, the equations solved and the words learned on
  // wooden plaques, was taken off: user, 2026-11-25.)
  const AGAIN = { x: 960, y: 990 };
  // stars twinkling round the title, from its middle (stage px), clear of its letters
  const TITLE_STARS = [[-640, -50], [655, -40], [-590, 70], [600, 75], [-700, 20], [710, 25]];

  CQ.activityFinale = async function () {
    const s = window.SPRITES.zippy_dance;
    const still = CQ.motion.reduced;
    const wrap = CQ.el("div", "activity finale-act", CQ.ui.overlay);
    const back = CQ.el("div", "finale-magic", wrap); // behind him: the glow and the specks
    const glow = CQ.el("div", "finale-glow", back);
    CQ.pos(glow, DANCE.x, DANCE.y + DANCE.body);
    const shadow = CQ.el("div", "finale-shadow", wrap);
    CQ.pos(shadow, DANCE.x, DANCE.y);

    // Zippy: a window one frame big, and the strip of frames inside it
    const fw = Math.round(s.w * DANCE.scale);
    const fh = Math.round(s.h * DANCE.scale);
    const k = fw / s.w;
    const fig = CQ.el("div", "finale-dancer", wrap);
    CQ.box(fig, DANCE.x - s.ax * k, DANCE.y - s.ay * k, fw, fh);
    fig.style.transformOrigin = `${s.ax * k}px ${s.ay * k}px`; // he grows from his feet
    const strip = CQ.el("img", "finale-strip", fig);
    strip.alt = "";
    strip.draggable = false;
    strip.src = s.src;
    CQ.box(strip, 0, 0, fw * s.count, fh);
    const show = (f) => (strip.style.transform = `translate3d(${-(f - 1) * fw}px, 0, 0)`);
    show(still ? DANCE.still : 1);
    const front = CQ.el("div", "finale-magic", wrap); // in front: the stars
    [back, shadow, fig, front].forEach((e) => e.setAttribute("aria-hidden", "true")); // (only the title and the button are read)

    // "Quest complete!" across the top, its letters waiting to drop in (the name titles' gold letters in
    // a dark edge: CQ.nameBurst's look), and the Play again button, waiting for the dance to end
    const c = C().finale;
    const title = CQ.el("div", "nameburst orange finale-title", wrap);
    title.setAttribute("role", "heading");
    title.setAttribute("aria-level", "1");
    title.setAttribute("aria-label", c.title);
    CQ.pos(title, TITLE.x, TITLE.y);
    const word = CQ.el("div", "nb-word", title);
    word.setAttribute("aria-hidden", "true");
    const letters = Array.from(c.title).map((ch) => {
      const l = CQ.el("span", "nb-ch" + (ch === " " ? " gap" : ""), word, ch === " " ? "\u00a0" : ch);
      l.setAttribute("data-ch", ch === " " ? "\u00a0" : ch);
      return l;
    });
    CQ.hideNow(letters);
    // its second line, "All crowns collected!" (the storyboard's last card), comes in under it after the title
    const sub = CQ.el("div", "finale-sub", wrap, CQ.rich(c.sub));
    CQ.hideNow(sub);
    const titleStars = TITLE_STARS.map(([dx, dy]) => {
      const st = CQ.el("div", "sparkle finale-star", front);
      CQ.pos(st, TITLE.x + dx, TITLE.y + dy);
      return st;
    });

    // the magic round him (built while he is still unseen)
    const loop = (el, kf, dur, delay, opts) =>
      el.animate(kf, Object.assign({ duration: dur, delay: -delay, iterations: Infinity, easing: "ease-in-out" }, opts));
    STARS.forEach(([dx, dy], i) => {
      const st = CQ.el("div", "sparkle finale-star", front);
      CQ.pos(st, DANCE.x + dx + CQ.rand(-18, 18), DANCE.y + dy + CQ.rand(-18, 18));
      const size = CQ.rand(0.75, 1.3).toFixed(2);
      if (still) return (st.style.transform = `translate(-50%,-50%) scale(${(size * 0.8).toFixed(2)})`);
      const at = (sc, r) => `translate(-50%,-50%) scale(${(sc * size).toFixed(2)}) rotate(${r}deg)`;
      const dur = CQ.rand(1800, 2800);
      loop(st, [
        { transform: at(0, 0), opacity: 0 },
        { transform: at(1, 45), opacity: 1, offset: 0.3 },
        { transform: at(0.8, 75), opacity: 0.9, offset: 0.5 },
        { transform: at(0, 120), opacity: 0, offset: 0.8 },
        { transform: at(0, 120), opacity: 0 },
      ], dur, (i / STARS.length) * dur);
    });
    if (!still)
      for (let i = 0; i < SPECKS; i++) {
        const sp = CQ.el("div", "finale-speck", back);
        CQ.pos(sp, DANCE.x + CQ.rand(-420, 420), DANCE.y + CQ.rand(-60, 10));
        const size = CQ.rand(0.6, 1.3).toFixed(2);
        const dx = CQ.rand(-70, 70);
        const up = CQ.rand(380, 640);
        const dur = CQ.rand(3600, 6000);
        loop(sp, [
          { transform: `translate(-50%,-50%) scale(${size})`, opacity: 0 },
          { transform: `translate(-50%,-50%) translate(${dx * 0.3}px, ${-up * 0.25}px) scale(${size})`, opacity: 1, offset: 0.25 },
          { transform: `translate(-50%,-50%) translate(${dx}px, ${-up}px) scale(${size * 0.4})`, opacity: 0 },
        ], dur, (i / SPECKS) * dur, { easing: "linear" });
      }

    // a little burst of sparkles somewhere round him (each sparkle goes when it has faded)
    const burst = () => {
      const [dx, dy] = CQ.pick(STARS);
      const x = DANCE.x + dx * 0.9;
      const y = DANCE.y + dy * 0.9;
      for (let i = 0; i < 5; i++) {
        const sp = CQ.el("div", "sparkle finale-star", front);
        CQ.pos(sp, x + CQ.rand(-50, 50), y + CQ.rand(-50, 50));
        const at = (sc, r) => `translate(-50%,-50%) scale(${sc.toFixed(2)}) rotate(${r}deg)`;
        const sc = CQ.rand(0.5, 1);
        sp.animate([
          { transform: at(0, 0), opacity: 0 },
          { transform: at(sc, 60), opacity: 1, offset: 0.35 },
          { transform: at(0, 140), opacity: 0 },
        ], { duration: CQ.rand(700, 1000), delay: i * 70, easing: "ease-out", fill: "both" }).finished.then(() => sp.remove(), () => sp.remove());
      }
    };

    // the dance: the frame for this moment, at every screen refresh, for four bars; then he holds his pose
    let t0 = 0;
    let shown = 0;
    let bar = 0;
    let danced;
    const danceOver = new Promise((r) => (danced = r));
    const dance = () => {
      if (still) return danced();
      strip.style.willChange = "transform"; // (only while he dances)
      const off = CQ.ticker.add((dt, now) => {
        if (!wrap.isConnected) return off(); // another screen has been chosen
        if (!t0) t0 = now;
        if (now - t0 >= DANCE_FOR) {
          off();
          show((shown = DANCE.still)); // fist up, laughing
          strip.style.willChange = "";
          return danced();
        }
        const f = (Math.floor((now - t0) / DANCE.beat) % s.count) + 1;
        if (f !== shown) show((shown = f));
        const b = Math.floor((now - t0) / BAR) + 1;
        if (b !== bar) {
          bar = b;
          burst();
        }
      });
    };

    // The title comes in: each letter drops in from above and lands with a little pop, one after the
    // other, a few sparkles bursting from every other one as it lands; then the stars round it twinkle,
    // and every few seconds a wave of light runs through the letters (each lifts and swells a little in
    // turn). With Reduced motion the letters simply fade in, one after the other, and stay still.
    const titleIn = () => {
      CQ.audio.play("name.burst");
      CQ.anim(sub, still ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translate(-50%, 24px)" }, { opacity: 1, transform: "translate(-50%, 0)" }], {
        duration: 600,
        delay: letters.length * (still ? 40 : 85) + 300,
        easing: CQ.EASE.out,
        keep: false,
        essential: true,
      }).then(() => (sub.style.opacity = ""));
      letters.forEach((l, i) => {
        const kf = still ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: "translateY(-150px) scale(.4)", opacity: 0 }, { transform: "translateY(0) scale(1)", opacity: 1 }];
        CQ.anim(l, kf, { duration: still ? 300 : 520, delay: i * (still ? 40 : 85), easing: CQ.EASE.back, keep: false, essential: true }).then(() => {
          l.style.opacity = "";
          if (still || !wrap.isConnected || l.classList.contains("gap")) return;
          if (i % 2 === 0) {
            const p = CQ.centerOf(l);
            if (p) CQ.fx.sparkle(front, p.x, p.y, 4, 70);
          }
          // the wave of light, every 3.6 s, running from the first letter to the last
          loop(l, [
            { transform: "translateY(0) scale(1)" },
            { transform: "translateY(-12px) scale(1.12)", offset: 0.07 },
            { transform: "translateY(0) scale(1)", offset: 0.15 },
            { transform: "translateY(0) scale(1)" },
          ], 3600, -(1400 + i * 60), { easing: "ease-in-out" });
        });
      });
      titleStars.forEach((st, i) => {
        const size = 0.8 + (i % 3) * 0.2;
        if (still) {
          st.style.transform = `translate(-50%,-50%) scale(${size * 0.8})`;
          return CQ.anim(st, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 400 + i * 120, essential: true });
        }
        const at = (sc, r) => `translate(-50%,-50%) scale(${(sc * size).toFixed(2)}) rotate(${r}deg)`;
        loop(st, [
          { transform: at(0, 0), opacity: 0 },
          { transform: at(1, 45), opacity: 1, offset: 0.3 },
          { transform: at(0.8, 75), opacity: 0.9, offset: 0.5 },
          { transform: at(0, 120), opacity: 0, offset: 0.8 },
          { transform: at(0, 120), opacity: 0 },
        ], 2200, -(i * 380) - 1400);
      });
    };
    // Play again pops up at the bottom, under him, with a burst of sparkles, and breathes gently (CSS) to
    // be tapped: the quest starts again from the beginning.
    const againIn = () => {
      const holder = CQ.el("div", "finale-again", wrap);
      CQ.pos(holder, AGAIN.x, AGAIN.y);
      const btn = CQ.button("btn-wood fin-again", `${CQ.ICON.restart}<span>${c.replay}</span>`, c.replay, holder, () => {
        btn.disabled = true;
        CQ.audio.play("ui.tap");
        CQ.flow.chapter("intro");
      });
      CQ.audio.play("ui.pop");
      CQ.anim(holder, [{ scale: "0.3", opacity: 0 }, { scale: "1", opacity: 1 }], { duration: 520, easing: CQ.EASE.back, keep: false, essential: true }).then(() => holder.classList.add("on"));
      if (!still) CQ.fx.sparkle(front, AGAIN.x, AGAIN.y, 14, 220);
    };

    // his sheet ready to show (it is loaded with the game; this only waits for it on a slow device)
    if (strip.decode) await CQ.run.when(strip.decode().catch(() => {}));

    // The scene is only the jungle from the start (the balance, Grumble, the bars and the hanging
    // Zippy are gone: js/flow.js, resetScene). Handed the last practice board (the child tapped Next on it),
    // its dark lifts as a burst of sparkles comes where he will stand...
    const board = CQ.ui.overlay.querySelector(".activity.handover");
    CQ.audio.music("finale");
    CQ.audio.play("bar.merge");
    if (board) {
      CQ.soft.set("activity", false); // the jungle sharp again as the dark lifts
      CQ.anim(board, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: CQ.EASE.in, essential: true }).then(() => board.remove());
    }
    CQ.fx.sparkle(front, DANCE.x, DANCE.y + DANCE.body, 18, 240);
    await CQ.run.wait(350);
    // ...and there he is, dancing
    CQ.audio.play("fanfare");
    CQ.anim(glow, [{ opacity: 0 }, { opacity: 0.75 }], { duration: 900, easing: "ease-out", essential: true }).then(() => {
      if (!still && glow.isConnected)
        loop(glow, [
          { transform: "translate(-50%,-50%) scale(.94)", opacity: 0.6 },
          { transform: "translate(-50%,-50%) scale(1.06)", opacity: 0.9 },
        ], 2000, 0, { direction: "alternate" }); // breathing with the music, a bar each way
    });
    CQ.anim(shadow, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease-out", essential: true });
    CQ.anim(
      fig,
      still ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }],
      { duration: still ? 300 : 600, easing: CQ.EASE.back, essential: true }
    );
    dance();
    const danceStart = performance.now();
    // the title, as he lands
    await CQ.run.wait(600);
    titleIn();
    await CQ.run.wait(300);
    // he laughs, then the narrator (not in the question bar: only the title is written on this screen);
    // the voice goes on by itself, the button doesn't wait for it (Cannon Quest, after it, does: below)
    const said = (async () => {
      CQ.audio.play("zippy.win", { volume: 1.3 });
      await CQ.run.wait(Math.max(0, ((C().audio && C().audio.winLaugh) || 1.2) * 1000 - 300));
      // "Woohoo! All crowns collected, and Cluster is still asleep!" "Quest complete!"
      for (const id of ["fin1", "fin2"]) {
        const text = CQ.T(id);
        await CQ.run.when(CQ.audio.speak(CQ.speakable(text), { who: "narrator", line: text }));
      }
      // (no Grumble here: his snore after the line went with him, user 2026-11-25)
    })().catch(() => {}); // (cancelled: another screen was chosen)
    // the dance over (with Reduced motion he stands still meanwhile), he strikes his pose; then Play again
    await CQ.run.when(danceOver);
    const left = DANCE_FOR - (performance.now() - danceStart);
    if (still && left > 0) await CQ.run.wait(left);
    if (!still) CQ.anim(fig, [{ transform: "scale(1)" }, { transform: "scale(1.07)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 460, easing: "ease-out", keep: false, essential: true });
    await CQ.run.wait(500);
    // Cannon Quest comes next (asked 2026-12-23: "after this learning section end … add the canon quest game",
    // js/cannon.js), where Play again would have come: once the narrator has said her lines, Next comes in (asked
    // 2026-12-24: "Add next button … Quest complete screen"); tapped, its frame fades in over this screen, and its
    // question board takes it from there. Without it, Play again, as before.
    if (CQ.cannon && CQ.cannon.ready()) {
      await CQ.run.when(Promise.race([said, CQ.sleep(9000)]));
      await CQ.run.wait(300);
      await CQ.next.wait();
      if (await CQ.run.when(CQ.cannon.handOver())) return void (await CQ.run.when(new Promise(() => {}))); // (the screen stays, under the frame)
    }
    againIn();
    await CQ.run.when(new Promise(() => {})); // the screen stays: Play again, the menu or ↻ ends it
  };
})();
