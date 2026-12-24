/*
 * Swappy's Golden Swap (from Zippy's Crown Quest): boot + title screen.
 * Chapter links (handy for teachers): index.html#L5 makes Start begin at that checkpoint
 * (intro, L1–L3, L4a, L4c, L4g, L5–L8, S1–S3 for solving without the balance, P for the practice
 * equations, R for the recap, W1–W3 for the word problems, finale, and cannon for Cannon Quest, the game
 * after it: js/cannon.js). ?cp=L5 does the same when opened locally; ?cannon=0 leaves Cannon Quest out.
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const C = () => window.CONTENT;
  const params = new URLSearchParams(location.search);
  const linkCp = () => {
    const h = (location.hash || "").replace(/^#/, "");
    const cp = params.get("cp") || h;
    return CQ.flow.ORDER.includes(cp) || cp === "cannon" ? cp : null; // (cannon: Cannon Quest, js/cannon.js)
  };

  // ------------------------------------------------------------------ the title screen
  // The start screen as designed (2026-12-18; its pieces are cut from the sheet "start screen.png" by
  // tools/make_start.py): the jungle valley with its waterfall between two stone pillars, Zippy on his
  // vine, the golden scale on its mossy stone with the gold bar and the crown on its pans, the gorilla
  // leaning on his ledge, the title sign, and the green play button set in the stone.
  // It opens like a film, in about 5 seconds: out of the dark the camera glides back into the valley (a
  // deep "boom"), Zippy swings in on his vine ("wheee!"), the gold bar drops onto the left pan and the
  // scale tips, the crown drops onto the right pan and the scale comes level again (the golden swap: the
  // same mass on both sides), the gorilla rises behind his ledge, slams his hands down on it and ROARS
  // (the screen shakes, leaves fall), the title sign slams in, and the play button pops up. Afterwards the
  // scene stays alive: it turns gently in 3D (on its own and with the mouse: the valley far off, the
  // stones and the characters nearer, the sign nearer still, the leaves at the corners nearest), Zippy
  // swings on his vine, the gorilla breathes, the waterfall runs, the crown's glow turns and it glints,
  // the leaves sway, fireflies drift and a shine runs over the sign. A tap during the opening skips to its
  // end. With Reduced motion there is no film and nothing loops.
  // It has its own sound (asked 2026-12-24: "Change the title screen and add sound"; before, 2026-11-09, no
  // music here): the intro's music, which goes on into the intro at Play, and the night behind it, under the
  // opening's sounds. See sound and askSound for browsers that let sound start only at a tap.
  // Each piece is where the design has it: IMAGES.t* (x, y: its top-left in the design's px, 1672 x 941).
  // The play button (or Enter) starts the game afresh from the intro (a chapter link like #L5 starts at
  // that chapter instead). Saved progress and the "first time" hints are reset; settings are kept.
  const TITLE = { P: 1400, ox: 960, oy: 486, zoom: 1.04 }; // the perspective (px), its vanishing point, and a touch of zoom so the edges never show as the scene turns
  const DEPTH = { scene: 40, air: 70, sign: 110, near: 170 }; // how far in front of the valley each layer stands (px)
  const K = () => CQ.W / IMAGES.tPlate.w; // design px -> stage px
  const st = (x, y) => ({ x: x * K(), y: y * K() });
  // where a point of the design is seen on the stage at rest (the camera's touch of zoom included)
  const view = (x, y) => ({ x: TITLE.ox + (x * K() - TITLE.ox) * TITLE.zoom, y: TITLE.oy + (y * K() - TITLE.oy) * TITLE.zoom });
  // On the design (its px), measured on the pieces (tools/make_start.py places them):
  const VINE_TOP = { x: 191, y: 0 }; // the top of Zippy's vine: he swings from it
  // the scale: the pin its beam turns on, the beam's two ends that the pans hang from, and how far (deg)
  // the gold bar alone tips it
  const BALANCE = { pin: { x: 813, y: 364 }, hooks: [{ x: 640, y: 398 }, { x: 986, y: 398 }], tip: 7 };
  // the ledge's top edge, left to right (the gorilla rises from behind it), and his hands on it
  const LEDGE_TOP = [[1060, 745], [1153, 743], [1243, 726], [1303, 717], [1393, 714], [1483, 708], [1573, 697], [1672, 695]];
  const HANDS = [{ x: 1253, y: 712 }, { x: 1518, y: 712 }];
  // the leaves that sway, each about where it is fixed
  const SWAY = { tSprig1: "50% 100%", tSprig3: "50% 100%", tSprig2: "50% 100%", tBranchL: "0% 75%", tBranchR: "70% 0%", tBushL: "0% 100%", tBushR: "100% 100%" };
  // Play: when each part of the absorb happens (ms after the button springs back up from the press; see go)
  const TL = {
    up: 170, // the button has sprung up, glowing
    wind: 290, // it has wound back a little, ready to spin
    gone: 850, // it has spun away into its own centre (the sound's "gulp": GULP in js/audio.js, 'title.absorb')
    drain: 760, // the dark has come in from the edges to the button
    dusk: 520, // the rest of the light goes, over duskFor ms: then the screen is dark, and the game begins under it
    duskFor: 420,
    wink: 830, // the last glint
  };

  // the speaker (askSound), crossed out: a tap turns the sound on
  const SPEAKER =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18.5h7.5L25 10v28l-9.5-8.5H8z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M32 19l9 10M41 19l-9 10" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg>';

  CQ.title = {
    // Only the start screen and the play button: no other words.
    build(root) {
      this.root = root;
      root.innerHTML = "";
      root.setAttribute("aria-label", C().title.name);
      document.documentElement.classList.add("on-title"); // the bands round the stage show the start screen
      this.gen = 0;
      this.timers = [];
      this.anims = [];
      this.played = false;
      this.cam = CQ.el("div", "t-cam", root); // the camera's move in the opening (and its touch of zoom)
      this.drift = CQ.el("div", "t-drift", this.cam); // its slow turn afterwards
      this.tilt = CQ.el("div", "t-tilt", this.drift); // and its turn with the mouse
      // each layer stands z px in front of the valley, drawn so that, seen through the perspective, it is
      // exactly where the design has it at rest
      const layer = (cls, z) => {
        const el = CQ.el("div", "t-layer " + cls, this.tilt);
        if (z) el.style.transform = `translateZ(${z}px) scale(${((TITLE.P - z) / TITLE.P).toFixed(4)})`;
        return el;
      };
      // a piece where the design has it (in a parent whose top-left is at ox, oy on the design)
      const put = (key, cls, parent, ox = 0, oy = 0) => {
        const im = IMAGES[key];
        const wrap = CQ.el("div", "t-piece " + cls, parent);
        CQ.box(wrap, (im.x - ox) * K(), (im.y - oy) * K(), im.w * K(), im.h * K());
        CQ.img(key, "", wrap);
        return wrap;
      };
      let swayed = 0;
      const sway = (key, parent) => {
        const el = put(key, "t-sway", parent);
        el.style.transformOrigin = SWAY[key];
        el.style.animationDuration = (4.2 + (swayed % 3) * 0.8).toFixed(1) + "s";
        el.style.animationDelay = (-1.7 * swayed++).toFixed(1) + "s";
        return el;
      };
      // the valley, and its waterfall running (bands of light slide down its water, under its mask)
      const valley = layer("t-card", 0);
      CQ.img("tPlate", "t-plate", valley);
      const f = IMAGES.tFalls;
      const falls = CQ.box(CQ.el("div", "t-falls", valley), f.x * K(), f.y * K(), f.w * K(), f.h * K());
      falls.style.setProperty("--mask", `url(${f.src})`);
      CQ.el("div", "t-flow", falls);
      CQ.el("div", "t-flow b", falls);
      // the stones, the scale and the characters, a little in front of the valley
      const scene = layer("t-scene", DEPTH.scene);
      put("tPedestal", "", scene);
      // the scale: its beam turns on its pin, and its pans hang from the beam's ends, the gold bar on the
      // left one and the crown on the right one (its post is drawn over the beam's foot, under the hub)
      this.beam = put("tBeam", "t-beam", scene);
      const pin = st(BALANCE.pin.x - IMAGES.tBeam.x, BALANCE.pin.y - IMAGES.tBeam.y);
      this.beam.style.transformOrigin = `${pin.x.toFixed(1)}px ${pin.y.toFixed(1)}px`;
      put("tPost", "", scene);
      this.pans = [put("tPanL", "t-pan", scene), put("tPanR", "t-pan", scene)];
      const pl = IMAGES.tPanL;
      const pr = IMAGES.tPanR;
      const cr = IMAGES.tCrown;
      // the crown's golden glow, behind its pan
      this.glow = CQ.pos(CQ.el("div", "t-glow"), (cr.x + cr.w / 2 - pr.x) * K(), (cr.y + cr.h * 0.5 - pr.y) * K());
      this.pans[1].prepend(this.glow);
      CQ.el("div", "t-rays", this.glow);
      CQ.el("div", "t-shine", this.glow);
      this.bar = put("tBar", "t-bar", this.pans[0], pl.x, pl.y);
      this.crown = put("tCrown", "t-crown", this.pans[1], pr.x, pr.y);
      put("tLedge", "", scene);
      ["tSprig1", "tSprig3", "tSprig2"].forEach((k) => sway(k, scene));
      // the gorilla leans on his ledge, his hands on it (his bay: in the opening he rises from behind it)
      this.bay = CQ.el("div", "t-bay", scene);
      this.grumble = put("tGrumble", "t-grumble", this.bay);
      // Zippy hangs from his vine, and swings from its top
      this.zippy = put("tZippy", "t-zippy", scene);
      const top = st(VINE_TOP.x - IMAGES.tZippy.x, VINE_TOP.y - IMAGES.tZippy.y);
      this.zippy.style.transformOrigin = `${top.x.toFixed(1)}px ${top.y.toFixed(1)}px`;
      // fireflies drift in the air in front of them
      const air = layer("t-air", DEPTH.air);
      for (let i = 0; i < 16; i++) {
        const fl = CQ.el("div", "t-fly", air);
        CQ.pos(fl, 120 + ((i * 457) % 1700), 160 + ((i * 263) % 760));
        fl.style.animationDuration = (5 + (i % 5) * 1.3).toFixed(1) + "s";
        fl.style.animationDelay = (-(i * 0.9) % 7).toFixed(1) + "s";
      }
      // the title sign in front, and the leaves at the corners nearest of all
      this.sign = put("tLogo", "t-logo", layer("t-front", DEPTH.sign));
      this.sign.style.setProperty("--shape", `url(${IMAGES.tLogoMask.src})`); // the shine runs over the sign only (its shape: a data: URL, so it works opened from disk too)
      const near = layer("t-near", DEPTH.near);
      ["tBranchL", "tBranchR", "tBushL", "tBushR"].forEach((k) => sway(k, near));
      this.fx = CQ.el("div", "t-fx", root); // sparkles, dust, the roar (flat, over the scene)
      this.black = CQ.el("div", "t-black", root); // the opening starts in the dark
      // the play button: the green one in the stone, flat over the scene, where the camera shows it
      const p = IMAGES.tPlay;
      const at = view(p.x, p.y);
      const w = p.w * K() * TITLE.zoom;
      const h = p.h * K() * TITLE.zoom;
      this.playAt = { x: at.x + w / 2, y: at.y + h / 2 };
      this.startBtn = CQ.button(
        "start-btn",
        `<img src="${p.src}" alt="" draggable="false">`,
        C().title.start, // read by screen readers only
        root,
        () => this.go(linkCp() || "intro", { reset: true })
      );
      CQ.box(this.startBtn, at.x, at.y, w, h);
      this.startBtn.classList.add("t-hidden");
      // the speaker, top right: only there while the browser keeps the sound back (askSound)
      this.soundBtn = CQ.button("t-sound off", SPEAKER, CQ.T("titleSound"), root, () => this.sound());
      // the scene turns a little with the mouse, as if seen from where it points
      root.addEventListener("pointermove", (e) => {
        if (CQ.motion.reduced || document.documentElement.classList.contains("lite")) return;
        const q = CQ.stage.toStage(e.clientX, e.clientY);
        const nx = Math.max(-1, Math.min(1, q.x / 960 - 1));
        const ny = Math.max(-1, Math.min(1, q.y / 540 - 1));
        this.tilt.style.transform = `rotateY(${(nx * 1.8).toFixed(2)}deg) rotateX(${(-ny * 1.2).toFixed(2)}deg)`;
      });
      // a tap during the opening skips to its end (but the tap that turns the sound on: the opening goes on,
      // with its sounds)
      root.addEventListener("pointerdown", (e) => {
        if (this.playing && !this.asking && !e.target.closest(".start-btn")) this.finish();
      });
      // the first tap anywhere turns the sound on, if the browser waits for one (the end of a touch and a
      // click are what it takes for a tap; the play button's own tap starts the game, sound and all)
      const wake = (e) => {
        if (this.asking && !e.target.closest(".start-btn")) this.sound();
      };
      root.addEventListener("touchend", wake);
      root.addEventListener("click", wake);
      // Enter or Space does the same, then presses the play button (the keyboard's way in)
      this.onKey = (e) => {
        if ((e.key !== "Enter" && e.key !== " ") || this.going || (CQ.pauser && CQ.pauser.count)) return;
        e.preventDefault();
        if (this.playing && this.asking) this.sound();
        else if (this.playing) this.finish();
        else if (!this.startBtn.classList.contains("t-hidden")) this.startBtn.click();
      };
      window.addEventListener("keydown", this.onKey);
      root.classList.add("t-waiting"); // before the opening: the pieces wait, unseen, in the dark
    },
    // The start screen's sound: the intro's music and the night. The opening's sounds play over them.
    sound() {
      if (this.sounding || this.going) return;
      this.sounding = true;
      this.askSound(false);
      CQ.audio.init();
      CQ.settings.apply();
      CQ.audio.music("title");
      CQ.audio.ambience(true);
    },
    // Most browsers let a page make a sound only once it has been tapped. Until then the opening plays
    // without its sounds, and a small speaker, crossed out, shows that a tap turns them on.
    askSound(on) {
      const set = CQ.settings.data;
      this.asking = on && !this.sounding && !this.going && (set.music !== false || set.sfx !== false);
      this.soundBtn.classList.toggle("off", !this.asking);
    },
    // While the rest of the pictures load behind the title, a slim golden bar at its foot fills up.
    progress(p) {
      if (!this.root) return;
      if (!this.loadBar) {
        // (its own name: this.bar is the gold bar on the scale)
        this.loadBar = CQ.el("div", "title-load", this.root, '<div class="tl-fill"></div>');
        this.loadBar.style.left = this.playAt.x.toFixed(1) + "px"; // (under the play button)
      }
      this.loadBar.firstChild.style.width = Math.round(p * 100) + "%";
      this.loadBar.classList.toggle("done", p >= 1);
    },
    // Where to put an effect: a point on a piece (fx, fy: 0..1 across and down it), as seen on the stage
    at(key, fx, fy) {
      const im = IMAGES[key];
      return view(im.x + im.w * fx, im.y + im.h * fy);
    },
    // One of the opening's animations (on the browser's clock): it holds its end until the opening is
    // over, and finish() takes them all away, so everything is then where the design has it.
    run(el, kf, o) {
      const a = el.animate(kf, Object.assign({ fill: "both", easing: "linear" }, o));
      this.anims.push(a);
      return a;
    },
    // The opening: about 5 seconds, then the title and the play button. Each step at its time (ms).
    play() {
      if (this.played) return;
      this.played = true;
      const gen = ++this.gen;
      this.root.classList.remove("t-waiting");
      if (CQ.motion.reduced) return this.finish(); // no film: straight to the title
      this.playing = true;
      this.root.classList.add("t-opening");
      const at = (ms, fn) => this.timers.push(setTimeout(() => gen === this.gen && fn(), ms));
      const sfx = (name, o) => CQ.audio.play(name, o);
      const A = (el, kf, o) => this.run(el, kf, o);
      const Z = TITLE.zoom;
      // 0 s: out of the dark, the camera glides back from close up into the valley
      sfx("title.boom", { volume: 0.9 });
      A(this.black, [{ opacity: 1 }, { opacity: 0 }], { duration: 1100, easing: "ease-out" });
      A(this.cam, [{ transform: `translateZ(420px) rotateX(8deg) rotateY(-10deg) scale(${Z})` }, { transform: `translateZ(0) rotateX(0) rotateY(0) scale(${Z})` }], {
        duration: 2600,
        easing: "cubic-bezier(.16,1,.3,1)",
      });
      // 0.3 s: Zippy swings in on his vine from the left (out of sight, up high), and swings on it, less
      // and less (a pendulum: slow at each end of a swing, fast through the middle)
      const swing = "cubic-bezier(.37,0,.63,1)";
      A(this.zippy, [
        { transform: "rotate(72deg)", easing: swing },
        { transform: "rotate(-14deg)", offset: 0.42, easing: swing },
        { transform: "rotate(6deg)", offset: 0.66, easing: swing },
        { transform: "rotate(-2.5deg)", offset: 0.85, easing: swing },
        { transform: "rotate(0deg)" },
      ], { duration: 1800, delay: 300 });
      at(350, () => sfx("zippy.whee"));
      at(1350, () => sfx("zippy.laugh", { volume: 0.7 }));
      // 1.3 s: the gold bar drops onto the left pan, and the scale tips: that side goes down
      A(this.bar, [{ transform: "translateY(-680px)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: "translateY(0)", opacity: 1 }], {
        duration: 460,
        delay: 1300,
        easing: CQ.EASE.in,
      });
      at(1760, () => {
        sfx("bar.place");
        sfx("balance.creak", { volume: 0.6 });
        this.tip(0, -BALANCE.tip, 800);
        const b = this.at("tBar", 0.5, 0.9);
        CQ.fx.dust(this.fx, b.x, b.y, 4);
      });
      // 2.2 s: the crown drops onto the right pan, and the scale comes level again: the same mass on both
      // sides. Its glow comes up as it lands.
      A(this.crown, [{ transform: "translateY(-760px) rotate(-10deg)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: "translateY(0) rotate(0deg)", opacity: 1 }], {
        duration: 480,
        delay: 2200,
        easing: CQ.EASE.in,
      });
      A(this.glow, [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 900, delay: 2680, easing: CQ.EASE.out });
      at(2680, () => {
        sfx("bar.place", { volume: 0.6 });
        sfx("crown.sparkle");
        this.tip(-BALANCE.tip, 0, 1100);
        const c = this.at("tCrown", 0.5, 0.45);
        CQ.fx.sparkle(this.fx, c.x, c.y, 14, 120);
      });
      at(3150, () => {
        sfx("balance.level");
        const c = this.at("tCrown", 0.5, 0.55);
        CQ.fx.ring(this.fx, c.x, c.y, "#ffd84d");
      });
      // 2.9 s: the gorilla rises from behind his ledge, slams his hands down on it, and at 3.6 s he ROARS
      this.bay.style.clipPath = this.ledgeClip();
      const below = (LEDGE_TOP[0][1] - IMAGES.tGrumble.y) * K(); // (from there the top of his head is under the ledge's edge)
      A(this.grumble, [{ transform: `translateY(${below.toFixed(0)}px)` }, { transform: "translateY(0)" }], { duration: 520, delay: 2900, easing: CQ.EASE.out });
      at(2900, () => sfx("ui.swoosh", { volume: 0.7 }));
      at(3420, () => {
        this.bay.style.clipPath = ""; // his hands come down on the ledge, in front of it
        A(this.grumble, [{ transform: "scale(1.04, .95)" }, { transform: "scale(1)" }], { duration: 280, easing: CQ.EASE.out });
        sfx("grumble.stomp");
        this.shake(8, 300);
        HANDS.forEach((q) => {
          const d = view(q.x, q.y);
          CQ.fx.dust(this.fx, d.x, d.y, 5);
        });
      });
      at(3600, () => this.roar());
      // 4.2 s: the title sign slams in
      A(this.sign, [
        { transform: "translateZ(500px) scale(2.2) rotateX(-30deg)", opacity: 0 },
        { transform: "translateZ(0) scale(.94) rotateX(0)", opacity: 1, offset: 0.6 },
        { transform: "scale(1.04)", offset: 0.8 },
        { transform: "scale(1)", opacity: 1 },
      ], { duration: 700, delay: 4200, easing: "cubic-bezier(.3,.6,.4,1)" });
      at(4620, () => {
        const s = this.at("tLogo", 0.5, 0.5);
        sfx("title.boom", { volume: 0.7 });
        sfx("name.burst", { volume: 0.6 });
        this.shake(10, 380);
        CQ.fx.sparkle(this.fx, s.x, s.y, 22, 330);
        CQ.fx.dust(this.fx, s.x - 300, s.y + 140, 7);
        CQ.fx.dust(this.fx, s.x + 300, s.y + 140, 7);
      });
      // 4.8 s: the play button pops up, and the scene settles into its idle life
      at(4800, () => this.showPlay(true));
      at(5300, () => this.finish());
    },
    // The scale tips from one angle to another (deg; + is its right side down) and settles, swinging past
    // it a little: its beam turns on its pin, and the pans, which hang from the beam's ends, go down and up
    // with them, upright. One curve for the three, so they keep together.
    tip(from, to, ms) {
      const pin = st(BALANCE.pin.x, BALANCE.pin.y);
      const arms = BALANCE.hooks.map((q) => ({ x: q.x * K() - pin.x, y: q.y * K() - pin.y }));
      const N = 24;
      const beam = [];
      const pans = [[], []];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const deg = i === N ? to : to + (from - to) * Math.exp(-4.6 * u) * Math.cos(2.2 * Math.PI * u);
        const r = (deg * Math.PI) / 180;
        const c = Math.cos(r);
        const s = Math.sin(r);
        beam.push({ transform: `rotate(${deg.toFixed(3)}deg)` });
        arms.forEach((v, k) => pans[k].push({ transform: `translate(${(v.x * c - v.y * s - v.x).toFixed(2)}px, ${(v.x * s + v.y * c - v.y).toFixed(2)}px)` }));
      }
      this.run(this.beam, beam, { duration: ms });
      this.pans.forEach((el, k) => this.run(el, pans[k], { duration: ms }));
    },
    // the gorilla's bay, clipped at the ledge's top edge: he is seen only above it
    ledgeClip() {
      const pts = LEDGE_TOP.map(([x, y]) => st(x, y));
      const last = pts[pts.length - 1];
      return `polygon(${pts[0].x.toFixed(1)}px 0, ${CQ.W}px 0, ${CQ.W}px ${last.y.toFixed(1)}px, ` + pts.slice().reverse().map((q) => `${q.x.toFixed(1)}px ${q.y.toFixed(1)}px`).join(", ") + ")";
    },
    // The gorilla's roar: he swells, the screen shakes, rings burst from his mouth, leaves fall.
    // No "ROAR!" word on screen: only the monster roars (2026-11-20).
    roar() {
      CQ.audio.play("grumble.roar", { volume: 1 });
      this.run(this.grumble, [{ transform: "scale(1)" }, { transform: "scale(1.1) rotate(-2deg)", offset: 0.25 }, { transform: "scale(1.07) rotate(2deg)", offset: 0.55 }, { transform: "scale(1)" }], {
        duration: 900,
      });
      this.shake(16, 800);
      const m = this.at("tGrumble", 0.54, 0.59); // his mouth
      [0, 160, 320].forEach((d) => this.timers.push(setTimeout(() => this.ring(m.x, m.y), d)));
      for (let i = 0; i < 12; i++) this.leaf(160 + i * 140 + Math.random() * 80, -20 - Math.random() * 60, i * 60);
    },
    ring(x, y) {
      const r = CQ.el("div", "t-ring", this.fx);
      CQ.pos(r, x, y);
      CQ.anim(r, [{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0.9 }, { transform: "translate(-50%,-50%) scale(3.2)", opacity: 0 }], { duration: 750, easing: "ease-out", keep: false, essential: true }).then(() => r.remove());
    },
    leaf(x, y, delay) {
      const l = CQ.el("div", "t-leaf", this.fx);
      CQ.pos(l, x, y);
      const dx = CQ.rand(-160, 160);
      const fall = CQ.rand(520, 880);
      const spin = CQ.rand(-260, 260);
      CQ.anim(
        l,
        [
          { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 0 },
          { transform: `translate(-50%,-50%) translate(${dx * 0.4}px, ${fall * 0.3}px) rotate(${spin * 0.4}deg)`, opacity: 1, offset: 0.25 },
          { transform: `translate(-50%,-50%) translate(${dx}px, ${fall}px) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: CQ.rand(1800, 2600), delay, easing: "ease-in", keep: false, essential: true }
      ).then(() => l.remove());
    },
    shake(power, ms) {
      if (CQ.motion.reduced) return;
      const kf = [];
      for (let i = 0; i <= 12; i++) {
        const f = (1 - i / 12) * power;
        kf.push({ transform: `translate(${CQ.rand(-f, f).toFixed(1)}px, ${CQ.rand(-f, f).toFixed(1)}px)` });
      }
      kf[12] = { transform: "translate(0, 0)" };
      CQ.anim(this.root, kf, { duration: ms, easing: "linear", keep: false, essential: true });
    },
    showPlay(pop) {
      const b = this.startBtn;
      if (!b.classList.contains("t-hidden")) return;
      b.classList.remove("t-hidden");
      if (!pop) return;
      CQ.audio.play("ui.pop");
      CQ.anim(b, [{ transform: "scale(0) rotate(-20deg)" }, { transform: "scale(1.18) rotate(4deg)", offset: 0.6 }, { transform: "scale(.94) rotate(-2deg)", offset: 0.8 }, { transform: "scale(1) rotate(0)" }], {
        duration: 600,
        easing: "ease-out",
        keep: false,
        essential: true,
      });
      CQ.fx.sparkle(this.fx, this.playAt.x, this.playAt.y, 10, 130);
    },
    // The end of the opening (also straight away on a tap during it, or with Reduced motion): every piece
    // where the design has it, the play button shown, and the idle life begins (the music goes on).
    finish() {
      if (this.done) return;
      this.done = true;
      this.playing = false;
      this.gen++;
      this.timers.forEach(clearTimeout);
      this.timers = [];
      this.anims.forEach((a) => a.cancel());
      this.anims = [];
      this.bay.style.clipPath = "";
      this.black.classList.add("gone");
      this.root.classList.remove("t-opening", "t-waiting");
      this.root.classList.add("t-idle");
      this.showPlay(false);
      clearInterval(this.sparkle);
      this.sparkle = setInterval(() => {
        if (document.hidden || CQ.motion.reduced) return; // (with Reduced motion, from the start or from the pause menu, it keeps still)
        const c = this.at("tCrown", 0.5, 0.4);
        CQ.fx.sparkle(this.fx, c.x + CQ.rand(-80, 80), c.y, 3, 40); // the crown glints
      }, 1500);
    },
    // The play button starts the game: it is pressed in, then it ABSORBS the title (asked 2026-11-17:
    // "when i click on the play button then its absorb then smoothly transition to the game screen").
    // It springs up glowing while the light of the scene is drawn into it (golden motes and leaves
    // spiral in, rings of light close in, the dark comes in from the edges), winds back a little, then
    // spins away into its own centre with a soft "gulp" and a last glint. The screen is then dark: the
    // dark the game's first scene starts from (Grumble snoring in the night). The game begins under that
    // dark and the title melts away into it, so there is no cut and no bright flash on the way.
    // (Only transform and opacity move, each on the browser's clock; with Reduced motion the title only
    // fades into that dark.) opts.reset: forget saved progress and which hints have been seen.
    async go(cp, opts) {
      if (this.going) return;
      this.going = true;
      this.askSound(false);
      if (CQ.cannon) CQ.cannon.play(); // (inside the tap: Cannon Quest's sound opens too, js/cannon.js)
      window.removeEventListener("keydown", this.onKey);
      if (opts && opts.reset) ["progress", "practiceAt", "blankDemoSeen"].forEach((k) => CQ.store.remove(k));
      CQ.audio.init();
      CQ.settings.apply();
      CQ.screen.fullscreen(); // phones and tablets: the whole screen, held sideways
      const b = this.startBtn;
      const s = scaleOf(b); // (where its pulse has it now, so the press starts there, without a jump)
      b.style.transformOrigin = b.firstChild.style.transformOrigin = "50% 50%"; // it turns and shrinks about its middle
      b.classList.add("t-going"); // (its pulse stops)
      CQ.audio.play("ui.tap"); // the "tok" of the press
      if (!CQ.motion.reduced) await CQ.anim(b, [{ transform: `scale(${s})` }, { transform: "scale(.86)" }], { duration: 130, easing: CQ.EASE.out, essential: true });
      if (CQ.ready) {
        // the rest of the pictures are still on their way: the play button waits, gently, until they are in
        b.classList.add("waiting");
        if (!CQ.motion.reduced) CQ.anim(b, [{ transform: "scale(.86)" }, { transform: "scale(1)" }], { duration: 300, easing: CQ.EASE.out, essential: true });
        await CQ.ready;
        b.classList.remove("waiting");
      }
      await this.absorb(); // ...until the screen is dark
      // under the dark the game begins (and the bands round the stage show its jungle from now on)...
      document.documentElement.classList.remove("on-title");
      CQ.flow.chapter(cp, { noVeil: true });
      await CQ.sleep(90); // (its first picture is drawn)
      // ...and the title melts away into it (the bands round the stage with it)
      this.root.classList.add("t-leaving"); // (taps go to the game now)
      CQ.screen.shade("title", false);
      await CQ.anim(this.root, [{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: CQ.EASE.inOut, essential: true });
      this.close();
    },
    // The absorb (see go). Resolves once the screen is dark.
    absorb() {
      const root = this.root;
      const b = this.startBtn;
      const P = this.playPoint();
      const anims = (this.absorbAnims = []);
      const run = (el, kf, o) => {
        const a = el.animate(kf, Object.assign({ fill: "both", easing: "linear" }, o));
        anims.push(a);
        return a;
      };
      // under the button: the dark coming in, the glow it gathers, the rings closing in; over it: what it
      // draws in, and its last glint
      const under = CQ.el("div", "t-absorb");
      const over = CQ.el("div", "t-absorb over");
      root.insertBefore(under, b);
      b.after(over);
      this.absorbLayers = [under, over];
      clearInterval(this.sparkle); // (the crown's glints stop)
      // the dark it ends in, the game's own dark colour (with Reduced motion the title only fades into
      // it, button and all); the bands round the stage go as dark as the stage, step by step
      const dusk = CQ.el("div", "t-dusk", CQ.motion.reduced ? over : null);
      if (CQ.motion.reduced) {
        CQ.screen.shade("title", 4);
        return run(dusk, [{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: "ease-in-out" }).finished;
      }
      CQ.screen.shade("title", 1);
      this.timers.push(setTimeout(() => this.absorbLayers && CQ.screen.shade("title", 4), TL.dusk));
      const lite = document.documentElement.classList.contains("lite");
      // the dark comes in from the edges, a soft hole round the button closing in on it (the hole's edge
      // is 60 px out per unit of scale: from past the farthest corner to just round the button)
      const drain = CQ.box(CQ.el("div", "t-drain", under), P.x - 300, P.y - 300, 600, 600);
      run(drain, [{ transform: "scale(23)" }, { transform: "scale(3.4)" }], { duration: TL.drain, easing: "cubic-bezier(.4,0,.25,1)" });
      under.appendChild(dusk);
      const dark = run(dusk, [{ opacity: 0 }, { opacity: 1 }], { delay: TL.dusk, duration: TL.duskFor, easing: "ease-in-out" });
      // the glow the button gathers as it springs up, which goes into it with it
      const halo = CQ.pos(CQ.el("div", "t-halo", under), P.x, P.y);
      run(halo, [
        { transform: "scale(.5)", opacity: 0, easing: "cubic-bezier(.3,.8,.4,1)" },
        { transform: "scale(1)", opacity: 1, offset: 0.26 },
        { transform: "scale(1.02)", opacity: 1, offset: 0.29, easing: "cubic-bezier(.55,.085,.68,.53)" },
        { transform: "scale(.06)", opacity: 0.95, offset: 0.85 },
        { transform: "scale(0)", opacity: 0 },
      ], { duration: TL.gone / 0.85 });
      // rings of light closing in on it, one after another
      [140, 300, 460].forEach((d) => {
        const r = CQ.pos(CQ.el("div", "t-suck", under), P.x, P.y);
        run(r, [
          { transform: "scale(2.3)", opacity: 0 },
          { transform: "scale(1.5)", opacity: 0.85, offset: 0.35 },
          { transform: "scale(.22)", opacity: 0 },
        ], { delay: d, duration: 520, easing: "cubic-bezier(.55,.085,.68,.53)" });
      });
      // the button: up (glowing), a little wind back, then it spins away into its own centre, faster and
      // faster (it shrinks; its picture turns, so its shadow stays below it: styles.css)
      const up = TL.up / TL.gone;
      const wind = TL.wind / TL.gone;
      const spin = run(b, [
        { transform: `scale(${scaleOf(b)})`, easing: "cubic-bezier(.3,.8,.4,1)" },
        { transform: "scale(1.13)", offset: up, easing: "ease-in-out" },
        { transform: "scale(1.06)", offset: wind, easing: "cubic-bezier(.55,.085,.68,.53)" },
        { transform: "scale(0)" },
      ], { duration: TL.gone });
      run(b.firstChild, [
        { transform: "rotate(0deg)" },
        { transform: "rotate(0deg)", offset: up, easing: "ease-in-out" },
        { transform: "rotate(-10deg)", offset: wind, easing: "cubic-bezier(.55,.055,.675,.19)" },
        { transform: "rotate(360deg)" },
      ], { duration: TL.gone });
      run(b, [{ opacity: 1 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], { duration: TL.gone });
      // its sound keeps in step with the button (an animation can begin a frame or two after it is made,
      // so the sound begins with it, from as far as it has got), and the "gulp" comes as it has gone
      spin.ready.then(() => CQ.audio.play("title.absorb", { volume: 0.9, ago: Math.max(0, spin.currentTime || 0) / 1000 }), () => {});
      // the light of the scene drawn into it: golden motes from all round it, and a few leaves from the
      // jungle above, spiralling in faster and faster (each starts inside the stage, where it is seen)
      const edge = (a) => {
        const c = Math.cos(a);
        const sn = Math.sin(a);
        const tx = c > 1e-6 ? (CQ.W - P.x) / c : c < -1e-6 ? -P.x / c : Infinity;
        const ty = sn > 1e-6 ? (CQ.H - P.y) / sn : sn < -1e-6 ? -P.y / sn : Infinity;
        return Math.min(tx, ty);
      };
      // (a mote is a streak of light pointing the way it goes, longer the faster it goes; a leaf tumbles)
      const N = 12;
      const spiral = (cls, o) => {
        const el = CQ.pos(CQ.el("div", cls, over), P.x, P.y);
        const pts = [];
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const r = o.r * (1 - Math.pow(u, 2.2));
          const a = o.a + o.sweep * u * u;
          pts.push({ u, x: r * Math.cos(a), y: r * Math.sin(a) });
        }
        const step = pts.map((p, i) => {
          const next = pts[Math.min(i + 1, N)];
          const prev = pts[Math.max(i - 1, 0)];
          return { dx: next.x - prev.x, dy: next.y - prev.y, v: Math.hypot(next.x - prev.x, next.y - prev.y) };
        });
        const vmax = Math.max(...step.map((s) => s.v)) || 1;
        let turn = 0;
        const kf = pts.map((p, i) => {
          const k = o.size * (1 - 0.7 * Math.pow(p.u, 1.5));
          let shape;
          if (o.spin != null) shape = `rotate(${(o.spin * p.u * p.u).toFixed(1)}deg) scale(${k.toFixed(3)})`;
          else {
            const d = (Math.atan2(step[i].dy, step[i].dx) * 180) / Math.PI;
            turn = i ? turn + ((((d - turn) % 360) + 540) % 360) - 180 : d; // (the shorter way round)
            const sp = step[i].v / vmax;
            shape = `rotate(${turn.toFixed(1)}deg) scale(${(k * (1 + 1.6 * sp)).toFixed(3)}, ${(k * (1 - 0.25 * sp)).toFixed(3)})`;
          }
          return {
            transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) ${shape}`,
            opacity: Math.max(0, Math.min(1, p.u / 0.15, (1 - p.u) / 0.08)),
          };
        });
        const delay = CQ.rand(0, o.spin != null ? 160 : 220);
        run(el, kf, { delay, duration: CQ.rand(640, 830) - delay });
      };
      const motes = lite ? 10 : 18;
      for (let i = 0; i < motes; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / motes + CQ.rand(-0.2, 0.2);
        spiral("t-mote", { a, r: CQ.clamp(CQ.rand(300, 660), 110, edge(a) - 20), sweep: CQ.rand(1.2, 2), size: CQ.rand(0.75, 1.25) });
      }
      const leaves = lite ? 3 : 6;
      for (let i = 0; i < leaves; i++) {
        const a = -Math.PI + ((i + 0.5) * Math.PI) / leaves + CQ.rand(-0.15, 0.15);
        spiral("t-leaf", { a, r: Math.min(CQ.rand(560, 860), edge(a) + 30), sweep: CQ.rand(1, 1.6), size: CQ.rand(1.1, 1.5), spin: CQ.pick([-1, 1]) * CQ.rand(300, 600) });
      }
      // its last glint, as it closes
      const wink = CQ.pos(CQ.el("div", "t-wink", over), P.x, P.y);
      run(wink, [
        { transform: "scale(0) rotate(0deg)", opacity: 0, easing: "cubic-bezier(.3,.8,.4,1)" },
        { transform: "scale(1.25) rotate(45deg)", opacity: 1, offset: 0.35, easing: "cubic-bezier(.55,.085,.68,.53)" },
        { transform: "scale(0) rotate(110deg)", opacity: 0 },
      ], { delay: TL.wink, duration: 460 });
      return dark.finished;
    },
    // the middle of the play button, on the stage
    playPoint() {
      return { x: this.playAt.x, y: this.playAt.y };
    },
    // The title is gone: everything of it stops (its timers, the opening, the crown's glints, the absorb).
    close() {
      this.gen++;
      this.timers.forEach(clearTimeout);
      (this.anims || []).forEach((a) => a.cancel());
      this.anims = [];
      clearInterval(this.sparkle);
      this.root.classList.add("hidden");
      (this.absorbAnims || []).forEach((a) => a.cancel());
      (this.absorbLayers || []).forEach((l) => l.remove());
      this.absorbAnims = this.absorbLayers = null;
      CQ.screen.shade("title", false);
    },
  };
  // how big an element is drawn now (its transform's scale, as its animation has it at this moment)
  function scaleOf(el) {
    const m = getComputedStyle(el).transform;
    const v = m && m !== "none" ? m.replace(/^[^(]*\(|\)$/g, "").split(",").map(parseFloat) : null;
    if (!v) return 1;
    return Math.hypot(v[0], v[1], v.length === 16 ? v[2] : 0) || 1;
  }

  async function boot() {
    const stage = document.getElementById("stage");
    CQ.stage.init(stage);
    document.title = C().title.name;
    const loading = document.getElementById("loading");
    loading.querySelector(".lb-text").textContent = C().title.loading;
    document.querySelector("#rotate .rot-text").textContent = C().title.rotate;
    const fill = loading.querySelector(".lb-fill");
    // First only what the title screen shows (its pieces in assets/title, the play button among them), so
    // it appears quickly even on a slow connection; the rest of the pictures load behind the title
    // (CQ.ready), and Play waits for them if it has to.
    const first = Object.keys(IMAGES).filter((k) => /^t[A-Z]/.test(k)).map((k) => IMAGES[k].src).concat(IMAGES.coin.src);
    const rest = [].concat(
      Object.values(window.IMAGES).map((i) => i.src),
      Object.values(window.SPRITES).map((s) => s.src)
    ).filter((u, i, all) => !first.includes(u) && all.indexOf(u) === i);
    await CQ.preload(first, (p) => (fill.style.width = Math.round(p * 100) + "%"));
    try {
      if (document.fonts && document.fonts.load)
        await Promise.race([
          Promise.all([
            document.fonts.load('800 40px "Baloo 2"'),
            document.fonts.load('600 40px "Baloo 2"'),
            document.fonts.load('italic 400 40px "Swifty Math"', "x"), // the x of the equations
          ]),
          CQ.sleep(2500),
        ]);
    } catch (e) {
      /* fallback fonts are fine */
    }
    CQ.camera.init(document.getElementById("world"), document.getElementById("shake"));
    CQ.world.build(document.getElementById("world"));
    CQ.ui.build(document.getElementById("ui"), document.getElementById("overlay"), document.getElementById("modal"));
    CQ.notebook.build(document.getElementById("overlay"));
    CQ.settings.load();
    CQ.title.build(document.getElementById("title"));
    if (CQ.cannon) CQ.cannon.make(); // Cannon Quest, the game after this one, waits in its frame (js/cannon.js)
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) CQ.audio.stopSpeech();
    });
    CQ.ready = CQ.preload(rest, (p) => CQ.title.progress(p)).then(() => (CQ.ready = null));
    const open = () => {
      loading.classList.add("done");
      setTimeout(() => loading.remove(), 600);
    };
    if (params.get("autostart")) {
      // for automated tests: straight into the game (no sound until a tap)
      open();
      CQ.title.finish();
      return CQ.title.go(linkCp() || "intro");
    }
    // Straight into the start screen and its opening, out of the dark of the loading screen (asked
    // 2026-11-15: "fir load screen come then start screen come please fix this"; there used to be a screen
    // with only a play button in between, which a tap had to start the opening's sound). Most browsers only
    // let sound start after a tap: where they let it start now, the opening has its music and its sounds;
    // otherwise it plays without them, and the first tap anywhere brings them in (CQ.title.askSound). (In a
    // tab opened in the background, the opening waits until the tab is shown.)
    const begin = async () => {
      if (await soundAllowed()) CQ.title.sound();
      else CQ.title.askSound(true);
      open();
      CQ.title.play();
    };
    if (!document.hidden) return begin();
    const shown = () => {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", shown);
      begin();
    };
    document.addEventListener("visibilitychange", shown);
  }
  // Can sound start without a tap? (A quick, silent try with a throwaway audio context: some browsers start
  // it at once, others a moment later. Resolves true or false.)
  async function soundAllowed() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      const t = new AC();
      if (t.state !== "running") await Promise.race([new Promise((res) => (t.onstatechange = res)), CQ.sleep(150)]);
      const ok = t.state === "running";
      if (t.close) t.close();
      return ok;
    } catch (e) {
      return false;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
