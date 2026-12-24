/*
 * Zippy's Golden Swap: the story.
 * Checkpoints, save/continue, chapter jumps, and the script of every screen, in the order of the storyboard
 * "Zippy's Golden Swap" (Simple Equations): the intro, Levels 1–3 (the swap), Level 4 (the mystery crown,
 * x + 3 = 8: its words, is it an equation?, choose, check and swap), Levels 5–8 (the child forms each
 * equation: 2x + 3 = 15, x + 8 = 23 the direct way, 2x = 14 in two equal groups, 2x + 3 = 19 coin by coin),
 * then the screens without the balance (js/golden.js: S1–S3, practice, the recap, three word problems) and
 * the finale. The words are keys in locales/locales.json (js/content.js says which); the animations and the
 * logic are Zippy's Crown Quest's (its engine: js/engine.js, js/ui.js, js/world.js, js/activities.js).
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;
  const LV = () => C().levels;
  const R = CQ.run;
  const say = (id, o) => CQ.say(id, o);
  const sum = (a) => (a || []).reduce((x, y) => x + y, 0);

  const ORDER = ["intro", "L1", "L2", "L3", "L4a", "L4c", "L4g", "L5", "L6", "L7", "L8", "S1", "S2", "S3", "P", "R", "W1", "W2", "W3", "finale"];
  // the screens without the balance: one slate on the dark, handed on from screen to screen (js/golden.js)
  const BOARD_STEPS = ["S1", "S2", "S3", "P", "R", "W1", "W2", "W3"];
  // the crowns Zippy has when a screen begins (Level 1, 2, 3, 4, two in Level 5, 6, two in 7, two in 8)
  const CROWNS_AT = { intro: 0, L1: 0, L2: 1, L3: 2, L4a: 3, L4c: 3, L4g: 3, L5: 4, L6: 6, L7: 7, L8: 9 };
  const ALL_CROWNS = 11;
  const LEVEL_OF = { intro: 1, L1: 1, L2: 2, L3: 3, L4a: 4, L4c: 4, L4g: 4, L5: 5, L6: 6, L7: 7, L8: 8 };
  // the balance each screen shows (the screens without it: Level 8's, solved, behind the slate)
  const SCENE_OF = { intro: "L1", L1: "L1", L2: "L2", L3: "L3", L4a: "L4", L4c: "L4", L4g: "L4", L5: "L5", L6: "L6", L7: "L7", L8: "L8" };
  const sceneOf = (cp) => SCENE_OF[cp] || "L8";
  // Word Treasure: the words in the order they are taught, and how many a screen begins with
  const WORD_ORDER = ["variable", "constant", "expression", "equation", "lhs", "rhs", "solution", "transposition"];
  const WORDS_AT = { L4c: 6, L4g: 6, L5: 7, L6: 7, L7: 7, L8: 7, S1: 7, S2: 7, S3: 8, P: 8, R: 8, W1: 8, W2: 8, W3: 8, finale: 8 };
  // The gold bars wait off screen until a question asks for them (the intro, Level 1 until "Which bar…",
  // Level 4's talk, and Levels 5–8 until their equation is formed and solved).
  const BARS_HIDDEN = ["intro", "L1", "L4a", "L4c", "L4g", "L5", "L6", "L7", "L8", "finale"].concat(BOARD_STEPS);
  // where a level begins when a chapter is opened straight away (Grumble snores once there)
  const SNORE_AT = ["L1", "L2", "L3", "L4a", "L5", "L6", "L7", "L8"];

  CQ.gen = 0;

  CQ.flow = {
    started: false,
    current: null,
    jumping: false, // a Next-button jump is under way
    arriving: false, // Zippy is sneaking back into a new level (see arrive)
    tapped: false, // the step just ended with a tap on Next (CQ.next.wait): the next one begins at once
    // opts.noVeil: the title screen's own transition already covers the change
    async goto(cp, opts) {
      opts = opts || {};
      // Cannon Quest, the game after Golden Swap (the screens list, the menu's chapters, index.html#cannon): its
      // frame fades in over whatever is on now, and the story here stops (js/cannon.js). If it can't come, the finale
      if (cp === "cannon") {
        if (CQ.cannon && CQ.cannon.ready()) {
          CQ.run.restart();
          this.started = true;
          this.current = "cannon";
          CQ.nav.setCurrent("cannon");
          CQ.audio.stopSpeech();
          if (await CQ.cannon.handOver()) return;
        }
        cp = "finale";
      }
      if (!ORDER.includes(cp)) cp = "intro";
      CQ.run.restart();
      const veil = this.started && !opts.noVeil; // a chapter jump or a restart mid-game: dip softly to dark and back
      this.started = true;
      const start = ORDER.indexOf(cp);
      this.handOver = null;
      this.tapped = false;
      try {
        if (veil) await R.when(CQ.veil.cover());
        for (let i = start; i < ORDER.length; i++) {
          const id = ORDER[i];
          // a level won (he is wearing its crown) or a new balance: Zippy swings off and the light closes in
          // on the tree and sleeping Grumble; the next part is set up in the dimmed scene
          const change = i > start && (sceneOf(ORDER[i - 1]) !== sceneOf(id) || CQ.zippy.wearing);
          // the step before left its screen for this one to take over as it is (Level 4's formula screen,
          // the slate of the screens without the balance)
          const carry = i > start && !change && this.handOver === id;
          this.handOver = null;
          // (no pause after a tap on Next: the child has looked for as long as they liked)
          const tapped = this.tapped;
          this.tapped = false;
          if (i > start && !tapped && !(carry && id === "finale")) await R.hold(CQ.PACE.between);
          if (change) await outro();
          this.current = id;
          // no Next button until the screen is finished and waits for it (CQ.next.wait); most go on by
          // themselves (a test build, ?qa=1, keeps it all the time, to jump ahead)
          CQ.next.showNext(CQ.qa && id !== "finale");
          CQ.nav.show(true); // the screens list and replay, top left
          CQ.nav.setCurrent(id);
          CQ.store.set("progress", { cp: id });
          resetScene(id, { keepSpot: change, carry });
          if (i === start && SNORE_AT.includes(id)) CQ.grumble.snore(1); // a level begins: he snores once
          if (veil && i === start) CQ.veil.reveal();
          if (change) {
            // into a level, Zippy peeks out and swings back in; onto the slate, the light simply opens up
            if (BOARD_STEPS.includes(id)) CQ.spot.off();
            else await arrive();
          }
          await STEPS[id]();
        }
      } catch (e) {
        if (!(e instanceof CQ.CancelError)) console.error(e);
      }
    },
    // Start a chapter from its beginning (menu, chapter links, Play again). goto() on its own carries on
    // where the child left off (practice remembers which equation was next).
    chapter(cp, opts) {
      CQ.store.set("practiceAt", 0);
      return this.goto(cp, opts);
    },
    skipIntro() {
      CQ.audio.stopSpeech();
      this.goto("L1");
    },
    // The Next button when no line is on: the start of the next part of the quest. While Zippy is arriving
    // in a level, it starts that level at once instead (skipping only his entrance).
    next() {
      const i = ORDER.indexOf(this.current);
      if (i < 0 || i >= ORDER.length - 1 || this.jumping) return;
      this.jumping = true; // one jump per tap, even when tapped twice quickly
      setTimeout(() => (this.jumping = false), 1500);
      this.chapter(this.arriving ? this.current : ORDER[i + 1]);
    },
  };

  // ------------------------------------------------------------------ scene reset for a checkpoint
  // opts.carry: the screen the step before left is taken over as it is (Level 4's formula screen, into the
  // equation sort and back; the slate, from one screen without the balance to the next, and into the
  // finale, which lifts it).
  function resetScene(cp, opts) {
    opts = opts || {};
    const carry = !!opts.carry;
    const finale = cp === "finale";
    const board = BOARD_STEPS.includes(cp);
    CQ.gen++;
    CQ.stopTweens();
    CQ.audio.stopSpeech();
    CQ.ui.reset({ keepSpot: opts.keepSpot, keepSoft: carry ? (finale || board ? "activity" : "notebook") : null });
    if (!carry) CQ.notebook.hideNow();
    document.querySelectorAll(carry ? ".activity:not(.handover)" : ".activity").forEach((e) => e.remove());
    CQ.world.drag.querySelectorAll(".wlabel, .ledge, .ledge-bar, .flyer").forEach((e) => e.remove());
    if (!carry) CQ.camera.set(960, 540, 1);
    // The finale is only the jungle and Zippy dancing; a slate handed on keeps the scene faded behind it.
    const hide = finale || (carry && board);
    [CQ.world.balanceLayer, CQ.world.grumbleLayer, CQ.world.barLayer, CQ.world.zippyLayer].forEach((l) => (l.style.opacity = hide ? "0" : ""));
    CQ.world.dark.style.opacity = 0;
    CQ.screen.shade("dark", false);
    CQ.Give.disable();
    CQ.Give.busy = false;
    CQ.Give.heldBar = null;
    CQ.Give.onPick = null;
    CQ.dropRing.hide();
    CQ.peek.hide();
    CQ.zippy.reset();
    if (carry || board) CQ.zippy.setVisible(false); // (unseen under the formula screen's dark, or the slate)
    CQ.grumble.hush();
    CQ.grumble.squash.style.transform = "";
    CQ.grumble.sleep();
    CQ.hud.setCrowns(CROWNS_AT[cp] != null ? CROWNS_AT[cp] : ALL_CROWNS);
    CQ.hud.setLevel(LEVEL_OF[cp] || 9);
    CQ.gems.set(WORD_ORDER.slice(0, WORDS_AT[cp] || 0));
    CQ.audio.music(cp === "intro" ? "title" : "game");
    CQ.audio.ambience(true);
    const lv = LV()[sceneOf(cp)];
    if (!carry) CQ.balance.setup(lv); // (handed over, it is already set up)
    // a new level's crown, coins and gold bars are simply there when it begins (set up behind the fade)
    CQ.bars.setup(lv.bars);
    CQ.bars.setVisible(!BARS_HIDDEN.includes(cp));
    if (cp === "L4c" || cp === "L4g") CQ.balance.setSign("x + 3 = 8");
    if (!carry && (board || finale)) {
      // Level 8 solved: an 8 bar where each crown was
      const L = LV().L8;
      CQ.balance.setPan("left", CQ.panSpecs(L.pans.left, L.crown));
      CQ.balance.setPan("right", CQ.panSpecs(L.pans.right));
      CQ.balance.evaluate({ instant: true });
      CQ.balance.setSign(`(${L.crowns} × ${L.crown}) + ${L.pans.left.coins} = ${L.pans.right.coins}`);
    }
  }

  // ------------------------------------------------------------------ small helpers
  // When the voice of the line (text) gets to str, as it begins its last word; at once if the line doesn't
  // have str, at the latest after 15 s, or as soon as the line has been skipped.
  function untilSaid(text, str) {
    return CQ.caption.when(text, str);
  }
  // fn when the voice gets there, unless the quest has moved on to another part meanwhile
  function onSaid(text, str, fn) {
    const gen = CQ.gen;
    untilSaid(text, str).then(() => gen === CQ.gen && fn());
  }
  // On-pan sizes in stage pixels (smaller crowns and bars on a two-crown balance; a heavier crown is bigger).
  const barPx = () => CQ.L.PAN_BAR_PX * CQ.balance.itemK;
  const crownPx = () => CQ.balance.crownW() * CQ.BAL.S;
  const panNumPx = (item) => parseFloat(getComputedStyle(item.el.querySelector(".num")).fontSize) * CQ.BAL.S; // a pan bar's number
  function worldLabel(html, x, y, cls) {
    const e = CQ.el("div", "wlabel " + (cls || ""), CQ.world.drag, html);
    CQ.pos(e, x, y);
    CQ.anim(e, [{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1 }], {
      duration: 420,
      easing: CQ.EASE.back,
    });
    CQ.audio.play("ui.pop");
    return e;
  }
  // a label that stays just above a thing on a pan, wherever the beam takes it
  function pinLabel(e, it, dy) {
    const off = CQ.ticker.add(() => {
      if (!e.isConnected) return off();
      const c = CQ.balance.itemCenter(it);
      CQ.pos(e, c.x, c.y + dy);
    });
    return e;
  }
  function removeLabel(e) {
    if (!e) return;
    CQ.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).then(() => e.remove());
  }
  // an x over each crown on the left pan, pinned to it
  function crownXs() {
    const b = CQ.balance;
    return b.items.left
      .filter((it) => it.type === "crown" && !it.ghost)
      .map((c) => {
        const p = b.itemCenter(c);
        const dy = -(c.h * CQ.BAL.S) / 2 - 34; // (just above the crown's top)
        return pinLabel(worldLabel('<i class="v">x</i>', p.x, p.y + dy, "xlabel small"), c, dy);
      });
  }
  // A level is won: Zippy swings off on his vine, wearing the crown he won, and the light closes in on the
  // tree and sleeping Grumble.
  async function outro() {
    const z = CQ.zippy;
    CQ.caption.hide();
    CQ.bubble.hide();
    CQ.hand.stop();
    CQ.idle.disarm();
    z.pose("swing");
    CQ.audio.play("zippy.whee");
    setTimeout(() => CQ.audio.play("slide.up"), 300);
    await dodging(R.when(z.swingAway()));
    await R.when(spotTree());
  }
  function spotTree() {
    return CQ.spot.on({ x: 300, y: 640 }, 360, [CQ.world.decor, CQ.world.grumbleLayer]);
  }
  // The next level is ready in the dimmed scene: Zippy's head peeks out from behind the tree (is Grumble
  // still asleep?), then the light opens up as he swings back in.
  async function arrive() {
    const z = CQ.zippy;
    CQ.flow.arriving = true;
    try {
      z.offstage();
      await R.wait(500);
      await sneakBack({ lift: true });
      z.pose("idle");
    } finally {
      CQ.flow.arriving = false;
    }
  }
  // Zippy's smiling head leans out from behind the tree trunk, blinks at Grumble twice, ducks back, and he
  // swings in. opts.comic: words to pop up beside his head; opts.pose and opts.sound: how he swings in;
  // opts.lift: the spotlight opens up then.
  async function sneakBack(opts) {
    opts = opts || {};
    const z = CQ.zippy;
    CQ.grumble.snore(1); // is he still asleep? A snore says yes
    await R.when(CQ.peek.out(700));
    CQ.audio.play("zippy.hmm");
    if (opts.comic) {
      const pc = CQ.peek.center();
      CQ.comic(opts.comic, { x: pc.x + 150, y: pc.y - 95 }, { color: "yellow", size: 56, dur: 1500 });
    }
    await R.wait(900);
    await R.when(CQ.peek.blink(2));
    await R.wait(opts.comic ? 700 : 500);
    await R.when(CQ.peek.back(380));
    if (opts.lift) CQ.spot.off();
    await R.wait(380);
    z.pose(opts.pose || "swing");
    CQ.audio.play(opts.sound || "zippy.whee");
    if (opts.giggle) setTimeout(() => CQ.audio.play("zippy.giggle"), 700);
    await dodging(R.when(z.swingBack()));
  }
  // while Zippy swings past the top left corner, its buttons fade back (CQ.nav.dodge)
  async function dodging(p) {
    CQ.nav.dodge(true);
    try {
      return await p;
    } finally {
      CQ.nav.dodge(false);
    }
  }
  function glowCrown(on) {
    CQ.balance.glowItems("left", (it) => it.type === "crown", on);
  }
  // The number n in a row of the working (CQ.eqBoard) lit in gold: the number alone, never the sign before
  // it. side "left": the 8 of x + 8; "right": the 8 of 8 + 15, its first. Returns the lit span.
  function lightTerm(row, side, n, eb) {
    const host = row && row.querySelector(side === "left" ? ".eb-l" : ".eb-r");
    const chars = host ? [...host.querySelectorAll(".wch")] : [];
    const digits = String(n).split("");
    for (let i = 0; i + digits.length <= chars.length; i++) {
      if (!digits.every((d, j) => chars[i + j].textContent === d)) continue;
      const before = chars[i - 1];
      const after = chars[i + digits.length];
      if (before && /\d/.test(before.textContent)) continue; // (part of a bigger number)
      if (after && /\d/.test(after.textContent)) continue;
      const first = chars[i];
      const last = chars[i + digits.length - 1];
      if (first.parentNode !== last.parentNode) continue;
      return eb.light(first, last, "x-lit");
    }
    return null;
  }
  // "Look here!" (CQ.focus): what a line is about glows softly, and the rest of the scene fades back a little
  // and blurs. look(null) ends it.
  function look(what, opts) {
    if (!what) return CQ.focus.off();
    CQ.focus.on(what, opts);
  }
  // what to look at (functions: the pans' contents change while they are looked at)
  const panEls = (side) => () => [CQ.balance.sides[side].g.querySelector(".bal-plate")].concat(CQ.balance.items[side].filter((it) => !it.ghost).map((it) => it.el));
  const bothPans = () => panEls("left")().concat(panEls("right")());
  const crownEls = () => CQ.balance.items.left.filter((it) => it.type === "crown" && !it.ghost).map((it) => it.el);
  const leftBarEls = () => CQ.balance.items.left.filter((it) => it.type === "bar" && !it.ghost).map((it) => it.el);
  const itemEls = (side) => () => CQ.balance.items[side].filter((it) => !it.ghost).map((it) => it.el);
  const barEls = () => CQ.bars.list.reduce((a, bar) => a.concat(bar.slot, bar.ped), []);
  // A side of the balance lit in its colour (the left teal, like LHS; the right orange, like RHS), the other
  // pan stepping back meanwhile; "both": the two lit, in full; null: neither.
  function sideLight(side) {
    const b = CQ.balance;
    ["left", "right"].forEach((sd) => b.items[sd].forEach((it) => it.el.classList.toggle(sd === "left" ? "glow-lhs" : "glow-rhs", side === sd || side === "both")));
    b.onlySide(side === "left" || side === "right" ? side : null);
  }
  // The treasure room's alarm: it rings whenever the balance tips.
  function ringAlarm(volume) {
    CQ.audio.play("alarm", { volume: volume || 1 });
    CQ.comic(C().grumble.alarm, { x: CQ.L.BX, y: CQ.L.PIVOT_Y - 130 }, { color: "yellow", size: 64, dur: 1300 });
  }
  // Hint: the hand drags a bar to Zippy. Returns the gesture.
  function demoGive(v) {
    const bar = CQ.bars.get(v);
    // too late: a bar was given meanwhile, or the swap has begun
    if (!bar || bar.state !== "idle" || (CQ.zippy.held && CQ.zippy.held.type === "bar") || CQ.Give.busy || !CQ.Give.allowed) return null;
    const from = CQ.camera.toScreen(CQ.bars.center(v));
    const to = CQ.camera.toScreen(CQ.zippy.holdPoint("zippy_swap", 1)); // into his open hands
    return CQ.hand.drag(from, to, 2, { carry: () => CQ.bars.carried(v), carryScale: CQ.zippy.barBox(1).w / CQ.L.BAR_W });
  }
  // As the child picks up a bar, the coins a hint counted go back to plain gold, and a line about the bar
  // before goes.
  let feedback = null; // the text of the last "that bar was wrong" line, while it may still be up
  function onPick() {
    CQ.balance.clearCounts();
    if (feedback && CQ.caption.text === feedback) CQ.caption.hide();
    feedback = null;
  }
  function sayFeedback(id, o) {
    feedback = CQ.T(id, o && o.vars);
    return say(id, o);
  }
  // The gold bars bright, the rest of the scene calm behind them a moment, as the child's turn begins.
  function askBars() {
    look(barEls, { quiet: true });
    CQ.focus.offAfter(2400);
  }
  // The gold bars rise into view as the line names them (on cue: its words), looked at a moment.
  function barsIn(text, cue) {
    onSaid(text, cue, () => {
      CQ.bars.setVisible(true, 600);
      look(barEls, { quiet: true });
      CQ.focus.offAfter(2400);
    });
  }
  // The child gives one of `values` to Zippy. Resolves with the value once he has caught it. A child who
  // does nothing for a while gets the hand showing how (opts.show first, if it is still on its stand).
  function giveBar(values, opts) {
    opts = opts || {};
    CQ.balance.counting = true; // coins can be tapped to count them while the child decides
    if (opts.glow) values.forEach((v) => CQ.bars.glow(v, true));
    CQ.idle.arm(() => {
      const v = [opts.show].concat(values).find((x) => x != null && CQ.bars.get(x) && CQ.bars.get(x).state === "idle");
      if (v != null) demoGive(v);
    }, 8000);
    CQ.Give.onPick = onPick;
    return R.when(
      new Promise((res) =>
        CQ.Give.enable(values, (v) => {
          CQ.Give.disable();
          CQ.bars.clearGlow();
          CQ.idle.disarm();
          res(v);
        })
      )
    );
  }
  // the bars still to be tried (not used, not tried)
  const freeBars = (L) => L.bars.filter((x, i, a) => a.indexOf(x) === i && CQ.bars.list.some((bar) => bar.value === x && bar.state === "idle"));
  // The child gives a bar to Zippy and he swaps it for the crown by himself: a moment with it in his hands
  // after the catch, so the child sees which bar he got.
  async function giveThenSwap(values, show) {
    const v = await giveBar(values, { show });
    CQ.focus.off();
    await R.wait(350);
    return v;
  }
  async function tossTried(v) {
    const z = CQ.zippy;
    const bar = CQ.Give.heldBar || CQ.bars.get(v);
    if (z.held && z.held.type === "bar") {
      z.pose("giveBack"); // "not this one": he holds it out to give it back
      await R.wait(450);
    }
    const from = z.barBox(); // from his hands, before he lets go
    z.setHeld(null);
    z.pose("idle");
    if (bar) await R.when(CQ.Give.tossBack(bar, { tried: true, from, scaleFrom: from.w / CQ.L.BAR_W }));
  }

  // ------------------------------------------------------------------ the swap
  // the view during the swap: a little closer, on Zippy and the balance
  const SWAP_VIEW = { x: 990, y: 530, z: 1.18 };
  // Zippy swings over with the bar held out and stops with it just above the crown. He lets go (the bar
  // drops into the crown's place) as the crown jumps up into his hands: he lifts it up, or, when the balance
  // is about to tip, clutches it in fright.
  async function swapOnPan(v) {
    const z = CQ.zippy;
    const b = CQ.balance;
    CQ.hand.stop();
    CQ.idle.disarm();
    CQ.caption.hide();
    z.front(true); // he and the crown stay in front of the balance all the way
    const crown = b.find("left", (it) => it.type === "crown" && !it.ghost);
    const target = b.itemCenter(crown);
    CQ.camera.to(SWAP_VIEW.x, SWAP_VIEW.y, SWAP_VIEW.z, 750);
    z.pose("reachBar"); // leaning down with the bar held out below him
    CQ.audio.play("zippy.whee", { volume: 0.6 });
    await R.when(z.swingTo({ x: target.x, y: target.y - (crown.h * CQ.BAL.S) / 2 - 27 }, 600, z.barOffset(7)));
    z.pose("putDown");
    await R.wait(120);
    const barFrom = z.barBox(7);
    const handNum = parseFloat(z.heldEl.style.fontSize) || 0; // the number printed on the bar in his hands
    z.setHeld(null);
    z.pose("exchange");
    crown.el.style.visibility = "hidden";
    const crownPxWas = crownPx();
    const panLook = getComputedStyle(crown.el).filter;
    const barItem = b.replaceItem(crown, { type: "bar", value: v, slot: "main" }); // the bar lands standing on the plate
    const barTo = b.itemCenter(barItem);
    const level = b.mass("left") === b.mass("right");
    const hands = z.crownInHands(!level);
    CQ.audio.play("ui.swoosh");
    await R.when(
      Promise.all([
        CQ.fly(CQ.world.drag, CQ.barFlyer(v, barPx()), barFrom, barTo, {
          duration: 300,
          arc: 0,
          scaleFrom: barFrom.w / barPx(),
          filterTo: getComputedStyle(barItem.el).filter,
          numFrom: handNum ? handNum / (barFrom.w / barPx()) : 0,
          numTo: panNumPx(barItem),
        }),
        CQ.fly(CQ.world.drag, CQ.crownFlyer(crownPxWas), target, hands, {
          duration: 340,
          arc: -40,
          scaleTo: hands.w / crownPxWas,
          spin: hands.tilt,
          filterFrom: panLook,
        }),
      ])
    );
    CQ.audio.play("bar.place");
    barItem.el.style.visibility = "";
    if (level) {
      z.setHeld({ type: "crown" });
      z.pose("lift");
    } else {
      z.pose("crownUhOh");
      CQ.audio.play("zippy.eek");
    }
    const d = b.evaluate();
    CQ.track("answer", { level: CQ.flow.current, swap: v, correct: d === 0 });
    await R.wait(d === 0 ? 450 : 250);
    CQ.camera.to(960, 540, 1, d === 0 ? 900 : 650);
    await R.when(z.home(d === 0 ? 620 : 460));
    z.front(false);
    if (d === 0) z.pose("ooh");
    return { d, barItem };
  }
  // The crown Zippy holds is collected. opts.wear (a level won): he puts it on his own head and wears it while
  // he celebrates and swings away. Otherwise (the first of two crowns) he shows it off and it flies up out of
  // the picture.
  async function collectCrown(opts) {
    opts = opts || {};
    const z = CQ.zippy;
    const b = CQ.balance;
    b.wobble();
    CQ.audio.play("balance.level");
    b.flashEmblem();
    z.pose("ooh");
    await R.wait(380);
    if (opts.wear) {
      z.setHeld(null);
      z.pose("crownLift");
      CQ.audio.play("ui.swoosh");
      await R.wait(480);
      z.pose("crownOn");
      await R.wait(320);
      z.wear(true);
      z.pose("wow");
      const hp = z.headPoint();
      CQ.fx.sparkle(CQ.world.fx, hp.x, hp.y, 16, 100);
      CQ.audio.play("crown.sparkle");
      CQ.audio.play("correct");
      CQ.hud.crowns++;
      await R.wait(700);
      z.pose("idle"); // his own rest pose, the crown on his head (not hands on hips: review, 2026-12-22)
      await R.wait(450);
      return;
    }
    z.pose("look");
    const hp = z.crownInHands();
    CQ.fx.sparkle(CQ.world.fx, hp.x, hp.y, 12, 80);
    CQ.audio.play("correct");
    CQ.hud.crowns++;
    await R.wait(420);
    z.setHeld(null);
    z.pose("yes"); // thumbs up as it flies away
    await R.when(CQ.hud.flyCrown(hp, hp.w));
  }
  // The narrator's line once Zippy has a crown: his first, "Woohoo! Swappy got his first crown!", only once;
  // every crown after it, "Woohoo! Swappy got another crown!". If he is wearing it, it sparkles on "crown".
  async function crownLine() {
    const id = CQ.hud.crowns > 1 ? "crownAnother" : "crownFirst";
    const z = CQ.zippy;
    if (z.wearing) {
      onSaid(CQ.T(id), "crown", () => {
        const hp = z.headPoint();
        CQ.fx.sparkle(CQ.world.fx, hp.x, hp.y, 10, 70);
      });
    }
    await say(id);
  }
  // Equal masses: celebration. He puts the crown on and laughs (a first-try win: more stars, coins and
  // confetti).
  async function celebrate(o) {
    o = o || {};
    const z = CQ.zippy;
    await collectCrown({ wear: true });
    if (o.firstTry) {
      const hp = z.headPoint();
      CQ.audio.play("fanfare", { volume: 0.8 });
      CQ.fx.stars(CQ.world.fx, hp.x, hp.y + 40, 10);
      CQ.fx.coins(CQ.world.fx, CQ.L.BX, CQ.L.PIVOT_Y + 120, 14);
      CQ.fx.confetti(CQ.world.fx, 960, 380, 50);
    }
    const laugh = ((C().audio && C().audio.winLaugh) || 1.2) * 1000;
    z.pose("laugh");
    CQ.audio.play("zippy.win", { volume: 1.3 });
    CQ.fx.confetti(CQ.world.fx, 700, 420, o.firstTry ? 70 : 44);
    CQ.audio.play("confetti");
    await R.wait(laugh);
    z.pose("idle");
    CQ.track("level_complete", { level: CQ.hud.crowns });
  }
  // Unequal masses: the alarm rings and Grumble wakes up. With a fright, Zippy lets go: the crown jumps back
  // onto the pan and the wrong bar goes back to its own stand (marked Tried); Zippy swings off. Grumble goes
  // back to sleep, Zippy peeks out from behind the tree, "Hmm?", and swings back in.
  async function wakeAndUndo(v, barItem) {
    const z = CQ.zippy;
    const b = CQ.balance;
    const gen = CQ.gen;
    ringAlarm();
    z.pose("crownNervous");
    await R.wait(600);
    await R.when(
      CQ.grumble.wakeUp({
        onStand: () => z.pose("crownHide"),
        onRoar: () => z.pose("crownEek"),
        afterRoar: async () => {
          if (gen !== CQ.gen) return;
          z.pose("crownSorry");
          await R.wait(420);
          if (gen !== CQ.gen) return;
          const barAt = b.itemCenter(barItem);
          const barLook = getComputedStyle(barItem.el).filter;
          const barNum = panNumPx(barItem);
          const hand = z.holdPoint();
          const crownFrom = z.heldCrownW() / crownPx();
          const bar = CQ.Give.heldBar || CQ.bars.get(v);
          z.pose("shock");
          z.setHeld(null);
          const crownItem = b.replaceItem(barItem, { type: "crown" }, true);
          const crownLook = getComputedStyle(crownItem.el).filter;
          CQ.audio.play("zippy.eek");
          const landing = CQ.fly(CQ.world.drag, CQ.crownFlyer(crownPx()), hand, b.itemCenter(crownItem), {
            duration: 780,
            arc: -100,
            soft: true,
            scaleFrom: crownFrom,
            filterFrom: crownLook,
            filterTo: crownLook,
          });
          await R.wait(540);
          if (gen !== CQ.gen) return;
          barItem.el.remove();
          const s0 = barPx() / CQ.L.BAR_W;
          const home = bar ? CQ.Give.tossBack(bar, { tried: true, from: barAt, scaleFrom: s0, filterFrom: barLook, numFrom: barNum / s0 }) : null;
          await landing;
          if (gen !== CQ.gen) return;
          crownItem.el.style.visibility = "";
          b.evaluate();
          await home;
          if (gen !== CQ.gen) return;
          z.pose("hide");
          CQ.audio.play("slide.up");
          await dodging(z.swingAway());
        },
      })
    );
    await R.wait(900);
    await sneakBack({ comic: C().grumble.hmm, pose: "cheeky", sound: "slide.down", giggle: true });
    z.pose("idle");
  }

  // ------------------------------------------------------------------ INTRO
  async function runIntro() {
    const z = CQ.zippy;
    const g = CQ.grumble;
    const b = CQ.balance;
    CQ.ui.skip.classList.remove("hidden");
    z.setVisible(false);
    CQ.world.dark.style.opacity = 0.92;
    CQ.screen.shade("dark", 2);
    CQ.camera.set(600, 400, 1.3); // the corner Zippy drops into
    g.snore(1, 1.2); // Grumble's snoring is heard in the dark, then the jungle fades in
    await R.wait(1300);
    CQ.world.darkness(0, 1400);
    await R.wait(800);
    // Meet Swappy! He's spotted a golden crown!
    const drop = z.dropIn();
    await R.wait(650);
    CQ.spot.on(() => z.center(), 270, CQ.world.zippyLayer);
    await R.when(drop);
    const zp = CQ.camera.toScreen(z.center());
    const zb = CQ.nameBurst(C().names.zippy, C().names.zippyTag, zp.x + 640, zp.y - 110, "orange");
    z.pose("celebrate");
    CQ.audio.play("zippy.giggle");
    const meet = say("intro1", { advance: "auto", pause: 700 });
    await R.wait(1500);
    CQ.hideBurst(zb);
    CQ.spot.off();
    z.pose("idle");
    await R.when(CQ.camera.to(960, 540, 1, 1100));
    const crown = b.find("left", (it) => it.type === "crown");
    const cc = b.itemCenter(crown);
    await R.when(untilSaid(CQ.T("intro1"), "golden crown")); // (it glints as the voice says it)
    crown.el.classList.add("glint");
    crown.el.addEventListener("animationend", () => crown.el.classList.remove("glint"), { once: true });
    CQ.fx.sparkle(CQ.world.fx, cc.x, cc.y, 14, 80);
    CQ.audio.play("crown.sparkle");
    await meet;
    // But Cluster guards the treasure. Luckily, he's asleep! (his name as the voice says it)
    CQ.caption.hide();
    await R.when(CQ.camera.to(300, 760, 1.65, 1300));
    g.hush();
    g.snore(1, 2.2, true);
    CQ.spot.on(() => g.center(), 430, CQ.world.grumbleLayer);
    const named = R.when(untilSaid(CQ.T("intro2"), "Cluster")).then(() => CQ.nameBurst(C().names.grumble, C().names.grumbleTag, 1250, 400, "purple"));
    await say("intro2", { advance: "auto" });
    await say("intro3", { advance: "auto", pause: 700 });
    await CQ.hideBurst(await named);
    CQ.spot.off();
    await R.when(CQ.camera.to(960, 540, 1, 1300));
    // If the balance tips, the alarm will wake him! A cloud over sleeping Grumble shows it: the balance tips
    // on "tips", the alarm rings on "alarm", Grumble roars on "wake him".
    CQ.audio.play("zippy.gulp");
    const gh = g.headTop();
    const th = CQ.thought({ x: gh.x + 380, y: gh.y - 212 }, miniTipScene(), { w: 760, h: 500, cls: "over-grumble" });
    th.querySelector(".mini-scene").prepend(CQ.miniBalance({ width: 240, left: "bar", right: "coins3" }));
    const miniG = new CQ.Sprite(th.querySelector(".ms-grumble"), "", 0.21); // (147 px tall, as Grumble was at 0.34)
    miniG.show("grumble_roar", 7);
    CQ.focus.dimAll();
    const i4 = CQ.T("intro4");
    onSaid(i4, "balance tips", () => th.isConnected && th.classList.add("tip"));
    onSaid(i4, "the alarm", () => th.isConnected && CQ.audio.play("alarm", { volume: 0.45 }));
    onSaid(i4, "wake him", () => th.isConnected && CQ.audio.play("grumble.roar", { volume: 0.35 }));
    await say("intro4", { advance: "auto", pause: 1000 });
    look(null);
    await CQ.hideThought(th);
    // Let's swap the crown without tipping the balance! (the swap arrow comes on "swap")
    const i5 = CQ.T("intro5");
    const said5 = say("intro5", { advance: "auto", pause: 700 });
    await R.when(untilSaid(i5, "swap"));
    const zh = z.holdPoint();
    const arrow = swapArrow(cc, { x: zh.x + 60, y: zh.y + 10 });
    await said5;
    arrow.remove();
    // Each coin weighs 1 unit. (a coin pops up as it is named; "1 unit" beside it)
    const coin = b.items.right[b.items.right.length - 1];
    const ccoin = b.itemCenter(coin);
    const i6 = CQ.T("intro6");
    const said6 = say("intro6", { advance: "auto", pause: 700 });
    await R.when(untilSaid(i6, "Each coin"));
    coin.el.classList.add("demo-pop");
    CQ.audio.play("coin.clink", { index: 3 });
    look([coin.el]);
    await R.when(untilSaid(i6, "weighs 1"));
    const unit = worldLabel(C().ui.unit, ccoin.x + 140, ccoin.y - 90, "unit-tag");
    look([coin.el, unit]);
    await said6;
    look(null);
    coin.el.classList.remove("demo-pop");
    removeLabel(unit);
    CQ.ui.skip.classList.add("hidden");
  }
  function miniTipScene() {
    // the mini balance is added after; when it tips, the alarm word shows and an arrow points at Grumble
    const arrow = `<svg class="ms-arrow" viewBox="0 0 100 54" aria-hidden="true"><path d="M6 27 H66" stroke="#6b3e00" stroke-width="22" stroke-linecap="round"/><path d="M6 27 H66" stroke="#ffd84d" stroke-width="12" stroke-linecap="round"/><path d="M60 7 L95 27 L60 47 Z" fill="#ffd84d" stroke="#6b3e00" stroke-width="5" stroke-linejoin="round"/></svg>`;
    return `<div class="mini-scene"><div class="ms-alarm">${C().grumble.alarm}</div>${arrow}<div class="ms-grumble"></div></div>`;
  }
  // Curved double arrow between two world points (drawn in the world drag layer).
  function swapArrow(a, b) {
    const e = CQ.el("div", "wlabel swap-arrow", CQ.world.drag);
    CQ.pos(e, 0, 0);
    e.style.transform = "none";
    const mx = (a.x + b.x) / 2 - 120;
    const my = (a.y + b.y) / 2 + 40;
    e.innerHTML = `<svg width="1920" height="1080" viewBox="0 0 1920 1080"><defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#FFD84D" stroke="#6B3E00" stroke-width="1"/></marker></defs><path class="sa-path" d="M${a.x} ${a.y + 70} Q${mx} ${my} ${b.x - 40} ${b.y}" fill="none" stroke="#FFD84D" stroke-width="12" stroke-linecap="round" marker-start="url(#ah)" marker-end="url(#ah)"/></svg>`;
    CQ.audio.play("ui.swoosh");
    return e;
  }

  // ------------------------------------------------------------------ LEVELS 1–3: the swap
  // "Which bar should Swappy choose?" "Drag a gold bar to Swappy." A wrong bar tips the balance and wakes
  // Cluster; then, after every wrong bar, only "Oops! The balance tipped. Try another bar." (review,
  // 2026-12-22: "In case of incorrect, just say: Oops! The balance tipped. Try another bar."). The bar
  // tried is marked Tried on its stand.
  async function runSwapLevel(key) {
    const L = LV()[key];
    const b = CQ.balance;
    b.counting = true;
    if (key === "L1") barsIn(CQ.T("l1Which"), "Which bar"); // (Level 1's bars rise on "Which bar")
    if (key === "L3") CQ.grumble.snore(1); // One more crown! Grumble's still asleep!
    for (let i = 0; i < L.intro.length; i++) await say(L.intro[i], { advance: i < L.intro.length - 1 ? "auto" : "none" });
    if (key !== "L1") askBars();
    // Level 1: the hand shows how with the right bar, the crown's mass
    const show = key === "L1" ? L.crown : null;
    if (key === "L1") {
      setTimeout(() => {
        const showing = demoGive(show);
        if (!showing) return;
        CQ.idle.reset();
        showing.then(() => CQ.idle.reset(), () => {});
      }, 2700);
    }
    let attempts = 0;
    for (;;) {
      const v = await giveThenSwap(freeBars(L), show);
      b.counting = false;
      b.clearCounts();
      const { d, barItem } = await swapOnPan(v);
      if (d === 0) {
        CQ.Give.useHeld();
        await celebrate({ firstTry: attempts === 0 });
        await crownLine();
        return;
      }
      await wakeAndUndo(v, barItem); // the alarm wakes Grumble; the bar is back on its stand, marked Tried
      attempts++;
      CQ.track("hint_shown", { level: L.n, tier: attempts >= 2 ? 2 : 1 });
      sayFeedback("tryAnother", { advance: "none" });
      b.counting = true;
    }
  }

  // ------------------------------------------------------------------ LEVEL 4: the mystery crown, x + 3 = 8
  // The view while Level 4's scene is talked through: the balance in the middle, a little bigger.
  const LEARN_VIEW = { x: CQ.L.BX, y: CQ.L.PIVOT_Y - (CQ.L.PIVOT_Y - 597) * CQ.BAL.GROW, z: 1.2 / CQ.BAL.GROW };
  // Everything comes as the voice names it: the crown and its three units, the 8 coins, the ? over the
  // crown, x under it, + 3 beside x, 8 under the right pan; then x + 3 = 8 flies together under the balance,
  // the = with the level beam, and glides on to the formula screen, which takes it over (CQ.NB_WORDS: the
  // words variable, constant, expression, equation, LHS, RHS, and the sides interchanged).
  async function runL4a() {
    const z = CQ.zippy;
    const b = CQ.balance;
    z.pose("curious");
    CQ.camera.to(LEARN_VIEW.x, LEARN_VIEW.y, LEARN_VIEW.z, 1100);
    const crown = b.find("left", (it) => it.type === "crown");
    const coinEls = () => b.items.left.filter((it) => it.type === "coin").map((it) => it.el);
    // "Wait! This crown has three extra units beside it."
    const t1 = CQ.T("l4a1");
    const said1 = say("l4a1");
    await R.when(untilSaid(t1, "This crown"));
    glowCrown(true);
    look([crown.el]);
    await R.when(untilSaid(t1, "three extra"));
    b.glowItems("left", (it) => it.type === "coin", true);
    look(() => [crown.el].concat(coinEls()));
    await said1;
    b.clearGlow();
    // "Together they balance 8 coins.": the left pan, the right pan on "balance 8", then both
    const t2 = CQ.T("l4a2");
    b.glowItems("left");
    look(panEls("left"));
    const said2 = say("l4a2", { hold: 2200 });
    await R.when(untilSaid(t2, "balance 8"));
    b.clearGlow();
    b.glowItems("right");
    look(panEls("right"));
    await R.when(untilSaid(t2, "coins."));
    await R.wait(700);
    b.glowItems("left");
    look(bothPans);
    await said2;
    b.clearGlow();
    z.pose("idle");
    const cc = b.itemCenter(crown);
    // "But Swappy needs to replace only the crown."
    const t3 = CQ.T("l4a3");
    const said3 = say("l4a3");
    await R.when(untilSaid(t3, "the crown"));
    glowCrown(true);
    look([crown.el]);
    await said3;
    // "How much does the crown weigh?": a small ? just above the crown
    const t4 = CQ.T("l4a4");
    const said4 = say("l4a4");
    await R.when(untilSaid(t4, "crown weigh"));
    const q = worldLabel("?", cc.x - 33, cc.y - 75, "qmark");
    look([crown.el, q]);
    await said4;
    removeLabel(q);
    // "Let's call the crown's mass x.": x under the left pan (its + 3 waits, unseen, in its place)
    const under = b.ends.left.y + CQ.BAL.PAN_BOTTOM * CQ.BAL.S + 50;
    const t5 = CQ.T("l4a5");
    const said5 = say("l4a5");
    await R.when(untilSaid(t5, "mass x"));
    const lx = worldLabel(`<span class="xl-x">${CQ.rich("x")}</span> <span class="xl-rest"><span class="xl-s">+</span> <span class="xl-s">${CQ.rich("3")}</span></span>`, b.ends.left.x, under, "xlabel wide");
    const lxX = lx.querySelector(".xl-x");
    const lxRest = lx.querySelector(".xl-rest");
    CQ.hideNow(lxRest);
    look([crown.el, lx]);
    await said5;
    glowCrown(false);
    // "Together the crown and coins weigh x + 3 units.": x swells with the crown, + 3 comes with the coins,
    // then each sign swells on its own word
    const t6 = CQ.T("l4a6");
    const said6 = say("l4a6");
    await R.when(untilSaid(t6, "the crown"));
    look([crown.el, lx]);
    CQ.anim(lxX, [{ transform: "scale(1)" }, { transform: "scale(1.25)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 650, easing: "ease-out", keep: false });
    await R.when(untilSaid(t6, "and coins"));
    look(() => coinEls().concat(lx));
    lxRest.style.opacity = "";
    CQ.anim(lxRest, [{ opacity: 0, transform: "translateX(-14px)" }, { opacity: 1, transform: "translateX(0)" }], { duration: 450, easing: CQ.EASE.out, keep: false });
    CQ.audio.play("ui.pop");
    await R.when(untilSaid(t6, "coins weigh"));
    look(() => panEls("left")().concat(lx));
    const swell = (el) => CQ.anim(el, [{ scale: "1" }, { scale: "1.22", offset: 0.4 }, { scale: "1" }], { duration: 560, easing: "ease-out", keep: false });
    const [lxPlus, lxThree] = lx.querySelectorAll(".xl-s");
    await R.when(untilSaid(t6, "weigh x"));
    swell(lxX);
    await R.when(untilSaid(t6, "x +"));
    swell(lxPlus);
    await R.when(untilSaid(t6, "+ 3"));
    swell(lxThree);
    await said6;
    b.clearGlow();
    // "They balance 8 units on the other side.": 8 under the right pan, its coins lit
    const t7 = CQ.T("l4a7");
    const said7 = say("l4a7");
    await R.when(untilSaid(t7, "balance 8"));
    const r8 = worldLabel("8", b.ends.right.x, under, "xlabel seven");
    b.glowItems("right");
    look(() => panEls("right")().concat(r8));
    await said7;
    b.clearGlow();
    // "So, x + 3 = 8.": x + 3 flies from under the left pan into its place under the balance, = comes in
    // with the level beam, 8 flies from under the right pan; each sign glows as the voice says it
    const st = (id, html) => `<span class="st" data-id="${id}">${html}</span>`;
    const strip = CQ.el("div", "eq-strip", CQ.ui.layer, `<span class="es a">${st("x", CQ.rich("x"))} ${st("plus", "+")} ${st("c", CQ.rich("3"))}</span><span class="es b">${st("eq", "=")}</span><span class="es c">${st("r", CQ.rich("8"))}</span>`);
    strip.style.left = CQ.camera.toScreen({ x: CQ.L.BX, y: 0 }).x + "px";
    await R.wait(30);
    look(strip);
    const slots = ["a", "b", "c"].map((k) => strip.querySelector(".es." + k));
    const targets = slots.map((s) => CQ.centerOf(s));
    const px = (e) => parseFloat(getComputedStyle(e).fontSize);
    const k0 = (px(lx) * CQ.camera.z) / 90;
    const k1 = px(strip) / 90;
    let flying = null;
    const sayLit = (id, k) => {
      strip.querySelector(`.st[data-id="${id}"]`).classList.add("said");
      const s = k != null && flying && flying.querySelectorAll(".sg")[k];
      if (s) s.classList.add("said");
    };
    const flyIn = async (i, label) => {
      const from = CQ.centerOf(label);
      const x3 = `<span class="sg">${CQ.rich("x")}</span> <span class="sg">+</span> <span class="sg">${CQ.rich("3")}</span>`;
      const f = CQ.el("div", "piece " + ["a", "b", "c"][i], null, [x3, "=", `<span class="sg">${CQ.rich("8")}</span>`][i]);
      flying = f;
      CQ.hideNow(label);
      CQ.audio.play("ui.swoosh");
      await R.when(CQ.fly(CQ.ui.layer, f, from, targets[i], { duration: 650, arc: -110, scaleFrom: k0, scaleTo: k1 }));
      if (flying === f) flying = null;
      slots[i].classList.add("in");
      CQ.audio.play("ui.pop");
    };
    const t8 = CQ.T("l4a8");
    const said8 = say("l4a8", { hold: 2600 }); // key moment: the scene became an equation
    await R.when(untilSaid(t8, "So, x"));
    const first = flyIn(0, lx);
    sayLit("x", 0);
    await R.when(untilSaid(t8, "x +"));
    sayLit("plus", 1);
    await R.when(untilSaid(t8, "+ 3"));
    sayLit("c", 2);
    await R.when(untilSaid(t8, "3 ="));
    await first;
    b.beam.classList.add("eq-lit");
    b.flashEmblem();
    slots[1].classList.add("in");
    CQ.fx.sparkle(CQ.ui.layer, targets[1].x, targets[1].y, 12, 200);
    CQ.audio.play("correct");
    setTimeout(() => b.beam.classList.remove("eq-lit"), 1800);
    await R.when(untilSaid(t8, "= 8"));
    const last = flyIn(2, r8);
    sayLit("r", 0);
    await last;
    lx.remove();
    r8.remove();
    await said8;
    b.beam.classList.remove("eq-lit");
    // straight on into the formula screen: the balance glides to the left and x + 3 = 8 glides to its place
    // at the right, each sign to its own place, growing to the formula screen's size
    const opening = CQ.notebook.open();
    look(null);
    b.setSign("x + 3 = 8"); // (for screen readers)
    const place = CQ.notebook.placeOf(true);
    const grow = place.size / parseFloat(getComputedStyle(strip).fontSize);
    strip.classList.add("to-board");
    strip.querySelectorAll(".st").forEach((g) => {
      const c = CQ.centerOf(g);
      const t = place.at[g.dataset.id];
      if (!t) return;
      CQ.anim(g, [{ transform: "translate(0px, 0px) scale(1)" }, { transform: `translate(${t.x - c.x}px, ${t.y - c.y}px) scale(${grow})` }], { duration: 1400, easing: CQ.EASE.inOut, essential: true });
    });
    await R.when(opening);
    await CQ.notebook.run(CQ.NB_WORDS, { lower: true, landed: strip });
    // the formula screen stays as it is, for the equation sort to come in over it
    CQ.flow.handOver = "L4c";
  }
  // "Now, let's identify a few equations.": four cards, each dragged into Equation or Not an equation
  // (js/activities.js; it hands the formula screen on to L4g itself).
  async function runL4c() {
    await CQ.activityEquations();
  }
  // "Now, let's return to our original equation." (x + 3 = 8 on the formula screen); back in the scene,
  // "How much does the crown weigh?", then "Choose a gold bar to swap for the crown.": the bar given is
  // checked (the solution taught on the right one), and only a value that checks out is swapped.
  async function runL4g() {
    const L = LV().L4;
    const b = CQ.balance;
    const z = CQ.zippy;
    await R.when(CQ.notebook.open());
    await CQ.notebook.run([{ id: "l4g1", s: { cue: { eqn: "original equation" } } }], { lower: true });
    await R.when(CQ.notebook.close());
    z.pose("curious");
    const crown = b.find("left", (it) => it.type === "crown");
    const cc = b.itemCenter(crown);
    const t = CQ.T("l4a4");
    const said = say("l4a4", { advance: "auto" });
    await R.when(untilSaid(t, "crown weigh"));
    glowCrown(true);
    const q = worldLabel("?", cc.x - 33, cc.y - 75, "qmark");
    look([crown.el, q]);
    await said;
    look(null);
    glowCrown(false);
    removeLabel(q);
    z.pose("idle");
    barsIn(CQ.T("l4g3"), "gold bar");
    say("l4g3", { advance: "none" });
    let misses = 0;
    for (;;) {
      const v = await giveBar(freeBars(L));
      CQ.focus.off();
      const ok = await checkRoutine(L, v, { full: true });
      if (ok) return swapAndCollect(v, { firstTry: misses === 0, sign: `${v} + ${L.left} = ${sum(L.right)}` });
      misses++;
      CQ.track("hint_shown", { level: L.n, tier: misses });
      say("l4g3", { advance: "none", quiet: true });
      askBars();
    }
  }

  // ------------------------------------------------------------------ the check (Levels 4–8)
  // the equation a level's balance shows: k crowns of x, a units beside them, b units on the right
  function eqOf(L) {
    const pans = L.pans || {};
    return {
      k: L.crowns || 1,
      a: L.leftBar || L.left || (pans.left && pans.left.coins) || 0,
      b: L.rightBar || sum(L.right) || (pans.right && pans.right.coins) || 0,
    };
  }
  const eqText = (L) => {
    const e = eqOf(L);
    return `${e.k > 1 ? e.k : ""}x${e.a ? ` + ${e.a}` : ""} = ${e.b}`;
  };
  function chipsFor(L, v) {
    const e = eqOf(L);
    const s = e.k * v + e.a;
    const given = L.chips && L.chips[v];
    return {
      lhs: (given && given.lhs) || [s - 1, s, s + 1],
      rhs: (given && given.rhs) || [e.a, v, e.b].filter((x, i, arr) => x && arr.indexOf(x) === i).concat(e.b + 1).slice(0, 3).sort((x, y) => x - y),
    };
  }
  // The value tried (v) is checked in the equation, like the storyboard: the balance at the left, the check
  // at the right. "Let's check the value you chose." (v flies in for x, out of the crown); "Find the
  // left-hand side.": LHS = 6 + 3 = □, the child picks; "Find the right-hand side.": RHS = □ (or given).
  // Then on the balance the crown makes way for the value, and the balance stays level or tips, as the line
  // says: "Both sides are equal. Let's swap!" (x = 6 in green), or "The sides are not equal. Try another
  // gold bar." (x ≠ 4 in red). o: { line (the opening line), find, rhsFind, rhsGiven, from, full (Level 4:
  // "Both sides are equal.", then "The value of the variable that makes an equation true is its solution.",
  // the word Solution collected; "Both sides are equal. Let's swap!" back in the scene), values (Levels 6–8, the
  // value found being checked: the ending of Part 1's check, "The left-hand side is 23.", "The right-hand
  // side is 23.", "Both sides are equal.", "So, x = 15 is the solution."; review, 2026-12-22) }.
  // Resolves true when v is the solution.
  async function checkRoutine(L, v, o) {
    o = o || {};
    const cp = CQ.checkPanel;
    const z = CQ.zippy;
    const b = CQ.balance;
    const E = eqOf(L);
    const s = E.k * v + E.a;
    const vars = { v, s, a: E.a, b: E.b, k: E.k };
    b.counting = false;
    b.clearCounts();
    CQ.bars.setVisible(false);
    if (z.held && z.held.type === "bar") z.pose("barThink"); // he looks at the bar while it is checked
    const lights = (side) =>
      ["left", "right"].forEach((sd) => b.items[sd].forEach((it) => it.el.classList.toggle(sd === "left" ? "glow-lhs" : "glow-rhs", sd === side || side === "both")));
    await R.when(cp.open());
    CQ.frameBalance("crown");
    await R.when(cp.show({ k: E.k, a: E.a, b: E.b, rhsGiven: o.rhsGiven, v }));
    // the value flies in for x as the line says it (out of the crown: x is the crown's mass)
    const lineId = o.line || "checkLets";
    const lineText = CQ.T(lineId, vars);
    const line = say(lineId, { vars, advance: "auto", pause: 0 });
    line.catch(() => {});
    const crown = b.items.left.find((it) => it.type === "crown" && !it.ghost);
    const from = o.from || (crown ? b.itemCenter(crown) : z.holdPoint());
    await R.when(cp.substitute(v, from, lineText));
    CQ.focus.off();
    await line;
    // the left side
    const ch = chipsFor(L, v);
    const findId = o.find || (o.values ? "checkFindLhs" : "checkValLhs");
    const findText = CQ.T(findId, vars);
    say(findId, { vars, advance: "none" });
    onSaid(findText, "left-hand", () => lights("left"));
    await R.when(cp.lhsRow(findText, "left-hand"));
    await cp.fill("lhs", ch.lhs, s);
    // the right side
    if (!o.rhsGiven) {
      const rhsId = o.rhsFind || (o.values ? "checkFindRhs" : "checkValRhs");
      const rhsText = CQ.T(rhsId, vars);
      say(rhsId, { vars, advance: "none" });
      onSaid(rhsText, "right-hand", () => lights("right"));
      await R.when(cp.side(rhsText, "right-hand"));
      await cp.fill("rhs", ch.rhs, E.b);
    } else {
      lights("right");
      await R.when(cp.side(null, null));
    }
    await R.wait(350);
    const eq = s === E.b;
    lights(null);
    cp.lightSide(null);
    // on the balance, the crown makes way for the value (coins beside the coins, or a gold bar of it)
    await R.when(CQ.xPan.put(v));
    await R.wait(250);
    let tipped = false;
    const tip = () => {
      if (tipped) return;
      tipped = true;
      const d = b.evaluate();
      if (d === 0) {
        b.flashEmblem();
        CQ.audio.play("balance.level");
      }
    };
    const both = () => {
      lights("both");
      cp.lightSide("both");
    };
    if (eq && o.full) {
      // "Both sides are equal! The balance stays level!" then "A value that makes an equation true is its
      // solution. So, x = 5 is the solution.": the word Solution collected on "its solution", x = 5 ✓ on "So, x"
      const t1 = CQ.T("checkEqual");
      const s1 = say("checkEqual", { hold: 700 });
      onSaid(t1, "Both sides", both);
      onSaid(t1, "equal", tip);
      await s1;
      tip();
      lights(null);
      cp.lightSide(null);
      const t2 = CQ.T("checkSolution");
      const s2 = say("checkSolution", { hold: 1800 });
      onSaid(t2, "its solution", () => {
        if (!CQ.gems.have.has("solution")) CQ.gems.collect("solution");
      });
      await R.when(cp.confirm(true, t2, { lit: "So, x", v }));
      await s2;
    } else if (eq && o.values) {
      // "The left-hand side is 23." (the left side lit, its value swelling as it is said), "The right-hand
      // side is 23." (the right side), "Both sides are equal." (both, the balance level, its hub flashing on
      // "equal"), then "So, x = 15 is the solution.", x = 15 ✓ written in green on "So, x" (as Part 1 tells
      // it: review, 2026-12-22, "Like we did in part before telling the solution… Add in this part as well")
      const sideIs = async (id, k, side, n) => {
        const t = CQ.T(id);
        const said = say(id, { advance: "auto", pause: 200 });
        lights(side);
        cp.lightSide(k);
        onSaid(t, `is ${n}`, () => cp.sayValue(k));
        await said;
      };
      await sideIs(`checkLhs${s}`, "lhs", "left", s);
      await sideIs(`checkRhs${E.b}`, "rhs", "right", E.b);
      const t1 = CQ.T("checkEqual");
      const s1 = say("checkEqual", { advance: "auto", pause: 200 });
      onSaid(t1, "Both sides", both);
      onSaid(t1, "equal", tip);
      await s1;
      tip();
      lights(null);
      cp.lightSide(null);
      const t2 = CQ.T(`checkSol${v}`);
      const s2 = say(`checkSol${v}`, { hold: 1800 });
      await R.when(cp.confirm(true, t2, { lit: "So, x", v }));
      await s2;
    } else if (eq) {
      // "Both sides are equal. Let's swap!"
      const t1 = CQ.T("checkSwap");
      const s1 = say("checkSwap", { hold: 1800 });
      onSaid(t1, "Both sides", both);
      onSaid(t1, "equal", tip);
      await R.when(cp.confirm(true, t1, { lit: "swap", v }));
      await s1;
      tip();
    } else {
      // "The values differ. The balance tips." (it tips on "tips"), "So, x = 4 is not a solution." (x ≠ 4
      // in red on "So, x"), "Try another gold bar."
      const t1 = CQ.T("checkDiffer");
      const s1 = say("checkDiffer", { advance: "auto", pause: 200 });
      onSaid(t1, "tips", tip);
      await s1;
      tip();
      const t2 = CQ.T(`checkNot${v}`);
      const s2 = say(`checkNot${v}`, { advance: "auto", pause: 200 });
      await R.when(cp.confirm(false, t2, { lit: "So, x", v }));
      await s2;
      await say("checkTryBar", { hold: 900 });
    }
    lights(null);
    cp.lightSide(null);
    b.clearCounts();
    await R.when(CQ.xPan.restore()); // the crown back on its pan before the view goes back to the scene
    await R.when(cp.close());
    CQ.bars.setVisible(true);
    if (!eq) {
      CQ.grumble.stir();
      if (z.held && z.held.type === "bar") {
        z.pose("hold");
        await R.when(z.say(C().zippy.checked));
        await tossTried(v);
      }
      return false;
    }
    if (z.held && z.held.type === "bar") {
      z.pose("barShow"); // it works: he shows the bar off
      setTimeout(() => z.held && z.held.type === "bar" && z.pose("hold"), 1500);
    }
    if (o.full) await say("l4gSwap", { advance: "auto" }); // "The crown weighs 5 units. Swappy can swap it!"
    return true;
  }
  // Zippy has a bar that checked out: the swap, and he collects the crown. o: { oneOfTwo (the first of two
  // crowns: it flies away), firstTry, sign (for screen readers; false: none), line (instead of the crown line) }
  async function swapAndCollect(v, o) {
    o = o || {};
    const { d } = await swapOnPan(v);
    if (d !== 0) return d;
    CQ.Give.useHeld();
    if (o.oneOfTwo) await collectCrown();
    else await celebrate({ firstTry: o.firstTry });
    if (o.sign !== false) CQ.balance.setSign(o.sign || `x = ${v}`);
    if (o.line) await say(o.line);
    else await crownLine();
    return d;
  }
  // The other crown of a two-crown level: the bar of its value comes back to its stool (Level 5 had one) or
  // is still there (Levels 7–8 have two), "One more crown! Give Swappy another 6-unit bar.", and he swaps it.
  async function secondCrown(L, v, lineId, firstTry) {
    const E = eqOf(L);
    if (!CQ.bars.list.some((bar) => bar.value === v && bar.state === "idle")) CQ.bars.refill(v);
    await R.wait(350);
    say(lineId, { advance: "none" });
    askBars();
    await giveBar([v], { glow: true });
    CQ.focus.off();
    await R.wait(350);
    await swapAndCollect(v, { firstTry, sign: `${E.a ? `(${E.k} × ${v}) + ${E.a}` : `${E.k} × ${v}`} = ${E.b}` });
  }
  // A gold bar given for a level whose answer is known (Levels 6–8): the right one is swapped; another one is
  // checked first, and doesn't check out ("Phew! Good thing we checked!"), and the prompt comes back.
  // Resolves with whether a wrong one was given first.
  async function giveChecked(L, promptId) {
    let missed = 0;
    for (;;) {
      const v = await giveBar(freeBars(L));
      CQ.focus.off();
      if (v === L.crown) {
        await R.wait(350);
        return missed;
      }
      missed++;
      await checkRoutine(L, v, { rhsGiven: true });
      say(promptId, { advance: "none", quiet: true });
      askBars();
    }
  }

  // ------------------------------------------------------------------ forming an equation (Levels 5–8)
  // The help after a wrong equation, said once (help: [the left side's line, the right side's, both]): each
  // side lit on its pan as it is named, and what it is written under that pan as the voice says it: x + 8
  // under the left pan on "The left-hand side is x + 8.", 23 under the right one on "The right-hand side is
  // 23." (review, 2026-12-22: "When we are telling, the LHS is x + 8 show it below that pan…"). Both stay
  // for "Both sides are equal. So, x + 8 = 23.", then go. sides: L.help, { lhs, rhs }.
  async function sayHelp(help, sides) {
    const b = CQ.balance;
    const tags = [];
    const tagUnder = async (id, side, text) => {
      const line = CQ.T(id);
      const said = say(id, { advance: "auto", pause: 200 });
      if (text) {
        // on the side's first word ("x", "2x", "23")
        await R.when(Promise.race([said, untilSaid(line, `side is ${text.split(" ")[0]}`)]));
        // (in the world, under the pan: it stays with the balance whatever the view)
        tags.push(worldLabel(CQ.rich(text), b.ends[side].x, b.ends[side].y + CQ.BAL.PAN_BOTTOM * CQ.BAL.S + 50, "xlabel side-tag " + side));
      }
      await said;
    };
    sideLight("left");
    await tagUnder(help[0], "left", sides && sides.lhs);
    sideLight("right");
    await tagUnder(help[1], "right", sides && sides.rhs);
    sideLight("both");
    b.beam.classList.add("glow-eq");
    await say(help[2], { advance: "auto", pause: 300 });
    b.beam.classList.remove("glow-eq");
    sideLight(null);
    tags.forEach(removeLabel);
  }
  // The child forms the balance's equation (Simran's debrief, 2026-12-17): the working opens beside the
  // balance, "Choose the equation that matches the balance.", and a Choose box offers three equations. A
  // wrong one: the help, said once; after two the right one glows. Then "That's our equation!", and the
  // equation stays as the working's first row.
  async function formEquation(L, help) {
    const eb = CQ.eqBoard;
    const answer = L.eqChoices[0];
    await R.when(eb.open());
    eb.el.innerHTML = ""; // (a fresh working)
    say("pickEq", { advance: "none" });
    let helped = false;
    await CQ.boardAsk("□", CQ.shuffle(L.eqChoices), answer, {
      onMiss: async () => {
        if (helped) return;
        helped = true;
        await sayHelp(help, L.help);
        say("pickEq", { advance: "none", quiet: true });
      },
    });
    await R.when(eb.set(answer, { same: true })); // (its = from now on under the others')
    const t = CQ.T("ourEq");
    const said = say("ourEq", { advance: "auto", pause: 300 });
    onSaid(t, "equation", () => {
      sideLight("both");
      CQ.balance.flashEmblem();
    });
    await said;
    sideLight(null);
  }

  // ------------------------------------------------------------------ LEVEL 5: 2x + 3 = 15
  // "Two crowns of equal mass! Each weighs x units." The child forms each side: LHS = □ (2x + 3, x + 3, 3x),
  // RHS = □ (11, 15, 17); "Since the balance is level, 2x + 3 = 15." Then "Choose a gold bar for each
  // crown.": the bar given is checked, the right one swapped for one crown, and another of it for the other.
  async function runL5() {
    const L = LV().L5;
    const b = CQ.balance;
    const eb = CQ.eqBoard;
    const z = CQ.zippy;
    const U = C().ui;
    z.pose("curious");
    const t1 = CQ.T("l5a");
    const said1 = say("l5a");
    await R.when(untilSaid(t1, "Two crowns"));
    glowCrown(true);
    look(crownEls);
    let xs = [];
    await R.when(untilSaid(t1, "x units"));
    xs = crownXs();
    await said1;
    look(null);
    glowCrown(false);
    z.pose("idle");
    await R.when(eb.open());
    eb.el.innerHTML = "";
    // the left-hand side
    say("checkFindLhs", { advance: "none" });
    sideLight("left");
    await CQ.boardAsk(`${U.lhs} = □`, CQ.shuffle(L.lhsChoices), L.lhsChoices[0]);
    // the right-hand side
    say("checkFindRhsNow", { advance: "none" });
    sideLight("right");
    await CQ.boardAsk(`${U.rhs} = □`, L.rhsChoices, L.rightBar);
    sideLight(null);
    // "Since the balance is level, 2x + 3 = 15.": the level beam lights, the equation is written in
    const t2 = CQ.T("l5Eq");
    const said2 = say("l5Eq", { hold: 1800 });
    await R.when(untilSaid(t2, "is level"));
    b.beam.classList.add("glow-eq");
    b.flashEmblem();
    await R.when(untilSaid(t2, "level, 2x"));
    await R.when(eb.set(eqText(L)));
    await said2;
    b.beam.classList.remove("glow-eq");
    xs.forEach(removeLabel);
    await R.when(eb.close());
    b.setSign(eqText(L));
    // "Choose a gold bar for each crown."
    barsIn(CQ.T("l5Give"), "gold bar");
    say("l5Give", { advance: "none" });
    let misses = 0;
    let v;
    for (;;) {
      v = await giveBar(freeBars(L));
      CQ.focus.off();
      const ok = await checkRoutine(L, v);
      if (ok) break;
      misses++;
      CQ.track("hint_shown", { level: L.n, tier: misses });
      say("l5Give", { advance: "none", quiet: true });
      askBars();
    }
    await swapAndCollect(v, { oneOfTwo: true, sign: false });
    await secondCrown(L, v, "l5Other", misses === 0);
  }

  // ------------------------------------------------------------------ LEVEL 6: x + 8 = 23, the direct way
  // "Another crown! Let's form its equation." The child picks x + 8 = 23. "This crown and an 8-unit bar
  // together balance 23 units." "We could try different values again. But that might take a while." (a
  // cloud over Zippy: x = 10, 12, 14, none of them right). "Let's find the crown's mass directly.": 23 split
  // into 8 and 15, 8 taken off both sides by the child, x = 15; checked in the original equation; then the
  // child gives Zippy the 15-unit bar.
  async function runL6() {
    const L = LV().L6;
    const b = CQ.balance;
    const eb = CQ.eqBoard;
    const z = CQ.zippy;
    z.pose("curious");
    const t1 = CQ.T("l6a");
    const said1 = say("l6a", { advance: "auto" });
    await R.when(untilSaid(t1, "Another crown"));
    look(crownEls);
    await said1;
    look(null);
    z.pose("idle");
    await formEquation(L, ["l6HelpL", "l6HelpR", "l6HelpEq"]);
    await R.when(eb.close());
    b.setSign(eqText(L));
    // "This crown and an 8-unit bar together balance 23 units.": a little closer, each part as it is named
    await R.when(CQ.camera.to(CQ.L.BX, CQ.L.PIVOT_Y - (CQ.L.PIVOT_Y - 560) * CQ.BAL.GROW, 1.15 / CQ.BAL.GROW, 900));
    const t2 = CQ.T("l6b");
    const said2 = say("l6b");
    await R.when(untilSaid(t2, "This crown"));
    look(crownEls);
    await R.when(untilSaid(t2, "8-unit bar"));
    look(itemEls("left"));
    await R.when(untilSaid(t2, "balance"));
    look([]);
    b.beam.classList.add("glow-eq");
    b.flashEmblem();
    await R.when(untilSaid(t2, "23 units"));
    b.beam.classList.remove("glow-eq");
    look(itemEls("right"));
    await said2;
    look(null);
    // "Let's try x = 10." "How about x = 12?" on the balance itself, as in Part 1 (review, 2026-12-22: "Show
    // this like we did in part 1"; it was a cloud of tries by Swappy's head), then "We could try different
    // values again. But that might take a while.": the crown back, the balance level
    z.pose("curious");
    await tryValues(L.tries, L.leftBar, L.rightBar, "l6c");
    await R.when(CQ.camera.to(960, 540, 1, 800));
    z.pose("idle");
    // "Can we solve this without guessing?": the crown lit, and the working opens again beside the balance
    const t4 = CQ.T("l6d");
    const said4 = say("l6d");
    await R.when(untilSaid(t4, "solve this"));
    glowCrown(true);
    look(crownEls);
    await said4;
    glowCrown(false);
    look(null);
    b.setSign(null);
    await R.when(eb.open());
    // "Split 23 into 8 and 15.": the 23 bar splits into an 8 bar and a 15 bar as x + 8 = 8 + 15 is
    // written in (8 on "into 8", + 15 on "and 15")
    const t5 = CQ.T("l6e");
    const said5 = say("l6e");
    await R.when(untilSaid(t5, "Split 23"));
    look(panEls("right"));
    await Promise.all([
      splitBar("right", b.items.right[0], [L.leftBar, L.crown], untilSaid(t5, "23 into")),
      R.when(eb.set(`x + ${L.leftBar} = ##${L.leftBar} + ${L.crown}##`, { line: t5, parts: [{ text: `x + ${L.leftBar} =` }, { cue: `into ${L.leftBar}`, text: String(L.leftBar) }, { cue: `and ${L.crown}`, text: `+ ${L.crown}` }] })),
    ]);
    await said5;
    look(null);
    // "There are 8 extra units beside the crown. Let's remove them.": the 8 of x + 8 with the 8 bar
    const row = eb.el.lastElementChild;
    row.querySelectorAll(".mark-new").forEach((e) => e.classList.add("unmark"));
    const t6 = CQ.T("l6f");
    const said6 = say("l6f");
    await R.when(untilSaid(t6, "are 8"));
    const lhs8 = lightTerm(row, "left", L.leftBar, eb);
    look(leftBarEls);
    await said6;
    // "Remove 8 units from both sides.": both 8s, on both pans
    const t7 = CQ.T("l6g");
    const said7 = say("l6g");
    await R.when(untilSaid(t7, "both sides"));
    const rhs8 = lightTerm(row, "right", L.leftBar, eb);
    look(() => leftBarEls().concat(b.items.right.filter((it) => it.value === L.leftBar && !it.ghost).map((it) => it.el)));
    await said7;
    look(null);
    [lhs8, rhs8].forEach((e) => e && e.classList.remove("x-lit"));
    // "Drag an 8-unit bar off each side.": the child takes an 8 bar off each side, onto
    // the trays under the pans; each side of the next row is written as its bar comes off
    const trays = makeTrays();
    say("l6h", { advance: "none" });
    const rest = (s) => (s === "left" ? ".eb-eq, .eb-r" : ".eb-l, .eb-eq"); // (the = and the side not yet taken from)
    await takeOffEach(L.leftBar, trays, {
      off: (s, n) =>
        R.when(n === 1 ? eb.set(`x + ${L.leftBar} {{− ${L.leftBar}}} = ${L.leftBar} + ${L.crown} {{− ${L.leftBar}}}`, { hold: rest(s), each: 40 }) : eb.writeHeld(40)).then(() => R.when(eb.cancel(s))),
      next: () => say("l6Other", { advance: "none" }),
    });
    CQ.audio.play("balance.level");
    b.flashEmblem();
    await R.wait(600);
    eb.unmark();
    await R.when(hideTrays(trays));
    await R.wait(400);
    // "The crown balances 15 units. So, x = 15!"
    const t8 = CQ.T("l6i");
    const said8 = say("l6i", { hold: 2600 });
    await R.when(untilSaid(t8, "The crown"));
    b.glowItems("left", (it) => it.type === "crown");
    await R.when(untilSaid(t8, `balances ${L.crown}`));
    b.glowItems("left", null, false);
    b.glowItems("right", (it) => it.value === L.crown);
    await R.when(untilSaid(t8, `So, x = ${L.crown}`));
    b.clearGlow();
    await R.when(eb.set(`x = ${L.crown}`, { final: true }));
    CQ.audio.play("correct");
    await said8;
    look(null);
    await R.when(eb.close());
    // "Before swapping, let's check the original equation.": everything back as it was
    await say("l6j", { advance: "auto" });
    await putBack(trays, L.leftBar, L.rightBar);
    b.setSign(eqText(L));
    const crown = b.find("left", (it) => it.type === "crown");
    await checkRoutine(L, L.crown, { from: b.itemCenter(crown), line: "l6k", values: true });
    // "The crown weighs 15 units. Time to swap!" "Give Swappy the 15-unit bar."
    const t9 = CQ.T("l6n");
    const said9 = say("l6n", { advance: "auto" });
    await R.when(untilSaid(t9, "Time to swap"));
    CQ.bars.glow(L.crown, true);
    await said9;
    say("l6Give", { advance: "none" });
    askBars();
    const missed = await giveChecked(L, "l6Give");
    await swapAndCollect(L.crown, { firstTry: missed === 0, sign: `${L.crown} + ${L.leftBar} = ${L.rightBar}`, line: "l6o" });
  }
  // Values tried for x on the balance, as in Part 1 (Zippy's Crown Quest, its Level 8), with no child
  // input, each with its line ("Let's try x = 10.", "How about x = 12?"): as the voice says "x =", the crown
  // (or the bar tried before) makes way for a gold bar of the value, which is looked at; a beat after it
  // lands, the balance tips the way the totals say (the right pan lower, by less as they near: 10 + 8 = 18,
  // and 12 + 8 = 20 is nearer 23). Then the after line ("We could try different values again. But that might
  // take a while."): the crown is back and the balance level. Nothing is written: only the voice and its
  // line in the question bar. tries: [{ v, line }]; a: what is beside the crown; total: the right pan.
  async function tryValues(tries, a, total, after) {
    const b = CQ.balance;
    let cur = b.items.left.find((it) => it.type === "crown" && !it.ghost);
    if (!cur) return;
    const swapIn = async (spec) => {
      await R.when(CQ.anim(cur.el, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.5)" }], { duration: 300, easing: CQ.EASE.in, essential: true }));
      cur = b.replaceItem(cur, spec);
      cur.el.style.visibility = "";
      CQ.anim(cur.el, [{ opacity: 0, transform: "scale(0.5)" }, { opacity: 1, transform: "scale(1)" }], { duration: 360, easing: CQ.EASE.back, keep: false });
      CQ.audio.play("ui.pop", { volume: 0.6 });
    };
    for (const t of tries) {
      const lineText = CQ.T(t.line);
      const said = say(t.line, { advance: "auto", pause: 300 });
      await R.when(Promise.race([said, untilSaid(lineText, "x =")]));
      await swapIn({ type: "bar", value: t.v, slot: "main" });
      look(() => (cur && cur.type === "bar" ? [cur.el] : []));
      await R.wait(900); // the bar lands, a beat, then the balance answers
      const d = total - (t.v + a);
      b.target = Math.sign(d) * Math.min(16, 4 + 2 * Math.abs(d));
      b.setEmblem(d === 0);
      CQ.audio.play("balance.creak");
      b.pendingClang = true;
      await said;
      await R.wait(1300); // a moment to see it tipped
    }
    const said = say(after, { advance: "auto" });
    look([]);
    const lineText = CQ.T(after);
    await R.when(Promise.race([said, untilSaid(lineText, "a while")]));
    await swapIn({ type: "crown", slot: "main" });
    b.evaluate();
    await said;
    look(null);
  }

  // ------------------------------------------------------------------ LEVEL 7: 2x = 14, two equal groups
  // "Two crowns this time!" The child picks 2x = 14. "Find the mass of each crown." "Divide both sides into
  // two equal groups.": the crowns part, one in each group, the 14 bar splits into two 7 bars, one in each;
  // 2x ÷ 2 = 14 ÷ 2; x = □ (5, 7, 14). Checked, then a 7-unit bar for each crown.
  async function runL7() {
    const L = LV().L7;
    const b = CQ.balance;
    const eb = CQ.eqBoard;
    const z = CQ.zippy;
    z.pose("curious");
    const t1 = CQ.T("l7a");
    const said1 = say("l7a", { advance: "auto" });
    await R.when(untilSaid(t1, "Two crowns"));
    glowCrown(true);
    look(crownEls);
    await said1;
    glowCrown(false);
    look(null);
    z.pose("idle");
    await formEquation(L, ["l7HelpL", "l7HelpR", "l7HelpEq"]);
    // "Find the mass of each crown."
    const crowns = b.items.left.filter((it) => it.type === "crown");
    const t2 = CQ.T("findEach");
    const said2 = say("findEach", { advance: "auto" });
    await R.when(untilSaid(t2, "each crown"));
    crowns.forEach((c, i) => setTimeout(() => c.el.isConnected && c.el.classList.add("glow"), i * 300));
    await said2;
    glowCrown(false);
    // "Divide both sides into two equal groups."
    const t3 = CQ.T("divideGroups");
    const said3 = say("divideGroups");
    await R.when(untilSaid(t3, "both sides"));
    glowCrown(true);
    b.glowItems("right", (it) => it.value === L.rightBar);
    await R.when(untilSaid(t3, "into two"));
    b.clearGlow();
    crowns[0].el.classList.add("grp-a");
    crowns[1].el.classList.add("grp-b");
    apart(crowns, 14);
    await R.when(eb.set(`2x {{÷ 2}} = ${L.rightBar} {{÷ 2}}`, { hold: ".eb-eq, .eb-r" }));
    const halves = await splitBar("right", b.items.right.find((it) => it.value === L.rightBar), [L.crown, L.crown], R.wait(250));
    halves[0].el.classList.add("grp-a");
    halves[1].el.classList.add("grp-b");
    apart(halves, 8);
    await R.when(eb.writeHeld());
    await said3;
    // x = □: "How much does each crown weigh?"
    say("howEach", { advance: "none" });
    await CQ.boardAsk("x = □", L.xChoices, L.crown, { final: true });
    await R.wait(900);
    // the groups end: the crowns and the two bars stand together again, and the bars join back into one
    crowns.concat(halves).forEach((it) => it.el.classList.remove("grp-a", "grp-b"));
    apart(crowns, 0);
    apart(halves, 0);
    await R.when(eb.close());
    await R.wait(300);
    CQ.audio.play("bar.merge");
    const c = b.panCenter("right");
    CQ.fx.sparkle(CQ.world.fx, c.x, c.y - 30, 12, 90);
    b.setPan("right", [{ type: "bar", value: L.rightBar, w: 170 }]);
    b.evaluate();
    b.setSign(eqText(L));
    await R.wait(500);
    // "Let's check our solution before swapping."
    await checkRoutine(L, L.crown, { from: b.itemCenter(crowns[0]), line: "l7e", values: true });
    say("l7Give", { advance: "none" });
    askBars();
    const missed = await giveChecked(L, "l7Give");
    await swapAndCollect(L.crown, { oneOfTwo: true, sign: false });
    await secondCrown(L, L.crown, "l7Other", missed === 0);
  }
  // two things on a pan set a little apart (each its group's colour), or back together (d 0)
  function apart(pair, d) {
    pair.forEach((it, i) => {
      if (!it.el.isConnected) return;
      const to = d ? (i ? d : -d) : 0;
      const from = parseFloat(it.el.style.translate) || 0;
      if (from === to) return;
      CQ.anim(it.el, [{ translate: `${from}px 0px` }, { translate: `${to}px 0px` }], { duration: CQ.motion.reduced ? 1 : 600, easing: CQ.EASE.inOut });
    });
  }

  // ------------------------------------------------------------------ LEVEL 8: 2x + 3 = 19, coin by coin
  // (laid out as in Crown Quest Part 2: the crowns and the coins in neat rows, js/world.js layoutP2)
  const SIDES = ["left", "right"];
  // a pan's crowns or coins still on it (not on their way off)
  const onPan = (side, type) => CQ.balance.items[side].filter((it) => it.type === type && !it.ghost && !it.leaving);
  // n of them: the last ones (the crowns at the right of the row, the coins at the top of the pile)
  const lastOf = (side, type, n) => (n ? onPan(side, type).slice(-n) : []);
  // the pans' things glide from where they stand to where change() puts them (both pans together)
  function glidePans(change) {
    const b = CQ.balance;
    const was = new Map(SIDES.reduce((a, side) => a.concat(b.items[side].map((it) => [it, { x: it.x, y: it.y }])), []));
    change();
    SIDES.forEach((side) => {
      b.layout(side);
      b.items[side].forEach((it) => {
        const p = was.get(it);
        if (!p || (p.x === it.x && p.y === it.y)) return;
        CQ.anim(it.el, [{ translate: `${p.x - it.x}px ${p.y - it.y}px` }, { translate: "0px 0px" }], { duration: 520, easing: CQ.EASE.out, keep: false });
      });
    });
  }
  // The child takes things of one type off one pan, a tap each: the ones to come off (lit) glow and pulse,
  // but any of that pan's will do; each one tapped rises and fades. Nothing is dragged (review, 2026-12-22:
  // "where to drag? Use Tap instead of drag here"): a press that moves or lasts is a tap too. Enter or
  // Space takes one off. After a while with nothing done, the hand taps the ones still lit. Once all are
  // off, what stays closes up and it resolves (the balance is the caller's).
  function tapOff(side, type, lit) {
    const b = CQ.balance;
    const need = lit.length;
    const pool = onPan(side, type);
    lit = lit.slice(); // (those still pulsing)
    const gone = [];
    const name = CQ.fmt(C().ui.coinOff, { side: C().ui.sides[side] || side });
    return R.when(
      new Promise((res) => {
        if (!need) return res();
        let alive = true;
        const plain = (it, going) => {
          const e = it.el;
          e.classList.remove("p2-drag");
          if (!going) e.classList.remove("p2-take");
          e.removeAttribute("role");
          e.removeAttribute("aria-label");
          e.tabIndex = -1;
        };
        const done = () => {
          alive = false;
          pool.forEach((it) => plain(it, gone.includes(it)));
          CQ.idle.disarm();
          CQ.hand.stop();
        };
        CQ.run.onCancel(() => alive && done());
        const off = (list) => {
          list = list.filter((it) => pool.includes(it) && !gone.includes(it)).slice(0, need - gone.length);
          if (!alive || !list.length) return;
          CQ.hand.stop();
          list.forEach((it) => {
            gone.push(it);
            it.leaving = true;
            const k = lit.indexOf(it);
            if (k >= 0) lit.splice(k, 1);
            else {
              const o = lit.pop(); // (not a lit one: the last lit one stops pulsing)
              if (o) {
                o.el.classList.remove("p2-take");
                o.el.tabIndex = -1;
              }
            }
            plain(it, true);
            it.el.classList.add("p2-take");
          });
          CQ.audio.play(type === "coin" ? "coin.clink" : "ui.swoosh", { volume: 0.6, index: gone.length });
          const flights = list.map((it, i) =>
            CQ.anim(it.el, [{ translate: "0px 0px", opacity: 1 }, { translate: "0px -90px", opacity: 0 }], { duration: 380, delay: i * 40, easing: CQ.EASE.in, essential: true })
          );
          if (gone.length < need) return;
          done();
          Promise.all(flights).then(() => {
            glidePans(() => gone.forEach((it) => b.removeItem(it)));
            res();
          });
        };
        pool.forEach((it) => {
          const el = it.el;
          el.classList.add("p2-drag");
          el.setAttribute("role", "button");
          el.setAttribute("aria-label", name);
          el.tabIndex = lit.includes(it) ? 0 : -1;
          const tapped = () => off([it]);
          CQ.drag(el, {
            enabled: () => alive && !gone.includes(it),
            start: () => CQ.hand.stop(),
            tap: tapped,
            end: tapped, // (a press that moved or lasted: a tap all the same)
            key: tapped,
          });
        });
        lit.forEach((it) => it.el.classList.add("p2-take"));
        CQ.idle.arm(() => {
          if (!alive) return;
          CQ.hand.tapEach(lit.filter((it) => !gone.includes(it)).map((it) => CQ.camera.toScreen(b.itemCenter(it))));
        }, 6000);
      })
    );
  }
  // Both sides shared into two equal groups, each in a dashed box of its own (lilac, pink): the left pan,
  // then the right one (on rightWhen()). grouped(side): what comes once that pan is in its groups (its side
  // of the row), one after the other.
  async function makeGroups(rightWhen, grouped) {
    const b = CQ.balance;
    let done = Promise.resolve();
    for (const side of SIDES) {
      if (side !== SIDES[0]) await Promise.all([done, rightWhen ? Promise.all([rightWhen(), R.wait(450)]) : R.wait(900)]);
      CQ.audio.play("ui.swoosh");
      glidePans(() =>
        ["crown", "coin"].forEach((type) => {
          const list = onPan(side, type);
          list.forEach((it, i) => (it.grp = i < list.length / 2 ? "a" : "b"));
        })
      );
      setTimeout(() => b.p2 && b.groupBoxes(side), 420); // (round them once they have glided into their groups)
      if (grouped) done = R.wait(420).then(() => grouped(side));
    }
    await Promise.all([R.wait(500), done]);
  }
  // "Two crowns and three extra units. Let's form the equation." The child picks 2x + 3 = 19. "Drag 3 units
  // off both sides.": 3 coins off the left (the balance tips; 2x + 3 − 3 written), then 3 off the right (it
  // levels; = 19 − 3 written). "Two crowns balance 16 units.": 2x = 16. "Find the mass of each crown."
  // "Divide both sides into two equal groups.": 2x ÷ 2 = 16 ÷ 2; x = □ (6, 8, 16). The coins come back,
  // checked, then an 8-unit bar for each crown.
  async function runL8() {
    const L = LV().L8;
    const b = CQ.balance;
    const eb = CQ.eqBoard;
    const z = CQ.zippy;
    const a = L.pans.left.coins;
    const total = L.pans.right.coins;
    z.pose("curious");
    const t1 = CQ.T("l8a");
    const said1 = say("l8a", { advance: "auto" });
    await R.when(untilSaid(t1, "Two crowns"));
    glowCrown(true);
    look(crownEls);
    await R.when(untilSaid(t1, "three extra"));
    glowCrown(false);
    b.glowItems("left", (it) => it.type === "coin", true);
    look(itemEls("left"));
    await said1;
    b.clearGlow();
    look(null);
    z.pose("idle");
    await formEquation(L, ["l8HelpL", "l8HelpR", "l8HelpEq"]);
    // "Let's find the mass of each crown.": the crowns light, one after the other
    const tf = CQ.T("findEach");
    const saidF = say("findEach", { advance: "auto" });
    await R.when(untilSaid(tf, "each crown"));
    onPan("left", "crown").forEach((c, i) => setTimeout(() => c.el.isConnected && c.el.classList.add("glow"), i * 300));
    await saidF;
    glowCrown(false);
    // "There are three extra coins beside the crown. Let's remove them.": the three coins light
    const tx = CQ.T("l8Extra");
    const saidX = say("l8Extra", { advance: "auto" });
    await R.when(untilSaid(tx, "three extra"));
    b.glowItems("left", (it) => it.type === "coin", true);
    look(itemEls("left"));
    await saidX;
    b.clearGlow();
    look(null);
    // "Remove 3 coins from both sides."
    const t2 = CQ.T("l8b");
    const said2 = say("l8b", { advance: "auto", pause: 200 });
    await R.when(untilSaid(t2, "3 coins"));
    lastOf("left", "coin", a).forEach((it) => it.el.classList.add("glow"));
    await R.when(untilSaid(t2, "both sides"));
    lastOf("right", "coin", a).forEach((it) => it.el.classList.add("glow"));
    await said2;
    b.clearGlow();
    // the left side first: "Tap 3 coins on the left-hand side to remove them.", the other pan stepping back
    // and only the 3 coins to take off pulsing, never the crowns (review, 2026-12-22: "Crowns should not be
    // highlighted"); the balance tips, the left side of the row is written, its two that cancel struck
    say("l8bL", { advance: "none" });
    b.onlySide("left");
    await tapOff("left", "coin", lastOf("left", "coin", a));
    b.onlySide(null);
    b.evaluate();
    await R.when(eb.set(`2x + ${a} {{− ${a}}} = ${total} {{− ${a}}}`, { hold: ".eb-eq, .eb-r", each: 40 }));
    await R.when(eb.cancel("left"));
    // then the right: it levels, and the rest of the row is written
    say("l8bR", { advance: "none" });
    b.onlySide("right");
    await tapOff("right", "coin", lastOf("right", "coin", a));
    b.onlySide(null);
    b.evaluate();
    b.flashEmblem();
    CQ.audio.play("balance.level");
    await R.when(eb.writeHeld(40));
    await R.when(eb.cancel("right"));
    await R.wait(500);
    eb.unmark();
    // "Two crowns now balance 16 units.": 2x on "Two crowns", = 16 on "16 units"
    const left = total - a;
    const t3 = CQ.T("l8c");
    const said3 = say("l8c");
    const row2x = R.when(eb.set(`2x = ${left}`, { line: t3, parts: [{ cue: "Two crowns", text: "2x" }, { cue: `${left} units`, text: `= ${left}` }] }));
    await R.when(untilSaid(t3, "Two crowns"));
    glowCrown(true);
    await R.when(untilSaid(t3, `${left} units`));
    glowCrown(false);
    b.glowItems("right");
    await row2x;
    await said3;
    b.clearGlow();
    // "Divide both sides into two equal groups.": the left pan into its two groups (2x ÷ 2 written), then the
    // right pan (= 16 ÷ 2)
    const t5 = CQ.T("divideGroups");
    const said5 = say("divideGroups");
    await R.when(untilSaid(t5, "into two"));
    await makeGroups(
      () => untilSaid(t5, "equal groups"),
      (side) => (side === "left" ? R.when(eb.set(`2x {{÷ 2}} = ${left} {{÷ 2}}`, { hold: ".eb-eq, .eb-r" })) : R.when(eb.writeHeld()))
    );
    await said5;
    // x = □: "How much does each crown weigh?"
    say("howEach", { advance: "none" });
    await CQ.boardAsk("x = □", L.xChoices, L.crown, { final: true });
    await R.wait(900);
    // the groups end, the working closes, and the coins taken off come back: the balance as it was
    SIDES.forEach((side) => b.groupBoxes(side, false));
    glidePans(() => SIDES.forEach((side) => b.items[side].forEach((it) => (it.grp = null))));
    await R.when(eb.close());
    await R.wait(300);
    await coinsBack(a);
    b.setSign(eqText(L));
    // "Let's check our solution." "Replace x with 8 in the original equation."
    await say("l8e", { advance: "auto" });
    const crown = b.find("left", (it) => it.type === "crown");
    await checkRoutine(L, L.crown, { from: b.itemCenter(crown), line: "l8k", values: true });
    say("l8Give", { advance: "none" });
    askBars();
    const missed = await giveChecked(L, "l8Give");
    await swapAndCollect(L.crown, { oneOfTwo: true, sign: false });
    await secondCrown(L, L.crown, "l8Other", missed === 0);
  }
  // n coins come back onto each pan, popping in where they belong
  async function coinsBack(n) {
    const b = CQ.balance;
    const added = [];
    glidePans(() => SIDES.forEach((side) => {
      for (let i = 0; i < n; i++) added.push(b.addItem(side, { type: "coin", slot: "extra" }));
    }));
    CQ.hideNow(added.map((it) => it.el));
    added.forEach((it, i) =>
      setTimeout(() => {
        if (!it.el.isConnected) return;
        it.el.style.opacity = "";
        CQ.anim(it.el, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)" }], { duration: 320, easing: CQ.EASE.back, keep: false });
        CQ.audio.play("coin.clink", { volume: 0.5, index: i + 1 });
      }, 100 + i * 120)
    );
    b.evaluate();
    await R.wait(100 + added.length * 120 + 400);
  }

  // ------------------------------------------------------------------ the bars taken off (Level 6)
  // two small trays, one under each pan: a bar taken off rests on its tray at its size on the pan
  function makeTrays() {
    const b = CQ.balance;
    const w = 150;
    const h = (w * IMAGES.brickStand.h) / IMAGES.brickStand.w;
    const restY = CQ.L.PIVOT_Y + (822 - CQ.L.PIVOT_Y) * CQ.BAL.GROW; // where a bar rests on it (world y)
    const mk = (side) => {
      const x = b.panCenter(side).x;
      const t = CQ.el("div", "ledge tray " + side, CQ.world.drag);
      CQ.box(t, x - w / 2, restY - h * CQ.L.STAND_REST, w, h);
      t.rest = { x, y: restY };
      t.barW = barPx();
      CQ.anim(t, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 520, easing: CQ.EASE.out, keep: false });
      return t;
    };
    return { left: mk("left"), right: mk("right") };
  }
  // A bar on a pan cracks into smaller bars (23 into 8 and 15). Returns the new pan items. The parts come out
  // of the bar: they start together where it lay and slide apart to their places. when: what it waits for
  // before it cracks (the voice saying "into"); by default 0.7 s.
  async function splitBar(side, it, parts, when) {
    const b = CQ.balance;
    const c = b.itemCenter(it);
    const was = { x: it.x, y: it.y };
    it.el.classList.add("glow", "cracking");
    await R.when(when || R.wait(700));
    CQ.audio.play("bar.crack");
    CQ.fx.sparkle(CQ.world.fx, c.x, c.y, 14, 80);
    const at = b.items[side].indexOf(it);
    b.removeItem(it);
    const made = parts.map((p, i) => b.addItem(side, { type: "bar", value: p }, at + i));
    made.forEach((m) =>
      CQ.anim(m.el, [{ transform: `translate(${was.x - m.x}px, ${was.y - m.y}px) scale(.85)` }, { transform: "translate(0px, 0px) scale(1)" }], { duration: 760, easing: CQ.EASE.out, keep: false })
    );
    b.evaluate();
    await R.wait(760);
    return made;
  }
  // The child takes a bar of value v off each pan, one at a time, with the working in view: either can go
  // first; a bar leaves its pan as it is picked up (the balance tips, and levels when the other comes off);
  // wherever it is let go, it lands on the tray under its own pan. opts.off(side, n) runs as each one is let
  // go (n = 1, then 2), one after the other; opts.next(side) after the first.
  function takeOffEach(v, trays, opts) {
    const b = CQ.balance;
    const items = {};
    ["left", "right"].forEach((s) => (items[s] = b.items[s].find((x) => x.type === "bar" && x.value === v && !x.ghost)));
    const numPx = panNumPx(items.left);
    const bar = () => {
      const f = CQ.barFlyer(v, barPx());
      f.style.fontSize = numPx + "px";
      return f;
    };
    const restPt = (s) => ({ x: trays[s].rest.x, y: trays[s].rest.y - (barPx() * IMAGES.bar.h) / IMAGES.bar.w / 2 });
    const onPanNow = (s) => !items[s].lifted;
    const demo = () => {
      const s = ["left", "right"].find(onPanNow);
      if (s) CQ.hand.drag(CQ.camera.toScreen(b.itemCenter(items[s])), CQ.camera.toScreen(restPt(s)), 1);
    };
    ["left", "right"].forEach((s) => {
      items[s].el.classList.add("draggable", "glow", "soft");
      trays[s].classList.add("active");
      trays[s].numPx = numPx;
    });
    CQ.idle.arm(demo, 7000);
    const demoTimer = setTimeout(demo, 600);
    return R.when(
      new Promise((res) => {
        let held = null; // the bar being carried: { s, proxy, grab }
        let n = 0;
        let chain = Promise.resolve();
        const lift = (s, pt) => {
          const it = items[s];
          clearTimeout(demoTimer);
          CQ.hand.stop();
          CQ.idle.disarm();
          const c = b.itemCenter(it);
          const proxy = bar();
          proxy.classList.add("flyer");
          CQ.world.drag.appendChild(proxy);
          CQ.pos(proxy, c.x, c.y);
          proxy.style.transform = "translate(-50%,-50%)";
          held = { s, proxy, grab: pt ? { dx: c.x - pt.x, dy: c.y - pt.y } : { dx: 0, dy: 0 } };
          it.lifted = true;
          const list = b.items[s];
          list.splice(list.indexOf(it), 1);
          b.layout(s);
          CQ.hideNow(it.el);
          b.evaluate();
          CQ.audio.play("bar.pick");
        };
        const place = () => {
          if (!held) return;
          const { s, proxy } = held;
          held = null;
          items[s].el.remove();
          const from = { x: parseFloat(proxy.style.left), y: parseFloat(proxy.style.top) };
          proxy.remove();
          const k = ++n;
          const o = s === "left" ? "right" : "left";
          if (k === 1) items[o].el.classList.remove("soft");
          const fl = bar();
          const landed = CQ.fly(CQ.world.drag, fl, from, restPt(s), { duration: 560, arc: -70, remove: false }).then(() => {
            fl.classList.remove("flyer");
            fl.classList.add("ledge-bar");
            CQ.pos(fl, restPt(s).x, restPt(s).y);
            fl.style.transform = "translate(-50%,-50%)";
            trays[s].bar = fl;
            trays[s].classList.remove("active");
            CQ.audio.play("bar.place");
          });
          chain = chain
            .then(() => opts.off && opts.off(s, k))
            .then(() => landed)
            .then(() => {
              if (k === 2) return res();
              if (!onPanNow(o)) return;
              if (opts.next) opts.next(o);
              CQ.idle.arm(demo, 7000);
            })
            .catch(() => {});
        };
        ["left", "right"].forEach((s) => {
          const it = items[s];
          CQ.drag(it.el, {
            enabled: () => !held && onPanNow(s),
            start: (pt) => lift(s, CQ.camera.toWorld(pt)),
            move: (pt) => {
              if (!held || held.s !== s) return;
              const w = CQ.camera.toWorld(pt);
              CQ.pos(held.proxy, w.x + held.grab.dx, w.y + held.grab.dy);
            },
            end: () => {
              if (held && held.s === s) place();
            },
            tap: () => {
              if (held && held.s === s) place();
            },
            key: () => {
              if (!held && onPanNow(s)) lift(s, null);
              if (held && held.s === s) place();
            },
          });
          it.el.tabIndex = 0;
          it.el.setAttribute("role", "button");
          it.el.setAttribute("aria-label", CQ.fmt(C().ui.goldBarOff, { v, side: C().ui.sides[s] || s }));
        });
      })
    );
  }
  // The bars are off: the trays go, with the bars on them (where they lay is kept, for the check).
  function hideTrays(trays) {
    return Promise.all(
      ["left", "right"].map((s) => {
        const t = trays[s];
        t.from = { x: parseFloat(t.bar.style.left), y: parseFloat(t.bar.style.top) };
        const fade = (e) => CQ.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: CQ.EASE.in });
        return Promise.all([fade(t), fade(t.bar)]).then(() => {
          t.bar.remove();
          t.bar = null;
          t.remove();
        });
      })
    );
  }
  // For the check, the two bars come back where they lay and go back onto their pans; the right pan's bars
  // join back into one bar.
  async function putBack(trays, v, merged) {
    const b = CQ.balance;
    const moves = ["left", "right"].map((side) => {
      const t = trays[side];
      const fl = CQ.barFlyer(v, t.barW);
      fl.style.fontSize = t.numPx + "px";
      const to = b.panCenter(side);
      const flight = CQ.fly(CQ.world.drag, fl, t.from, { x: to.x + (side === "left" ? 80 : -80), y: to.y }, { duration: 850, arc: -160 });
      CQ.anim(fl, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, keep: false });
      return flight;
    });
    CQ.audio.play("ui.swoosh");
    await R.when(Promise.all(moves));
    b.addItem("left", { type: "bar", value: v, slot: "extra" });
    b.addItem("right", { type: "bar", value: v }, 0);
    b.evaluate();
    CQ.audio.play("bar.place");
    await R.wait(500);
    CQ.audio.play("bar.merge");
    const c = b.panCenter("right");
    CQ.fx.sparkle(CQ.world.fx, c.x, c.y - 30, 12, 90);
    b.setPan("right", [{ type: "bar", value: merged, w: 170 }]);
    b.evaluate();
    await R.wait(600);
  }

  // ------------------------------------------------------------------ FINALE
  // Only the jungle and Zippy dancing (js/activities.js): "Quest complete! All crowns collected!"
  async function runFinale() {
    CQ.track("game_complete", {});
    await CQ.activityFinale();
  }

  const G = () => CQ.golden;
  const STEPS = {
    intro: runIntro,
    L1: () => runSwapLevel("L1"),
    L2: () => runSwapLevel("L2"),
    L3: () => runSwapLevel("L3"),
    L4a: runL4a,
    L4c: runL4c,
    L4g: runL4g,
    L5: runL5,
    L6: runL6,
    L7: runL7,
    L8: runL8,
    S1: () => G().s1(),
    S2: () => G().s2(),
    S3: () => G().s3(),
    P: () => G().practice(CQ.store.get("practiceAt", 0) || 0),
    R: () => G().recap(),
    W1: () => G().word("W1"),
    W2: () => G().word("W2"),
    W3: () => G().word("W3"),
    finale: runFinale,
  };
  CQ.flow.ORDER = ORDER;
})();
