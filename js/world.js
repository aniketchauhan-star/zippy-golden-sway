/*
 * Zippy's Golden Swap: the world (from Zippy's Crown Quest).
 * The moonlit valley background, Grumble, Zippy, the balance scale, the gold bars on their pedestals,
 * and the "give a bar to Zippy" drag controller. All positions are stage units (1920 x 1080).
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const L = CQ.L;
  const IM = () => window.IMAGES;
  const deg = Math.PI / 180;

  // ================================================================== world construction
  CQ.world = {
    build(root) {
      this.root = root;
      // the moonlit valley, in layers (cut from "background ui .png" by tools/make_moonlit.py), and,
      // only when a side view looks past its right edge (CQ.ASIDE.free), its mirror image there (see
      // mirrorBackground), in the same layer, so the two blur as one picture
      this.decor = CQ.el("div", "layer bg-scene", root);
      this.bgImgs = buildBackground(CQ.el("div", "bg-here", this.decor));
      if (CQ.ASIDE && CQ.ASIDE.free) mirrorBackground(CQ.el("div", "bg-beyond", this.decor));
      const tree = this.bgImgs.bgTree;
      CQ.peek.build(tree.parentNode, tree); // Zippy's head peeking out from behind the tree trunk
      this.balanceLayer = CQ.el("div", "layer balance-layer", root);
      this.grumbleLayer = CQ.el("div", "layer grumble-layer", root);
      this.barLayer = CQ.el("div", "layer bar-layer", root);
      this.zippyLayer = CQ.el("div", "layer zippy-layer", root);
      this.fx = CQ.el("div", "layer fx-layer", root);
      this.drag = CQ.el("div", "layer drag-layer", root);
      // the darks under the bright balance: "look" for a look-here moment (CQ.focus: a light fade),
      // "home" for a look at the words under it (CQ.focus, text), "aside" for the formula screen
      // (Balance.present); one fades into the other when they hand over
      this.shadeLook = CQ.el("div", "world-shade look", root);
      this.shadeHome = CQ.el("div", "world-shade home", root);
      this.shadeAside = CQ.el("div", "world-shade aside", root);
      this.dark = CQ.el("div", "world-dark", root); // the intro fades in from dark
      CQ.balance = new Balance(this.balanceLayer);
      CQ.grumble = new Grumble(this.grumbleLayer);
      CQ.bars = new Bars(this.barLayer);
      CQ.zippy = new Zippy(this.zippyLayer);
      CQ.dropRing.build(this.drag);
    },
    darkness(level, dur) {
      CQ.screen.shade("dark", level > 0.5 ? 2 : false);
      return CQ.anim(this.dark, [{ opacity: getComputedStyle(this.dark).opacity }, { opacity: level }], {
        duration: dur || 600,
        easing: "ease-out",
        essential: true,
      });
    },
  };

  // The moonlit valley (user, 2026-12-18: "make a background like i have shared you image", with the
  // sheet of its pieces, "background ui .png"; tools/make_moonlit.py cuts and places them), layer by
  // layer (BG_LAYERS in assets/sprites.js, back to front): the night sky with the full moon, wisps of
  // cloud, misty hills with a valley in the middle, a cliff with a waterfall at the right, standing in
  // grass behind the floor (since 2026-12-22: they ended in the air above it), the stone floor, a patch
  // of grass and a big tree under its leaves at the left, a tuft of grass and flowers at
  // the front right. Each moving part has its own idle motion, so the scene looks alive and natural:
  //  - "drift": the clouds glide slowly across the sky, and come round again (bgClouds);
  //  - "fall": streaks of light run down the waterfall, and the mist at its foot breathes (bgFall);
  //  - "canopy": the leaves sway in the breeze from where they meet the trunk, and flutter;
  //  - "tuft" / "sway": a plant sways from its foot;
  //  - "still": a prop that stands still (the moon, the cliff, the trunk).
  //  ("crown" and "branch" are the jungle's tree and branch, bgCrown: not in this scene.)
  // By night (bgNight): fireflies drift round the tree and over the grass.
  // It all rests while the scene is blurred, and stays still with Reduced motion and in light mode.
  // The props (everything but the sky, clouds, hills, floor and grass) stand in boxes of their own
  // (.bg-props), which fade away under the dark of a side view (the formula screen, the check, the
  // working: #world.presenting in styles.css), and are not mirrored past the scene's edge
  // (mirrorBackground): behind the maths there is only the open landscape, the same from edge to edge
  // (user, 2026-11-25, with the check screen: "the background… is like cluttered… make uncluttered, but
  // the left and right should balance equal"), and the props come back as the dark lifts.
  const PROPS = ["still", "canopy", "fall", "tuft", "sway", "crown", "branch"];
  const swayDelay = (i) => (-(i * 1.37) % 6).toFixed(2) + "s"; // no two sway in step
  function buildBackground(layer) {
    const imgs = {};
    let props = null;
    (window.BG_LAYERS || []).forEach((ly, i) => {
      // (one box for a run of props, so their order among the other layers stays as it is: the moon
      // behind the clouds, the cliff and the waterfall behind the floor, the tree in front of it)
      const at = !PROPS.includes(ly.anim) ? layer : props && props === layer.lastElementChild ? props : (props = CQ.el("div", "bg-props", layer));
      if (ly.anim === "drift") return (imgs[ly.key] = bgClouds(at, ly));
      if (ly.anim === "crown") return (imgs[ly.key] = bgCrown(at, ly, i));
      if (ly.anim === "fall") return (imgs[ly.key] = bgFall(at, ly));
      const moves = ly.anim && ly.anim !== "still";
      const img = CQ.img(ly.key, moves ? "anim-" + ly.anim : "", at);
      CQ.box(img, ly.x, ly.y, ly.w, ly.h);
      if (moves) img.style.animationDelay = swayDelay(i);
      imgs[ly.key] = img;
    });
    bgNight(props || layer, null);
    return imgs;
  }
  // Past the scene's right edge, its mirror image, so it carries on there with no seam. It is only built
  // when a side view looks past the edge (CQ.ASIDE.free: the balance at the left of the screen, as from
  // 2026-11-07 to 11-08 and again since 11-13), and there it is blurred and dark, under the maths. The
  // open landscape is mirrored (still copies, turned round with this box), and the clouds are nowhere
  // near the edge. A prop is not mirrored, which would stand a second cliff back to back with the first
  // there: a prop that reaches past the edge (the cliff at the right; in the jungle, the branch at the top
  // right) carries on past it instead, moving in step, so it is never cut off in a straight line while a view
  // glides past the edge (with the other props it fades away on a side view). (Until 2026-11-25 this
  // showed only the sky's colour, a flat dark band beside the jungle: its pictures were not placed.
  // crown-quest-1b placed them and carried the tree on past the edge, the user having asked "show a
  // background in this blank screen".)
  // The box reaches SEAM px back over the scene, its pictures that end at the edge drawn that much wider,
  // so the join is always covered: unblurred (light mode), the two edges met in a faint dark hairline.
  const SEAM = 2;
  function mirrorBackground(layer) {
    CQ.box(layer, CQ.W - SEAM, 0, CQ.W + SEAM, CQ.H); // turned round about its middle: stage x X is 2W − X here
    let props = null;
    (window.BG_LAYERS || []).forEach((ly, i) => {
      if (ly.anim === "drift") return;
      const w = ly.x + ly.w >= CQ.W ? Math.max(ly.w, CQ.W + SEAM - ly.x) : ly.w;
      if (!PROPS.includes(ly.anim)) return CQ.box(CQ.img(ly.key, "", layer), ly.x, ly.y, w, ly.h);
      if (ly.x + ly.w > CQ.W) carryOn(props || (props = CQ.el("div", "bg-props", layer)), ly, i);
    });
  }
  // A prop carried on past the edge: this box is turned round as a whole, so the picture goes in at the
  // mirrored place (stage x X is 2W − X here), turned round once more unless it was turned round already.
  function carryOn(layer, ly, i) {
    const at = Object.assign({}, ly, { x: 2 * CQ.W - ly.x - ly.w, mirror: !ly.mirror });
    if (ly.anim === "crown") return bgCrown(layer, at, i);
    const box = at.mirror ? CQ.box(CQ.el("div", "bg-mirror", layer), at.x, at.y, ly.w, ly.h) : null;
    if (ly.anim === "fall") return bgFall(box || layer, Object.assign({}, at, box ? { x: 0, y: 0 } : {}));
    const moves = ly.anim !== "still";
    const img = CQ.img(ly.key, moves ? "anim-" + ly.anim : "", box || layer);
    CQ.box(img, box ? 0 : at.x, box ? 0 : at.y, ly.w, ly.h);
    if (moves) img.style.animationDelay = swayDelay(i);
  }
  // A picture's soft mask (both spellings: Safari still wants -webkit-).
  function softMask(el, mask) {
    Object.assign(el.style, { maskImage: mask, webkitMaskImage: mask, maskRepeat: "no-repeat", webkitMaskRepeat: "no-repeat", maskSize: "100% 100%", webkitMaskSize: "100% 100%" });
  }
  // The clouds: two copies of the cloud band, one screen width apart, glide right together; after one
  // screen width the second copy is where the first began, so the band comes round without a jump.
  function bgClouds(layer, ly) {
    const strip = CQ.el("div", "bg-clouds", layer);
    CQ.box(strip, ly.x, ly.y, ly.w, ly.h);
    [0, -CQ.W].forEach((x) => CQ.box(CQ.img(ly.key, "", strip), x, 0, ly.w, ly.h));
    return strip;
  }
  // The waterfall ("fall"): two sheets of thin streaks of light (bgFallFlow, assets/bg/moonlit/
  // fall-flow.webp, drawn by tools/make_moonlit.py) run down the water at two speeds, cut to the
  // waterfall's own outline (its picture is their mask), so the water is always falling; and the mist at
  // its foot slowly swells and settles. Each is a CSS loop on transform and opacity (styles.css,
  // .bg-fall), so it rests with the scene while it is blurred, and stays still with Reduced motion and in
  // light mode. (Until 2026-12-18 the jungle's lake had moving ripples and glints here, bgWater.)
  function bgFall(layer, ly) {
    const box = CQ.box(CQ.el("div", "bg-fall", layer), ly.x, ly.y, ly.w, ly.h);
    const img = CQ.img(ly.key, "", box);
    CQ.box(img, 0, 0, ly.w, ly.h);
    const flow = CQ.box(CQ.el("div", "bg-flow", box), 0, 0, ly.w, ly.h);
    softMask(flow, `url("${IM().bgFallMask.src}")`); // (a data: URL, so it works opened from disk too)
    const tex = IM().bgFallFlow;
    ["a", "b"].forEach((cls) => {
      // one picture taller than the water and starting that much above it: after running down one
      // picture's height it looks as it began, so it runs on with no jump
      const sheet = CQ.box(CQ.el("i", cls, flow), 0, -tex.h, ly.w, ly.h + tex.h);
      sheet.style.backgroundImage = `url("${tex.src}")`;
      sheet.style.backgroundSize = `${ly.w}px ${tex.h}px`;
      sheet.style.setProperty("--fall", tex.h + "px");
    });
    // the spray where the water lands: since 2026-12-22 the waterfall goes down behind the grass at the
    // cliff's foot (tools/make_moonlit.py, FALL_LONGER), so its middle is on the grass's top (stage y ~780),
    // half of it rising over the grass (it was 0.78 and 0.28 of the waterfall's height, which ended above
    // the floor then)
    CQ.box(CQ.el("i", "bg-fall-mist", box), -ly.w * 0.35, ly.h * 0.73, ly.w * 1.7, ly.h * 0.26);
    return img;
  }
  // a small seeded random number generator (mulberry32): the same numbers for the same seed
  function seeded(seed) {
    let t = seed >>> 0;
    return () => {
      t = (t + 0x6d2b79f5) >>> 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // The night (Zippy's Golden Swap: Simran, 2026-12-17, "change the background completely"; since
  // 2026-12-18 the moonlit valley, above), so the gold, Zippy and Grumble stand out, and the swap happens
  // while Grumble sleeps. Fireflies drift and blink round the tree, over the grass and by the cliff, in
  // front of the tree (in the last props box, so they go with it under the dark of a side view). None
  // comes near the balance and the bars in the middle. Each is a CSS loop (styles.css, .bg-fly), so it
  // rests with the scene while it is blurred, stands still with Reduced motion and is off in light mode.
  // (The jungle by night had twinkling stars too; the valley's sky, like the user's picture of it, has
  // none.)
  const FLIES = [
    // x, y, wander dx, dy, seconds, blink seconds, far
    [120, 760, 70, 40, 9.5, 2.4, 0], [300, 640, -60, 50, 11, 3.1, 0], [470, 560, 50, -40, 10, 2.7, 1],
    [210, 470, 40, 60, 12.5, 3.4, 1], [560, 820, -50, -30, 8.5, 2.2, 0], [60, 980, 60, -50, 10.5, 2.9, 0],
    [380, 930, 70, 30, 9, 3.6, 0], [1560, 700, -60, 30, 11.5, 2.5, 1], [1700, 780, 60, -40, 9.8, 3.2, 0],
    [1840, 640, -50, 50, 12, 2.8, 1], [1620, 900, 70, 40, 10.2, 3.0, 0], [1860, 980, -60, -30, 8.8, 2.3, 0],
    [1490, 990, 50, -40, 11.2, 3.5, 0], [640, 690, -40, -30, 10.8, 2.6, 1],
  ];
  function bgNight(props, before) {
    const rand = seeded(11);
    const flies = CQ.el("div", "bg-flies");
    props.insertBefore(flies, before || null);
    FLIES.forEach(([x, y, dx, dy, secs, blink, far]) => {
      const f = CQ.el("div", "bg-fly" + (far ? " far" : ""), flies);
      Object.assign(f.style, { left: x + "px", top: y + "px" });
      f.style.setProperty("--dx", dx + "px");
      f.style.setProperty("--dy", dy + "px");
      f.style.setProperty("--fw", secs + "s");
      f.style.setProperty("--at", (-rand() * secs).toFixed(2) + "s");
      const glow = CQ.el("i", "", f);
      glow.style.setProperty("--fb", blink + "s");
      glow.style.setProperty("--bt", (-rand() * blink).toFixed(2) + "s");
    });
  }
  // A tree: the leafy top sways in the breeze and the trunk and roots stay put. The picture is drawn
  // twice, cut across the middle of the trunk (CROWN.cut, where the trunk is solid and nothing else is
  // near): the lower copy keeps the trunk and roots, the upper one the top, fading out over CROWN.blend
  // across the cut. The top bends about the trunk at the cut (CROWN.pivotX; in a mirrored picture, as
  // far from its right side), so where the two meet nothing moves and no join shows. CROWN is in parts
  // of the picture's width and height, as the tree is drawn at more than one size (since 2026-11-23:
  // 1040 x 1096 px until then, cut at 650 px, pivot 300 px).
  // A tree drawn turned round ("mirror": from 2026-11-23 to 11-26 the tree at the right edge was the big
  // tree's own picture; and a tree carried on past the edge, carryOn) has its two copies in a box that
  // turns them round together (.bg-mirror), so the picture is loaded once and its top bends about its
  // own trunk, as the big tree's does.
  // (The returned picture is the lower one: Zippy peeks out from behind both of the big tree's.)
  const CROWN = { cut: 650 / 1096, blend: 70 / 1096, pivotX: 300 / 1040 };
  function bgCrown(layer, ly, i) {
    const top = (CROWN.cut - CROWN.blend / 2) * ly.h;
    const end = (CROWN.cut + CROWN.blend / 2) * ly.h;
    let at = layer;
    let [x, y] = [ly.x, ly.y];
    if (ly.mirror) {
      at = CQ.box(CQ.el("div", "bg-mirror", layer), ly.x, ly.y, ly.w, ly.h);
      [x, y] = [0, 0];
    }
    const trunk = CQ.img(ly.key, "bg-trunk", at);
    CQ.box(trunk, x, y, ly.w, ly.h);
    softMask(trunk, `linear-gradient(to bottom, transparent ${top - 1}px, #000 ${top}px)`);
    const crown = CQ.img(ly.key, "bg-crown", at);
    CQ.box(crown, x, y, ly.w, ly.h);
    softMask(crown, `linear-gradient(to bottom, #000 ${top}px, transparent ${end}px)`);
    const pivotX = ly.flip ? 1 - CROWN.pivotX : CROWN.pivotX;
    crown.style.transformOrigin = `${pivotX * ly.w}px ${CROWN.cut * ly.h}px`;
    crown.style.animationDelay = swayDelay(i);
    return trunk;
  }

  // ================================================================== Zippy peeking from behind the tree
  // After a wrong swap Swappy checks on Cluster: he leans out from behind the trunk, all of him, his head
  // and the curl of his tail out past the trunk's edge and the rest of him behind it (review, 2026-12-22:
  // "Make his peeking natural. Right now his face seems cut off from the body"; until then only his head
  // showed, in a soft oval mask, its chin fading into the sky). A copy of his sprite stands in the
  // background, behind the tree layer, so the trunk hides what is behind it; he leans out from his feet,
  // which stay behind the trunk's widening foot. In a box that starts just right of the stage's left edge,
  // so nothing of him shows in the gap left of the trunk there.
  const PEEK = {
    frame: 7, // zippy_hold frame 7 (Swappy's rest pose, swappy idle.png): eyes open, smiling
    foot: { x: 125, y: 455 }, // between his feet in that frame (sprite pixels): he leans out from there
    face: { x: 145, y: 188 }, // his face centre in that frame (sprite pixels): his nose is at 155, 192
    y: 685, // stage: where his feet are, behind the trunk (its right edge is at x ~250 there, ~150 at his face)
    hidden: -70, // stage x of his feet when he is all behind the trunk (or past the stage's edge)
    out: 88, // ...and when he leans out
    lean: 27, // how far he leans out (degrees)
    left: 30, // stage x: nothing of him shows left of this
  };
  CQ.peek = {
    build(layer, before) {
      const k = L.ZIPPY.scale;
      const s = window.SPRITES.zippy_hold;
      this.box = CQ.el("div", "zippy-peek-box");
      layer.insertBefore(this.box, before || null);
      CQ.box(this.box, PEEK.left, 0, CQ.W - PEEK.left, CQ.H);
      this.el = CQ.el("div", "zippy-peek hidden", this.box);
      this.sprite = new CQ.Sprite(this.el, "peek-sprite", k);
      this.sprite.show("zippy_hold", PEEK.frame);
      this.foot = { x: (PEEK.foot.x - s.ax) * k, y: (PEEK.foot.y - s.ay) * k }; // from the sprite's anchor
      this.face = { x: (PEEK.face.x - PEEK.foot.x) * k, y: (PEEK.face.y - PEEK.foot.y) * k }; // from his feet
      this.el.style.transformOrigin = `${this.foot.x}px ${this.foot.y}px`;
      this.at = { x: PEEK.hidden, tilt: 0 };
    },
    place(x, tilt) {
      this.at = { x, tilt: tilt || 0 };
      CQ.pos(this.el, x - PEEK.left - this.foot.x, PEEK.y - this.foot.y);
      this.el.style.transform = `rotate(${this.at.tilt.toFixed(2)}deg)`;
    },
    // lean out from behind the trunk (smiling), and back again
    out(dur) {
      this.sprite.show("zippy_hold", PEEK.frame);
      this.place(PEEK.hidden, 0);
      this.el.classList.remove("hidden");
      return CQ.tween(dur || 700, (k) => this.place(CQ.lerp(PEEK.hidden, PEEK.out, k), PEEK.lean * k), CQ.ease.out, "peek");
    },
    back(dur) {
      return CQ.tween(dur || 380, (k) => this.place(CQ.lerp(PEEK.out, PEEK.hidden, k), PEEK.lean * (1 - k)), CQ.ease.in, "peek").then(() => this.hide());
    },
    hide() {
      if (this.el) this.el.classList.add("hidden");
    },
    // where his face is (stage), leaning out
    center() {
      const t = (PEEK.lean * Math.PI) / 180;
      const f = this.face;
      return { x: PEEK.out + f.x * Math.cos(t) - f.y * Math.sin(t), y: PEEK.y + f.x * Math.sin(t) + f.y * Math.cos(t) };
    },
    // He blinks at Grumble, twice, with a funny "bwip-bwip" (asked 2026-11-09): frame 6 is frame 7 with
    // his eyes shut (in Swappy's sheet it lies exactly over frame 7, so it needs no nudge).
    async blink(times) {
      CQ.audio.play("zippy.blink");
      for (let i = 0; i < (times || 2); i++) {
        this.sprite.show("zippy_hold", 6);
        await CQ.sleep(110);
        this.sprite.show("zippy_hold", PEEK.frame);
        await CQ.sleep(190);
      }
    },
  };

  // ================================================================== the drop ring around Zippy's hands
  CQ.dropRing = {
    build(layer) {
      this.el = CQ.el("div", "drop-ring hidden", layer);
      this.off = null;
    },
    show() {
      this.el.classList.remove("hidden", "hot");
      if (!this.off)
        this.off = CQ.ticker.add(() => {
          const p = CQ.zippy.holdPoint();
          CQ.pos(this.el, p.x, p.y);
        });
    },
    hot(on) {
      this.el.classList.toggle("hot", !!on);
    },
    hide() {
      this.el.classList.add("hidden");
      if (this.off) this.off();
      this.off = null;
    },
  };

  // ================================================================== Grumble
  class Grumble {
    constructor(layer) {
      const G = L.GRUMBLE;
      this.k = G.scale;
      this.x = G.x;
      this.y = G.y;
      this.rig = CQ.el("div", "grumble-rig", layer);
      CQ.pos(this.rig, this.x, this.y);
      // his shadow on the ground (it stays put when he squashes, and narrows when he stands up)
      this.shadow = CQ.el("div", "grumble-shadow", this.rig);
      const sw = window.SPRITES.grumble_sleep.w * this.k * 1.05;
      const sh = sw * 0.15;
      CQ.box(this.shadow, -sw / 2, -sh * 0.5, sw, sh);
      this.squash = CQ.el("div", "grumble-squash", this.rig);
      this.sprite = new CQ.Sprite(this.squash, "grumble-sprite", this.k);
      this.sprite.show("grumble_sleep", 1);
      this.loud = 0; // snores still to be heard out loud (see snore)
      this.loudVol = 1;
      this.snoreN = 0; // which recorded snore is next (CONTENT.audio.snores, in turn)
      this.snoreEnd = 0; // when the snore being heard ends (see quiet)
      this.heardAt = -1e9; // when the last one was heard
      this.state = "sleep";
      this.lastTap = 0;
      this.sprite.el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this.tapped();
      });
    }
    // (The offsets below are in the gorilla's sheet pixels, from his anchor, the middle of his bottom edge:
    // assets/gorilla/*.webp, tools/prepare_characters.py. Re-measure them if the sheets are replaced.)
    // Body centre in world coordinates (for the spotlight).
    center() {
      return { x: this.x, y: this.y - (this.state === "awake" ? 324 : 178) * this.k };
    }
    // The top of his head as he sleeps (his head is on the right), where a thought about him points.
    headTop() {
      return { x: this.x + 212 * this.k, y: this.y - 293 * this.k };
    }
    // His face: standing (his roar sheet's first frame, turned a little to the right), or lying asleep.
    head() {
      return this.state === "awake" ? { x: this.x + 111 * this.k, y: this.y - 454 * this.k } : { x: this.x + 242 * this.k, y: this.y - 148 * this.k };
    }
    // He sleeps quietly: his breathing and his Zzz show he is asleep. He snores out loud only when
    // asked, once: when a level begins, and when the story talks about him (snore); never while a voice
    // speaks (then the snore waits for the next breath), and the voices wait for it (quiet). A snore is one of
    // the recorded ones (the user's own, asked 2026-11-09: CONTENT.audio.snores, in turn), and its
    // breath stretches to fit it: he breathes in as the snore starts (frame 2), out as its snore out
    // starts (frame 4), and the next breath waits until it has ended. (No recordings: the made snore.)
    sleep() {
      this.state = "sleep";
      this.rig.classList.remove("standing");
      this.squash.style.transform = "";
      let aloud = false;
      let rec = null; // the recorded snore of this breath
      const recs = (CONTENT.audio && CONTENT.audio.snores) || [];
      const breath = [700, 600, 800, 900]; // each frame's time (read as each frame shows: see CQ.Sprite)
      // (his sleep sheet is one breath, 4 frames: rest, breathe in, full breath, snore out; twice round)
      this.sprite.play("grumble_sleep", [1, 2, 3, 4, 1, 2, 3, 4], breath, {
        loop: true,
        onFrame: (f) => {
          if (f === 2) {
            aloud = this.loud > 0 && !CQ.audio.speaking(); // (never over a voice: asked 2026-11-09)
            rec = aloud && recs.length ? recs[this.snoreN++ % recs.length] : null;
            breath[1] = rec ? Math.round((rec.out * 1000 * 600) / 1400) : 600; // frames 2 and 3 span the
            breath[2] = rec ? Math.round((rec.out * 1000 * 800) / 1400) : 800; // time to its snore out
            if (aloud) {
              CQ.audio.play(rec ? rec.cue : "grumble.snoreIn", { volume: this.loudVol });
              this.snoreEnd = performance.now() + (rec ? rec.len * 1000 : 2600);
            }
            // (no Z floats up from his head any more: a lone Z under Zippy read as a stray letter, review,
            // 2026-11-13, twice: "Remove the stray 'Z' beneath Zippy". His closed eyes, his breathing and
            // his snore say he is asleep. CQ.fx.zzz is still there.)
          }
          if (f === 4) {
            breath[3] = rec ? Math.max(900, Math.round((rec.len - rec.out) * 1000) + 150) : 900; // until it ends
            if (aloud) {
              if (!rec) CQ.audio.play("grumble.snoreOut", { volume: this.loudVol * 0.85 });
              aloud = false;
              this.loud--;
              this.heardAt = performance.now();
            }
            rec = null;
          }
        },
      });
    }
    // n snores out loud (1 by default: asked 2026-11-09, "only 1 snore"), starting with a new breath
    // at once. Ignored while he is snoring already, or if he snored only a moment ago, so a level's start
    // and a line about him never add up; force: a moment that is all about him snores anyway.
    snore(n, vol, force) {
      if (this.loud > 0 || (!force && performance.now() - this.heardAt < 9000)) return;
      this.loud = n || 1;
      this.loudVol = vol || 1;
      if (this.state === "sleep") this.sleep(); // a fresh breath: the snore comes in a moment
    }
    // Resolves once he is quiet: no snore waiting and the last one ended. Every voice line waits for
    // this, so no voice is ever mixed with a snore (asked 2026-11-09: "snore voice should not come when
    // question template voice come… only 1 snore then question template voice come").
    quiet() {
      const t0 = performance.now();
      return new Promise((res) => {
        const tick = () => {
          const waiting = this.state === "sleep" && this.loud > 0;
          if ((waiting || performance.now() < this.snoreEnd) && performance.now() - t0 < 9000) setTimeout(tick, 80);
          else res();
        };
        tick();
      });
    }
    // Quiet again at once (a new chapter, a restart).
    hush() {
      this.loud = 0;
      this.heardAt = -1e9;
      this.snoreEnd = 0;
    }
    // A near miss: one eye opens, he mumbles, and goes back to sleep.
    async stir() {
      if (this.state !== "sleep") return;
      this.state = "stir";
      this.loud = 0; // (awake: no snore waiting)
      CQ.audio.play("grumble.mumble");
      const h = this.head();
      CQ.comic(CONTENT.grumble.stir, h, { color: "purple", size: 70 });
      await this.sprite.play("grumble_wake", [1, 2, 3, 4], 150);
      await CQ.sleep(1000);
      await this.sprite.play("grumble_wake", [4, 3, 2, 1], 150);
      if (this.state === "stir") this.sleep();
    }
    // A wrong swap: wake up, pop up, roar, stand a moment, yawn and flop back to sleep.
    // hooks.afterRoar runs while he is standing (Zippy swaps the crown back then).
    async wakeUp(hooks) {
      hooks = hooks || {};
      const gen = CQ.gen;
      const stale = () => gen !== CQ.gen; // the level was restarted: stop quietly
      this.state = "awake-ing";
      this.loud = 0; // (awake: no snore waiting)
      this.sprite.stop();
      CQ.audio.play("grumble.mumble");
      await this.sprite.play("grumble_wake", [1, 2, 3, 4, 5, 6, 7, 8], 105);
      if (stale()) return;
      this.state = "awake";
      this.rig.classList.add("standing");
      CQ.audio.play("dust.puff");
      CQ.fx.dust(CQ.world.fx, this.x, this.y - 10, 9);
      this.sprite.show("grumble_roar", 3);
      CQ.anim(this.squash, [{ transform: "scale(1.15, .8)" }, { transform: "scale(.92, 1.12)" }, { transform: "scale(1,1)" }], {
        duration: 380,
        easing: CQ.EASE.back,
        essential: true,
      });
      if (hooks.onStand) hooks.onStand();
      await CQ.sleep(380);
      if (stale()) return;
      // (frame 5, his fists on his chest: he beats it, a real chest beat, asked 2026-12-18: natural sounds)
      await this.sprite.play("grumble_roar", [4, 5, 6], 130, { onFrame: (f) => f === 5 && CQ.audio.play("grumble.chest") });
      if (stale()) return;
      this.sprite.show("grumble_roar", 7);
      CQ.audio.play("grumble.roar");
      CQ.audio.play("grumble.stomp");
      CQ.camera.shake(16, 650);
      CQ.comic(CONTENT.grumble.roar, { x: this.x + 40 * this.k, y: this.y - 300 * this.k }, { color: "purple", size: 88, dur: 1300 }); // on his chest
      if (hooks.onRoar) hooks.onRoar();
      await CQ.sleep(800);
      if (stale()) return;
      this.sprite.show("grumble_roar", 8);
      await CQ.sleep(300);
      if (stale()) return;
      if (hooks.afterRoar) await hooks.afterRoar();
      if (stale()) return;
      // awake, he stands there a moment (facing front: he doesn't turn to look left and right)
      this.sprite.show("grumble_roar", 1);
      await CQ.sleep(1000);
      if (stale()) return;
      this.sprite.show("grumble_roar", 2);
      CQ.audio.play("grumble.yawn");
      await CQ.sleep(1000);
      if (stale()) return;
      if (hooks.beforeSleep) await hooks.beforeSleep();
      if (stale()) return;
      CQ.audio.play("grumble.flop");
      CQ.fx.dust(CQ.world.fx, this.x, this.y - 10, 8);
      this.sleep();
      CQ.anim(this.squash, [{ transform: "scale(1.1, .82)" }, { transform: "scale(1,1)" }], {
        duration: 420,
        easing: CQ.EASE.back,
        essential: true,
      });
      if (hooks.onAsleep) hooks.onAsleep();
    }
    tapped() {
      const now = performance.now();
      if (this.state !== "sleep" || now - this.lastTap < 3500) return;
      this.lastTap = now;
      const h = this.head();
      // Only a mumble sound and a bubble: tapping him must never cut off the narrator.
      CQ.audio.play("grumble.mumble");
      CQ.comic("Zzz…", h, { color: "purple", size: 54 });
      CQ.bubble.flash(CONTENT.grumble.tap, h, { who: "grumble" });
      this.state = "stir";
      this.loud = 0; // (awake: no snore waiting)
      this.sprite.play("grumble_wake", [1, 2, 3, 3, 3, 2, 1], 220).then(() => {
        if (this.state === "stir") this.sleep();
      });
    }
  }

  // ================================================================== Zippy's vine
  // Swappy hangs by his tail from a vine, his tail wrapped round it (review, 2026-12-22: "it's not
  // looking like it's hanging on the vine ... let's make a natural look"; he hung under the pointed end
  // of a leafy garland, which only touched the curl of his tail). It is the twisted vine he holds on the
  // start screen, made long by tools/make_liana.py. It comes down from above the screen behind the arch
  // of his tail, through its curl, in front of the tip of his tail, and on down behind his head. Three
  // pictures, in his body, so they move and bounce with him:
  //   the long vine (IMAGES.liana): from above the screen to a point in the arch of his tail (GRIP),
  //     which it turns round to hang from the top of the vine (A) as he swings;
  //   the bit in the curl (IMAGES.lianaLow), from behind the arch to behind his head, behind him;
  //   the same bit again in front of him, only where the tip of his tail is (TIP): the tip of his tail
  //     goes round behind the vine.
  const LIANA = { scale: 0.48 }; // the vine's px -> the stage's (19 px wide: as thick, for his size, as on the start screen)
  // Measured from the top of his tail in source-art pixels (his tail is the same in every sheet): the
  // point in the arch of his tail that the vine turns round (out of sight behind the arch: the arch is
  // 3-36 px down there), and a box round the inside of the tip of his tail, under the arch. The crown he
  // wears (WORN) is in front of the vine: its two right-hand balls come up to 65 px there.
  const GRIP_SRC = { x: 12, y: 20 };
  const TIP_SRC = [
    [14, 40],
    [34, 40],
    [34, 70],
    [14, 70],
  ];
  // Frames where a crown he lifts up high comes into the curl of his tail: the vine stays behind it.
  const TIP_HIDDEN = { zippy_crown: [1], zippy_scared_crown: [7] };
  // The vine's pictures in his body (whose (0, 0) is the top of his tail, scale k): they go in behind and
  // in front of his sprite, which is made between the two calls.
  CQ.makeVine = function (body, k) {
    const s = LIANA.scale;
    const g = { x: GRIP_SRC.x * k, y: GRIP_SRC.y * k };
    const put = (key, cls) => {
      const im = IMAGES[key];
      const e = CQ.img(key, "hang-vine " + cls, body);
      CQ.box(e, g.x - im.ax * s, g.y - im.ay * s, im.w * s, im.h * s);
      e.style.transformOrigin = `${im.ax * s}px ${im.ay * s}px`;
      return e;
    };
    const v = { grip: g, up: put("liana", "vine-up"), low: put("lianaLow", "vine-low") };
    v.front = () => {
      const e = put("lianaLow", "vine-front");
      const im = IMAGES.lianaLow;
      const pts = TIP_SRC.map(([x, y]) => `${(x * k - g.x + im.ax * s).toFixed(1)}px ${(y * k - g.y + im.ay * s).toFixed(1)}px`);
      e.style.clipPath = `polygon(${pts.join(", ")})`;
      return (v.frontEl = e);
    };
    return v;
  };

  // ================================================================== Zippy
  // The zippy_* sheets are Swappy's (art/swappy/, cut by tools/prepare_characters.py, 2026-12-18): every
  // point below is measured on them. Re-measure if a sheet is replaced.
  // Where Zippy's hands are, measured from the tip of his tail, in source-art pixels (scaled at use):
  // his clasped hands in his rest pose (idle frame 7), on his tummy (laugh 2), at his chin (scared 2).
  const HOLD_SRC = {
    zippy_hold: { x: 13, y: 274 },
    zippy_laugh: { x: 23, y: 271 },
    zippy_scared: { x: 14, y: 238 },
  };
  const HOLD_OFFSET = {};
  Object.keys(HOLD_SRC).forEach((k) => {
    HOLD_OFFSET[k] = { x: HOLD_SRC[k].x * L.ZIPPY.scale, y: HOLD_SRC[k].y * L.ZIPPY.scale };
  });
  // His swap sheet (swappy swap.png) has empty hands. grip is where his hands are in each frame, in the
  // cut frame's own pixels (assets/swappy/swap.webp): frame 1 is between his open hands (a bar comes to
  // him there); 4, between his hands, wide apart (one lets go, one grabs); 5 and 8, his curled hand.
  // Nothing is put in his hands on this sheet: he holds a bar with his bar sheet (swappy bar.png, below)
  // and the crown with his crown sheet (lifted up in both hands) or, in a fright, his scared crown
  // sheet; those sheets draw it in his fingers.
  const SWAP = {
    grip: [null, [141, 328], [136, 266], [186, 333], [137, 364], [187, 263], [140, 266], [152, 284], [203, 290]],
  };
  function swapOffset(frame) {
    const S = window.SPRITES.zippy_swap;
    const g = SWAP.grip[frame] || SWAP.grip[2];
    return { x: (g[0] - S.ax) * L.ZIPPY.scale, y: (g[1] - S.ay) * L.ZIPPY.scale };
  }
  // After a level's last swap Zippy puts the crown on his own head and wears it while he celebrates and
  // swings away (swappy crown.png: 1 lift it up, 2 put it on, 3 wow, 4 proud, 5 thumbs up, 6 wave,
  // 7 laugh, 8 straighten it). Where it sits on his head, from the tip of his tail (sheet pixels):
  const CROWN_HEAD = { x: -3, y: 126 };
  const CROWN_POSE = { crownLift: 1, crownOn: 2, wow: 3, proud: 4 };
  // Hanging still or talking with the crown on, he is in his own rest pose (his idle sheet: hands at his
  // chest, blinking) with the very crown from the pan on his head, sitting between his ears (review,
  // 2026-12-22: "Make it natural"; he hung with his hands on his hips, his crown sheet's frame 4, the
  // drawn crown big over his head). It is the pan's crown made to sit on a head (IMAGES.crownWorn, by
  // tools/make_worn_crown.py: review, 2026-12-22, "Please fix this crown"; the pan's crown as it is showed
  // its open rim, the inside of the crown, and looked stuck on in front of his forehead). Its band sits
  // down on the top of his head, between his ears, its bottom edge on the fur above his face, and it
  // leans with his head. For each frame of the idle sheet: where the middle of the band's bottom edge
  // is, the crown's width and its tilt (degrees, clockwise), in the sheet's pixels. (Frame 6 is frame 7
  // with his eyes shut, frame 8 his talking frame: the head stands the same in all three.)
  const WORN = { 6: [124, 142, 112, -4], 7: [124, 142, 112, -4], 8: [124, 142, 112, -4] };
  // In frame 1 he lifts the crown up in both hands, and he holds the crown he has just won like that
  // until he puts it on. Its centre, width and tilt (degrees, clockwise) in the cut frame's pixels: the
  // crown he grabs from the pan flies there.
  const CROWN_LIFT = { x: 120, y: 121, w: 164, tilt: 2 };
  // Scared after a wrong swap, the crown in his hands (swappy scared crown.png): 1 uh-oh, 2 gritted
  // teeth, 3 side glance, 4 trembling, 5 hiding behind it, 6 gulp, 7 eek! (crown up high), 8 sheepish.
  // Where the crown is in each frame (centre x, y and its width, side balls and all, in the cut frame's
  // pixels), so it can jump back to the pan from his hands.
  const SCARED_CROWN = [null, [138, 273, 127], [146, 270, 118], [140, 271, 118], [143, 270, 120], [133, 245, 144], [144, 267, 122], [125, 122, 148], [169, 262, 136]];
  const SCARED_POSE = { crownUhOh: 1, crownTeeth: 2, crownGlance: 3, crownShake: 4, crownHide: 5, crownGulp: 6, crownEek: 7, crownSorry: 8 };
  // Holding a gold bar (swappy bar.png): his fingers hold a blank bar by its ends, and the game prints the
  // bar's number on its front face. 1 catch, 2 hold, 3 talk, 4 think, 5 show it off, 6 reach down, 7 put
  // it down, 8 give it back. GEOM.zippyBar (measured by tools/prepare_characters.py) says for each frame where
  // the bar is (cx, cy, w), the middle of its front face (fx, fy), the face's height (fh) and the bar's
  // tilt, in the cut frame's pixels.
  const BAR_POSE = { barCatch: 1, hold: 2, idle: 2, barThink: 4, barShow: 5, reachBar: 6, putDown: 7, giveBack: 8 };
  const BAR_NUM = 0.75; // the number's size, as a part of the front face's height
  const BAR_FULL = 1.17; // the whole bar's width, as a part of the gold that shows between his fingers (194 / 166 px)
  const barGeom = (frame) => window.GEOM.zippyBar[(frame || 2) - 1] || window.GEOM.zippyBar[1];
  // Zippy leaves the picture (after a wrong swap, and after each level he wins) and swings back in. He
  // stays hanging from his vine and swings in big curves; the top of the vine (A) slides along above
  // the screen, so each big swing carries him out of the picture or into it.
  const OFF_X = -560; // the vine's top when Zippy is out of the picture
  const OFF_TH = -85; // ...and the vine's angle there: he is high up on the left, beyond the edge
  const TILT = 0.35; // how much his body leans with the vine (more in a big swing)
  class Zippy {
    constructor(layer) {
      const Z = L.ZIPPY;
      this.k = Z.scale;
      this.A = { x: Z.ax, y: Z.ay };
      this.baseLen = Z.len;
      this.len = Z.len;
      this.theta = 0;
      this.swayAmp = 2.2;
      this.swayT = 0;
      this.sway = 0;
      this.tilt = TILT;
      this.rig = CQ.el("div", "zippy-rig", layer);
      this.body = CQ.el("div", "zippy-body", this.rig);
      // the vine he hangs from, his tail wrapped round it: behind him, then in front of the tip of his tail
      this.vine = CQ.makeVine(this.body, this.k);
      this.sprite = new CQ.Sprite(this.body, "zippy-sprite", this.k);
      this.vine.front();
      this.heldEl = CQ.el("div", "held hidden", this.body);
      this.wornEl = CQ.img("crownWorn", "worn-crown hidden", this.body); // the crown on his head (WORN)
      this.held = null;
      this.wearing = false; // the crown he won is on his head (until the level ends)
      this.poseName = "";
      this.lastTap = 0;
      this.sprite.onShow = (sheet, frame) => {
        this.placeHeld(); // what he holds follows his hands, frame by frame
        this.placeWorn(); // and the crown he wears, his head
        // a crown lifted up high into the curl of his tail is in front of the vine
        this.vine.frontEl.classList.toggle("hidden", !!(TIP_HIDDEN[sheet] && TIP_HIDDEN[sheet].includes(frame)));
      };
      this.pose("idle");
      CQ.ticker.add((dt) => this.update(dt));
      this.sprite.el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this.tapped();
      });
    }
    get P() {
      const th = (this.theta + this.sway) * deg;
      return { x: this.A.x + this.len * Math.sin(th), y: this.A.y + this.len * Math.cos(th) };
    }
    update(dt) {
      this.swayT += dt;
      this.sway = this.swayAmp * Math.sin(this.swayT * 1.7);
      const th = this.theta + this.sway;
      const P = this.P;
      // The vine hangs from A (above the screen) to the point in the arch of his tail (on the stage: g),
      // and turns round that point, in his body, which leans less than the vine (tilt).
      const a = -th * this.tilt * deg;
      const o = this.vine.grip;
      const gx = P.x + o.x * Math.cos(a) - o.y * Math.sin(a);
      const gy = P.y + o.x * Math.sin(a) + o.y * Math.cos(a);
      const lean = Math.atan2(this.A.x - gx, gy - this.A.y); // clockwise from straight up
      this.vine.up.style.transform = `rotate(${(lean - a).toFixed(4)}rad)`;
      this.rig.style.transform = `translate(${P.x}px, ${P.y}px) rotate(${-th * this.tilt}deg)`;
    }
    // Where he holds things now (or in another sheet and frame), from the tip of his tail.
    holdOffset(sheet, frame) {
      sheet = sheet || this.sprite.sheet;
      if (sheet === "zippy_swap") return swapOffset(frame || this.sprite.frame);
      if (sheet === "zippy_bar") {
        // the middle of the bar's front face, where its number is
        const S = window.SPRITES.zippy_bar;
        const g = barGeom(frame || this.sprite.frame);
        return { x: (g.fx - S.ax) * this.k, y: (g.fy - S.ay) * this.k };
      }
      if (sheet === "zippy_scared_crown") {
        const S = window.SPRITES.zippy_scared_crown;
        const c = SCARED_CROWN[frame || this.sprite.frame] || SCARED_CROWN[1];
        return { x: (c[0] - S.ax) * this.k, y: (c[1] - S.ay) * this.k };
      }
      if (sheet === "zippy_crown") {
        // the crown lifted up in both hands (frame 1)
        const S = window.SPRITES.zippy_crown;
        return { x: (CROWN_LIFT.x - S.ax) * this.k, y: (CROWN_LIFT.y - S.ay) * this.k };
      }
      return HOLD_OFFSET[sheet] || HOLD_OFFSET.zippy_hold;
    }
    holdPoint(sheet, frame) {
      const P = this.P;
      const o = this.holdOffset(sheet, frame);
      const a = -(this.theta + this.sway) * this.tilt * deg;
      return { x: P.x + o.x * Math.cos(a) - o.y * Math.sin(a), y: P.y + o.x * Math.sin(a) + o.y * Math.cos(a) };
    }
    // The bar in his hands in a frame of his bar sheet (by default the frame on show, or his "hold"
    // frame): barOffset is its middle from the tip of his tail; barBox is its middle on the stage, its
    // width and its tilt. Bars flying to and from his hands match it.
    barOffset(frame) {
      const S = window.SPRITES.zippy_bar;
      const g = barGeom(frame);
      return { x: (g.cx - S.ax) * this.k, y: (g.cy - S.ay) * this.k };
    }
    barBox(frame) {
      frame = frame || (this.sprite.sheet === "zippy_bar" ? this.sprite.frame : 2);
      const o = this.barOffset(frame);
      const P = this.P;
      const a = -(this.theta + this.sway) * this.tilt * deg;
      return {
        x: P.x + o.x * Math.cos(a) - o.y * Math.sin(a),
        y: P.y + o.x * Math.sin(a) + o.y * Math.cos(a),
        w: barGeom(frame).w * BAR_FULL * this.k,
        tilt: barGeom(frame).tilt - (this.theta + this.sway) * this.tilt,
      };
    }
    // Generous drop zone around Zippy for little fingers.
    zone() {
      const m = this.sprite.metrics();
      const P = this.P;
      return { x0: P.x - m.ax - 120, y0: P.y - m.ay - 60, x1: P.x - m.ax + m.w + 130, y1: P.y - m.ay + m.h + 150 };
    }
    // Body centre in world coordinates (for bubbles, spotlight, name tags).
    center() {
      const P = this.P;
      const m = this.sprite.metrics();
      return { x: P.x + m.w / 2 - m.ax, y: P.y + m.h * 0.55 };
    }
    pose(name) {
      const s = this.sprite;
      this.poseName = name;
      s.stop(); // a still pose must not be overwritten by the animation that was playing
      if (SCARED_POSE[name] || name === "crownNervous") {
        // scared, with the crown in his hands (the sheet draws it)
        if (name === "crownNervous") s.play("zippy_scared_crown", [2, 3, 2, 6, 4, 2], [420, 380, 420, 380, 460, 380], { loop: true });
        else s.show("zippy_scared_crown", SCARED_POSE[name]);
        this.placeHeld();
        return;
      }
      if (CROWN_POSE[name] || this.wearing) {
        this.crownPose(name);
        this.placeHeld();
        return;
      }
      if (this.held && this.held.type === "crown") {
        // the crown he has just won, lifted up in both hands (his crown sheet draws it)
        s.show("zippy_crown", CROWN_POSE.crownLift);
        this.placeHeld();
        return;
      }
      if (this.held && this.held.type === "bar" && (BAR_POSE[name] || name === "holdTalk" || name === "talk")) {
        // holding a gold bar: his bar sheet draws it, and its number is printed on it (placeHeld)
        if (name === "holdTalk" || name === "talk") s.play("zippy_bar", [3, 2], 170, { loop: true });
        else s.show("zippy_bar", BAR_POSE[name]);
        this.placeHeld();
        return;
      }
      switch (name) {
        case "idle":
          s.play("zippy_hold", [7, 7, 7, 6, 7, 7, 7, 7], [650, 650, 650, 140, 650, 650, 650, 650], { loop: true });
          break;
        case "talk":
          s.play("zippy_hold", [8, 7], 170, { loop: true });
          break;
        case "ready": // a bar is on its way: hands open, ready to take it
          s.show("zippy_swap", 1);
          break;
        case "hold": // his hands at his chest
        case "holdTalk":
          s.show("zippy_swap", 2);
          break;
        case "reachBar": // swinging over with the bar held out in both fists
          s.show("zippy_swap", 3);
          break;
        case "exchange": // one hand lets go of the bar, the other grabs the crown
          s.show("zippy_swap", 4);
          break;
        case "lift":
          s.show("zippy_swap", 5);
          break;
        case "ooh":
          s.show("zippy_swap", 6);
          break;
        case "look":
          s.show("zippy_swap", 7);
          break;
        case "yes":
          s.show("zippy_swap", 8);
          break;
        case "curious":
          s.show("zippy_hold", 3);
          break;
        // (reach, grab and point used Zippy's old "hold crown" sheet, which Swappy has none of: his swap
        // sheet's arms down, hands ready and arms held out stand in)
        case "reach":
          s.play("zippy_swap", [1, 3], 130);
          break;
        case "grab":
          s.show("zippy_swap", 1);
          break;
        case "point":
          s.play("zippy_swap", [7, 7, 7, 8], [700, 700, 700, 300], { loop: true });
          break;
        case "laugh":
          s.play("zippy_laugh", [6, 2, 6, 2, 4, 6, 2], 150, { loop: true });
          break;
        case "celebrate":
          s.play("zippy_laugh", [1, 7, 3, 8, 5], 190, { loop: true });
          break;
        case "swing":
          s.show("zippy_laugh", 1);
          break;
        case "cheeky":
          s.play("zippy_hold", [4, 6], 220, { loop: true }); // eyes closed, grinning: "hee hee"
          break;
        case "shock":
          s.show("zippy_scared", 1);
          break;
        case "nervous":
          s.play("zippy_scared", [2, 4], 220, { loop: true });
          break;
        case "hide":
          s.play("zippy_scared", [3, 7], 280, { loop: true });
          break;
        case "phew":
          s.show("zippy_scared", 8);
          break;
        case "oops":
          s.show("zippy_scared", 5);
          break;
        default:
          s.show("zippy_hold", 7);
      }
      this.placeHeld();
    }
    // His poses with the crown on his head (zippy crown.png); everyday names map to the nearest one.
    crownPose(name) {
      const s = this.sprite;
      const C = "zippy_crown";
      if (CROWN_POSE[name] && name !== "proud") return s.show(C, CROWN_POSE[name]);
      switch (name) {
        case "idle":
        case "hold":
        case "proud":
          // his own rest pose, the crown on his head (WORN): blinking now and then
          return s.play("zippy_hold", [7, 7, 7, 6, 7, 7, 7, 7], [650, 650, 650, 140, 650, 650, 650, 650], { loop: true });
        case "talk":
        case "holdTalk":
          return s.play("zippy_hold", [8, 7], 170, { loop: true });
        case "laugh":
          return s.play(C, [7, 5, 7, 6], 230, { loop: true });
        case "celebrate":
          return s.play(C, [5, 6, 7, 4], 260, { loop: true });
        case "swing": // waving goodbye as he swings off
          return s.show(C, 6);
        case "yes":
          return s.show(C, 5);
        case "ooh":
          return s.show(C, 3);
        default:
          return this.crownPose("idle");
      }
    }
    // The crown on his head while his idle sheet is on show (WORN), hidden otherwise (his crown sheet
    // draws its own).
    placeWorn() {
      const g = this.wearing && this.sprite.sheet === "zippy_hold" && WORN[this.sprite.frame];
      this.wornEl.classList.toggle("hidden", !g);
      if (!g) return;
      const S = window.SPRITES.zippy_hold;
      const im = window.IMAGES.crownWorn;
      const s = (g[2] * this.k) / im.w; // the crown's px -> the stage's
      const ax = im.ax * s;
      const ay = im.ay * s;
      CQ.box(this.wornEl, (g[0] - S.ax) * this.k - ax, (g[1] - S.ay) * this.k - ay, im.w * s, im.h * s);
      this.wornEl.style.transformOrigin = `${ax}px ${ay}px`; // it leans round where it sits on his head
      this.wornEl.style.transform = `rotate(${g[3]}deg)`;
    }
    // He puts on (or loses) the crown he won: his poses use the crown sheet while it is on his head.
    wear(on) {
      this.wearing = !!on;
      if (on) this.setHeld(null);
      this.pose(this.poseName || "idle");
      this.placeWorn();
    }
    // The crown in his hands on the stage (its centre, width and tilt): lifted up in both hands (crown
    // sheet), or clutched in fright (the scared crown sheet's first frame).
    crownInHands(scared) {
      const p = this.holdPoint(scared ? "zippy_scared_crown" : "zippy_crown", 1);
      const c = scared ? { w: SCARED_CROWN[1][2], tilt: 0 } : CROWN_LIFT;
      return { x: p.x, y: p.y, w: c.w * this.k, tilt: c.tilt - (this.theta + this.sway) * this.tilt };
    }
    // How wide the crown in his hands is drawn now (scared crown sheet), in stage pixels.
    heldCrownW() {
      const c = SCARED_CROWN[this.sprite.sheet === "zippy_scared_crown" ? this.sprite.frame : 1] || SCARED_CROWN[1];
      return c[2] * this.k;
    }
    // Where the crown on his head is now (world), for its sparkle.
    headPoint() {
      const P = this.P;
      const g = this.sprite.sheet === "zippy_hold" && WORN[this.sprite.frame];
      const S = window.SPRITES.zippy_hold;
      const o = g ? { x: (g[0] - S.ax) * this.k, y: (g[1] - 30 - S.ay) * this.k } : { x: CROWN_HEAD.x * this.k, y: CROWN_HEAD.y * this.k };
      const a = -(this.theta + this.sway) * this.tilt * deg;
      return { x: P.x + o.x * Math.cos(a) - o.y * Math.sin(a), y: P.y + o.x * Math.sin(a) + o.y * Math.cos(a) };
    }
    setHeld(spec) {
      this.held = spec;
      if (spec && spec.type === "bar") {
        this.heldEl.className = "held hbar";
        this.heldEl.innerHTML = `<span class="num">${spec.value}</span>`;
      } else {
        // nothing, or the crown (his crown sheets draw it in his hands)
        this.heldEl.className = "held hidden";
        this.heldEl.innerHTML = "";
      }
      this.placeHeld();
    }
    placeHeld() {
      // A bar on his bar sheet: the sheet draws the bar, so only its number goes on (on its front face,
      // as big as the face allows, tilted with the bar). Anywhere else the whole bar is drawn.
      const bar = !!(this.held && this.held.type === "bar");
      const onSheet = bar && this.sprite.sheet === "zippy_bar";
      this.heldEl.classList.toggle("hbar", bar && !onSheet);
      this.heldEl.classList.toggle("hnum", onSheet);
      const g = onSheet ? barGeom(this.sprite.frame) : null;
      this.heldEl.style.fontSize = g ? (g.fh * BAR_NUM * this.k).toFixed(1) + "px" : "";
      this.heldEl.style.setProperty("--tilt", (g ? g.tilt : 0) + "deg");
      const o = this.holdOffset();
      CQ.pos(this.heldEl, o.x, o.y);
    }
    moveTo(theta, len, dur, ease) {
      const a = { th: this.theta, len: this.len };
      return CQ.tween(
        dur,
        (k) => {
          this.theta = a.th + (theta - a.th) * k;
          this.len = a.len + (len - a.len) * k;
        },
        ease || CQ.ease.inOut,
        "zippy"
      );
    }
    home(dur) {
      this.swayAmp = 2.2;
      return this.moveTo(0, this.baseLen, dur == null ? 400 : dur);
    }
    // Vine angle + length that put a point of Zippy on a target: his hands in a sheet (its name), or
    // any point given from the tip of his tail.
    solveFor(target, grip) {
      const o = typeof grip === "string" ? HOLD_OFFSET[grip] : grip;
      let th = 0;
      let len = this.len;
      for (let i = 0; i < 5; i++) {
        const a = -th * this.tilt * deg;
        const ox = o.x * Math.cos(a) - o.y * Math.sin(a);
        const oy = o.x * Math.sin(a) + o.y * Math.cos(a);
        const px = target.x - ox;
        const py = target.y - oy;
        th = Math.atan2(px - this.A.x, py - this.A.y) / deg;
        len = Math.hypot(px - this.A.x, py - this.A.y);
      }
      return { th, len };
    }
    swingTo(target, dur, grip) {
      this.swayAmp = 0;
      const s = this.solveFor(target, grip || "zippy_hold");
      return this.moveTo(s.th, s.len, dur || 650, CQ.ease.inOut);
    }
    ready(on) {
      if (on) {
        this.pose("ready");
        this.swayAmp = 1;
        this.moveTo(0, this.baseLen + 35, 420, CQ.ease.out); // reach down a little (stays clear of Grumble)
      } else {
        this.pose(this.held ? "hold" : "idle");
        this.home(460);
      }
    }
    async catchBar(value) {
      this.setHeld({ type: "bar", value });
      this.pose("barCatch"); // his fingers close round its ends...
      setTimeout(() => this.poseName === "barCatch" && this.pose("hold"), 380); // ...and he holds it
      CQ.audio.play("zippy.catch");
      CQ.anim(this.body, [{ transform: "translateY(0)" }, { transform: "translateY(22px) scale(1.04,.96)" }, { transform: "translateY(0)" }], {
        duration: 360,
        easing: CQ.EASE.back,
        keep: false,
      });
      await this.home(480);
    }
    // Zippy says a line in his own voice, and only that: no speech bubble (review, 2026-11-07: "We can
    // have it in VO only"; again 2026-12-22 on "Phew! Good thing we checked!": "yh sirf VO mei rhene do").
    // His voice is a recording, or the device voice while his line has none: either way, no bubble. The
    // bubble is only for when his voice can't be heard (voice switched off, no voice on the device, or it
    // didn't play), so the line isn't lost. He's an animal, so he chirps first (his own real kinkajou
    // chirp) and the device voice speaks higher for him (VOICE_CFG.zippy in js/audio.js; asked
    // 2026-12-22: "iska voice thda animal voice krna pdega").
    async say(text, opts) {
      opts = opts || {};
      if (CQ.grumble) await CQ.grumble.quiet(); // never over a snore: it ends first
      const prev = this.poseName;
      const talkPose = this.held ? "holdTalk" : "talk";
      if (!opts.keepPose) this.pose(talkPose);
      const bubble = () => CQ.bubble.show(text, () => this.center(), { who: "zippy" });
      const clip = window.CQVoice && CQVoice.lookup(text);
      const voiced = CQ.audio.isEnabled("voice") && (clip || "speechSynthesis" in window);
      let owner = voiced ? null : bubble();
      CQ.audio.play("zippy.catch"); // one short chirp (0.2 s), then the words
      await CQ.sleep(220);
      const r = await CQ.audio.speak(CQ.speakable(text), { who: "zippy", line: text });
      if (!r || !r.spoken) {
        if (owner == null) owner = bubble();
        await CQ.sleep(Math.max(1100, text.split(" ").length * 330));
      }
      if (!opts.keepPose && this.poseName === talkPose) this.pose(prev === talkPose ? (this.held ? "hold" : "idle") : prev);
      if (owner != null) CQ.bubble.hide(false, owner);
    }
    tapped() {
      const now = performance.now();
      if (now - this.lastTap < 2500 || CQ.Give.dragging) return;
      if (!["idle", "hold"].includes(this.poseName)) return;
      this.lastTap = now;
      const prev = this.poseName;
      CQ.audio.play("zippy.giggle");
      CQ.bubble.flash(CONTENT.names.zippy.replace("!", ""), this.center(), { who: "name" });
      if (!this.held) {
        this.pose("laugh");
        setTimeout(() => {
          if (this.poseName === "laugh") this.pose(prev);
        }, 900);
      }
    }
    // Intro: Zippy drops in from above the screen on his tree root and swings to a stop.
    async dropIn() {
      this.swayAmp = 0;
      this.setHeld(null);
      this.pose("swing");
      this.setVisible(true);
      const y0 = -900; // starts fully above the screen
      const yEnd = L.ZIPPY.ay;
      this.A.y = y0;
      this.theta = -40;
      CQ.audio.play("zippy.whee");
      await CQ.tween(
        800,
        (k) => {
          this.A.y = CQ.lerp(y0, yEnd, k);
          this.theta = CQ.lerp(-40, 24, k);
        },
        CQ.ease.out,
        "zippy"
      );
      await CQ.tween(
        1800,
        (k, t) => {
          const tt = t * 1.8;
          this.theta = 24 * Math.exp(-2.3 * tt) * Math.cos(2 * Math.PI * 0.95 * tt);
        },
        CQ.ease.linear,
        "zippy"
      );
      this.theta = 0;
      this.swayAmp = 2.2;
      this.pose("idle");
    }
    // Out of the picture on his vine: a little swing back to the right for a run-up, then one big swing
    // down and up to the left that carries him away over the left edge.
    async swingAway(dur) {
      this.swayAmp = 0;
      const a = { th: this.theta, len: this.len };
      await CQ.tween(
        280,
        (k) => {
          this.theta = CQ.lerp(a.th, 20, k);
          this.len = CQ.lerp(a.len, this.baseLen, k);
        },
        CQ.ease.out,
        "zippy"
      );
      const x0 = this.A.x;
      return CQ.tween(
        dur || 1100,
        (k) => {
          const sw = CQ.ease.sine(k); // like a pendulum: fastest at the bottom of the swing
          this.theta = CQ.lerp(20, OFF_TH, sw);
          this.tilt = CQ.lerp(TILT, 0.6, sw);
          this.A.x = CQ.lerp(x0, OFF_X, CQ.ease.in(k)); // the swing carries him off at the end
        },
        CQ.ease.linear,
        "zippy"
      );
    }
    // Out of the picture, ready to swing back in (a new level).
    offstage() {
      CQ.stopTween("zippy");
      this.swayAmp = 0;
      this.A.x = OFF_X;
      this.theta = OFF_TH;
      this.tilt = 0.6;
      this.len = this.baseLen;
      this.update(0);
    }
    // In from the left edge on his vine: one big swing down and up to the right, then smaller swings
    // that settle at home (like his first entrance).
    async swingBack() {
      const x0 = this.A.x;
      const th0 = Math.min(this.theta, -30);
      this.swayAmp = 0;
      this.len = this.baseLen;
      await CQ.tween(
        1200,
        (k) => {
          this.A.x = CQ.lerp(x0, L.ZIPPY.ax, CQ.ease.out(k)); // the swing brings him in, then he swings on the spot
          this.theta = CQ.lerp(th0, 26, CQ.ease.sine(k));
          this.tilt = CQ.lerp(0.6, TILT, k);
        },
        CQ.ease.linear,
        "zippy"
      );
      await CQ.tween(
        1600,
        (k, t) => {
          const tt = t * 1.6;
          this.theta = 26 * Math.exp(-2.4 * tt) * Math.cos(2 * Math.PI * 0.9 * tt);
        },
        CQ.ease.linear,
        "zippy"
      );
      this.A.x = L.ZIPPY.ax;
      this.theta = 0;
      this.tilt = TILT;
      this.swayAmp = 2.2;
    }
    setVisible(on) {
      this.rig.style.visibility = on ? "visible" : "hidden"; // (his vine too: it is in his body)
    }
    // In front of the balance while he takes the crown (js/flow.js, swapOnPan): he, what he carries and
    // the sparkles round him are drawn over it, even while it is still lifted over a look that has just
    // ended (styles.css, #world.zippy-front; asked 2026-11-17: he and the crown went behind it).
    front(on) {
      CQ.world.root.classList.toggle("zippy-front", !!on);
    }
    reset() {
      this.front(false);
      this.A = { x: L.ZIPPY.ax, y: L.ZIPPY.ay };
      this.theta = 0;
      this.tilt = TILT;
      this.wearing = false;
      this.wornEl.classList.add("hidden");
      this.len = this.baseLen;
      this.swayAmp = 2.2;
      this.setHeld(null);
      this.setVisible(true);
      this.body.style.transform = "";
      this.pose("idle");
    }
  }

  // ================================================================== balance (art: new balance .png)
  // The balance is put together from the parts of "new balance .png" (cut into assets/balance/ by
  // tools/prepare_assets.py), laid out like the user's picture of the finished balance. Sizes are
  // "balance units": the whole balance, with everything on its pans, is drawn at scale S around the
  // pivot (the hub's centre). The parts are drawn at ART_K of their art size. ART says where they go,
  // in pixels measured on the sheet (GEOM.balance has where each cut part was on it).
  // Back to front: floor shadow, base, the leaves at the post's foot, post, pans (plate, rope hanger,
  // the things on the plate), beam (it tips), hub (it stays upright: the beam turns behind it). The
  // sheet's two leaves beside the hub (balLeafL/R) are left out. Re-measure ART if the sheet is replaced.
  const GB = window.GEOM.balance;
  const ART_K = 0.795; // sheet pixels -> balance units
  const ART = {
    pivot: { x: 1124.5, y: 171.5 }, // the hub's centre
    R: 425, // pivot to each hanging point, under the rope wrapped round the beam
    hangY: 58, // ...just below the beam: the hanger's knot tucks behind it
    beam: { axisY: 167, wrapL: 139, wrapR: 869, cutL: 170, cutR: 840 }, // between the cuts it is stretched, so the wraps sit at ±R
    knot: { x: 658.5, y: 254 }, // the top of the rope hanger's knot: it hangs from the hanging point
    ropeEnd: 682, // where the hanger's ropes end, on the plate's top
    plate: { x: 253, y: 434, top: 488 }, // the plate's centre, its top edge, and the line across its top (where the ropes land)
    post: { x: 1414, y: 24, at: 100 }, // the post's centre and top; its top goes `at` below the pivot, behind the hub
    base: { x: 1075, y: 432, at: 603 }, // the base's centre and top; its top goes `at` below the pivot
    feet: { x: 200, y: 922, k: 0.62, dx: 95, at: 683 }, // the three leaves (bottom centre), twice beside the post's foot; the post hides each inner leaf
  };
  const BAL = {
    // drawn size (1 = full size): 0.77 since 2026-11-23 (design review: "Make the scale the hero. Make it
    // ~10–15% bigger"; it was 0.7). GROW: how much bigger than before; the side views that frame the
    // balance zoom in that much less (CQ.ASIDE, Level 4's and 8's views, js/flow.js), so they look as
    // they did.
    S: 0.77,
    R: ART.R * ART_K, // pivot to each hanging point
    HANG_Y: ART.hangY * ART_K,
    PLATE_TOP: (ART.ropeEnd - ART.knot.y - 5 - (ART.plate.top - ART.plate.y)) * ART_K, // hanging point down to the plate's top edge
  };
  // Things stand on the plate's top, a little in front of the line across it.
  BAL.ITEMS_Y = BAL.PLATE_TOP + (ART.plate.top - ART.plate.y + 7) * ART_K;
  BAL.PAN_BOTTOM = BAL.PLATE_TOP + IM().balPlate.h * ART_K; // hanging point down to the plate's bottom
  BAL.FLOOR = (ART.base.at + IM().balBase.h) * ART_K; // pivot down to the bottom of the base
  BAL.HUB_R = (IM().balHub.w / 2) * ART_K;
  BAL.GROW = BAL.S / 0.7;
  // Coins on a pan rest on one another (coinPile, below): side by side their rims just meet (COIN_TOUCH,
  // centre to centre), and a coin above sits in the dip between two below, touching both. PLATE_ROOM: how
  // far the things on a plate can spread, rim to rim.
  BAL.COIN_TOUCH = L.COIN_W - 2;
  BAL.PLATE_ROOM = IM().balPlate.w * ART_K - 6;
  CQ.BAL = BAL;

  // A pile of n coins standing on edge, the way round things rest on one another (asked 2026-11-27: the
  // rows of 5 stood one straight above another with a gap, so the top row hung in the air, "make this
  // like they rest in each other, natural look"; the rows of 5 came from the design review of
  // 2026-11-23, "Lay them out in a clear grid (rows of 5, like a ten-frame)", and the coins still never
  // cover one another where there is room). The bottom row stands on the plate; each coin above sits in
  // the dip between two coins of the row under it, touching both, so each row has a coin fewer than the
  // row below and sits in its middle (5 + 2 for 7, 5 + 4 + 2 for 11). base: the most coins in the bottom
  // row (more if n coins could not rest on that many: coinBase); step: centre to centre along a row (less
  // than COIN_TOUCH on a crowded pan: the coins of a row then overlap a little, like a fanned heap, and
  // still rest on one another). Gives each coin's centre x from the pile's middle, its bottom y (up is
  // negative), its row and its place in the row, in counting order: the bottom row first, left to right.
  function coinBase(n, base) {
    let b = Math.min(n, base);
    while ((b * (b + 1)) / 2 < n) b++;
    return b;
  }
  function coinPile(n, base, step) {
    const touch = BAL.COIN_TOUCH;
    const rise = Math.sqrt(touch * touch - (step / 2) * (step / 2)); // up a row: the dip's depth
    const out = [];
    let below = null; // the x's of the row under this one
    for (let r = 0, left = n; left > 0; r++) {
      let xs;
      if (!below) {
        const k = coinBase(n, base);
        xs = Array.from({ length: k }, (_, i) => (i - (k - 1) / 2) * step);
      } else {
        const dips = below.slice(1).map((x, j) => (below[j] + x) / 2);
        const k = Math.min(dips.length, left);
        const from = Math.floor((dips.length - k) / 2);
        xs = dips.slice(from, from + k);
      }
      xs.forEach((x, i) => out.push({ x, y: -r * rise, row: r, i }));
      below = xs;
      left -= xs.length;
    }
    return out;
  }
  // how wide such a pile is: its bottom row
  const coinPileW = (n, base, step) => (n ? (coinBase(n, base) - 1) * step + L.COIN_W : 0);
  // Level 8's coins in neat rows, so they can be counted at a glance (from Zippy's Crown Quest Part 2): one
  // row of up to 6; more in two rows, or three, as even as they can be, the fuller rows at the bottom
  // (19: 7 + 7 + 5), each row standing on the one under it (a full row right on top of the one below, a
  // shorter one in the dips between its coins), never more than `avail` across. per: coins in a row (a
  // group's two rows, for one). Gives the grid's width and each coin's centre x from its middle, its bottom
  // y (up is negative), and its row, in counting order: the bottom row first, left to right.
  function coinRows(n, avail, per) {
    if (!n) return { w: 0, h: 0, pos: [] };
    const STEP = BAL.COIN_TOUCH;
    const fits = (k) => (k - 1) * STEP + L.COIN_W <= avail;
    if (!per) {
      for (let r = 1; r <= 4; r++) {
        per = Math.ceil(n / r);
        if ((r === 1 && n > 6) || (per > 6 && r < 3)) continue;
        if (fits(per) || r === 4) break;
      }
    }
    const sizes = [];
    for (let left = n; left > 0; left -= per) sizes.push(Math.min(per, left));
    const pos = [];
    let y = 0;
    sizes.forEach((sz, r) => {
      if (r) y -= (sizes[r - 1] - sz) % 2 ? Math.sqrt(STEP * STEP - (STEP / 2) * (STEP / 2)) : STEP; // (in the dips, or right on top)
      for (let i = 0; i < sz; i++) pos.push({ x: (i - (sz - 1) / 2) * STEP, y, row: r });
    });
    return { w: (sizes[0] - 1) * STEP + L.COIN_W, h: L.COIN_W - y, pos };
  }
  // A pan's things for a coin-by-coin balance: { crowns, coins } -> item specs, the crowns first (or a gold
  // bar of `bar` units in each crown's place), then the coins beside them
  CQ.panSpecs = function (p, bar) {
    const out = [];
    for (let i = 0; i < (p.crowns || 0); i++) out.push(bar ? { type: "bar", value: bar, slot: "main" } : { type: "crown", slot: "main" });
    for (let i = 0; i < (p.coins || 0); i++) out.push({ type: "coin", slot: "extra" });
    return out;
  };
  // On-pan sizes in stage pixels (for bars and crowns flying to and from the pans).
  L.PAN_BAR_PX = L.PAN_BAR_W * BAL.S;
  L.CROWN_PX = L.CROWN_W * BAL.S;

  // Draw an image onto a canvas as soon as it is ready (it is preloaded, so normally at once).
  const imgCache = {};
  function artImage(key) {
    if (!imgCache[key]) {
      const i = new Image();
      i.src = IM()[key].src;
      imgCache[key] = i;
    }
    return imgCache[key];
  }
  function whenReady(img, fn) {
    if (img.complete && img.naturalWidth) fn();
    else img.addEventListener("load", fn, { once: true });
  }

  // One part at ART_K (times k): its point (ax, ay) on the sheet lands at (x, y), in balance units.
  // turn: degrees, about that point.
  function part(key, parent, ax, ay, x, y, cls, k, turn) {
    k = ART_K * (k || 1);
    const im = IM()[key];
    const o = GB[key];
    const e = CQ.img(key, "bal-art " + (cls || ""), parent);
    const ox = (ax - o.x) * k;
    const oy = (ay - o.y) * k;
    Object.assign(e.style, { width: im.w * k + "px", height: im.h * k + "px", left: x - ox + "px", top: y - oy + "px" });
    if (turn) {
      e.style.transformOrigin = `${ox}px ${oy}px`;
      e.style.transform = `rotate(${turn}deg)`;
    }
    return e;
  }

  // The beam, with its middle (between the two rope wraps) stretched so the wraps sit at ±R. It
  // turns about the pivot: the point midway between the wraps, on its axis.
  function beamCanvas() {
    const B = ART.beam;
    const im = IM().balBeam;
    const o = GB.balBeam;
    const cutL = B.cutL - o.x;
    const cutR = B.cutR - o.x;
    const mid = 2 * ART.R - (B.cutL - B.wrapL) - (B.wrapR - B.cutR); // the stretched middle's width
    const W = Math.round(cutL + mid + (im.w - cutR));
    const c = document.createElement("canvas");
    c.width = W;
    c.height = im.h;
    c.className = "bal-art bal-beam";
    whenReady(artImage("balBeam"), () => {
      const g = c.getContext("2d");
      const img = artImage("balBeam");
      g.drawImage(img, 0, 0, cutL, im.h, 0, 0, cutL, im.h); // left end + wrap
      g.drawImage(img, cutL, 0, cutR - cutL, im.h, cutL, 0, mid, im.h); // the middle, stretched
      g.drawImage(img, cutR, 0, im.w - cutR, im.h, cutL + mid, 0, im.w - cutR, im.h); // right wrap + end
    });
    const k = ART_K;
    const cx = B.wrapL - o.x + ART.R; // the pivot, in the canvas
    const cy = B.axisY - o.y;
    Object.assign(c.style, { width: W * k + "px", height: im.h * k + "px", left: -cx * k + "px", top: -cy * k + "px" });
    c.style.transformOrigin = `${cx * k}px ${cy * k}px`;
    return c;
  }

  // The parts that stay still, behind the pans: base, the leaves at the post's foot, and the post.
  function standParts(parent) {
    const A = ART;
    const k = ART_K;
    part("balBase", parent, A.base.x, A.base.y, 0, A.base.at * k, "bal-base");
    [-1, 1].forEach((side) => part("balLeaves", parent, A.feet.x, A.feet.y, side * A.feet.dx * k, A.feet.at * k, "bal-feet", A.feet.k));
    part("balPost", parent, A.post.x, A.post.y, 0, A.post.at * k, "bal-post");
  }
  // The hub, in front of the beam.
  function hubPart(parent) {
    return part("balHub", parent, ART.pivot.x, ART.pivot.y, 0, 0, "bal-hub");
  }
  // One pan, at its hanging point (its group follows the beam): the plate, its rope hanger, and the
  // things on the plate in front of both.
  function panParts(group) {
    part("balPlate", group, ART.plate.x, ART.plate.y, 0, BAL.PLATE_TOP, "bal-plate");
    part("balHanger", group, ART.knot.x, ART.knot.y, 0, 0, "bal-hanger");
    const items = CQ.el("div", "bal-items", group);
    CQ.pos(items, 0, BAL.ITEMS_Y);
    return items;
  }
  // A soft shadow on the floor under the base, in a warm pool of light that spreads round the balance
  // (design review, 2026-11-23: "Make the scale the hero… add a soft vignette or a light pool under it").
  function shadows(parent) {
    const pool = CQ.el("div", "bal-pool", parent);
    const pr = (IM().balBase.w / 2) * ART_K * 3.1;
    CQ.box(pool, -pr, BAL.FLOOR - 120, pr * 2, 240);
    const sh = CQ.el("div", "bal-shadow", parent);
    const rx = (IM().balBase.w / 2) * ART_K * 1.05;
    CQ.box(sh, -rx, BAL.FLOOR - 18, rx * 2, 36);
  }

  // A small, complete balance (formula screen, intro thought bubble). opts: { width, left: 'bar',
  // right: 'coins3' }. A parent with .tip tips it (CSS; --tl and --tr say where its pans go).
  CQ.miniBalance = function (opts) {
    opts = opts || {};
    const w = opts.width || 150;
    const halfW = BAL.R + (IM().balPlate.w / 2) * ART_K + 6; // the whole balance, in balance units
    const top = 200 * ART_K; // the frame's top, above the pivot (a little above the hub)
    const s = w / (2 * halfW);
    const box = CQ.el("div", "mini-bal");
    Object.assign(box.style, { width: w + "px", height: Math.round((top + BAL.FLOOR + 10) * s) + "px" });
    const rig = CQ.el("div", "mini-rig", box);
    rig.style.transform = `translate(${halfW * s}px, ${top * s}px) scale(${s})`;
    shadows(rig);
    standParts(rig);
    [
      ["l", -1, opts.left],
      ["r", 1, opts.right],
    ].forEach(([n, side, what]) => {
      const holder = CQ.el("div", "mini-side", rig);
      holder.style.transform = `translate(${side * BAL.R}px, ${BAL.HANG_Y}px)`;
      const g = CQ.el("div", `mb-pan mb-pan-${n}`, holder);
      // tipped 14°, its hanging point turns about the pivot
      const th = 14 * deg;
      const x = side * BAL.R;
      const y = BAL.HANG_Y;
      box.style.setProperty(`--t${n}`, `translate(${(x * Math.cos(th) - y * Math.sin(th) - x).toFixed(1)}px, ${(x * Math.sin(th) + y * Math.cos(th) - y).toFixed(1)}px)`);
      const items = panParts(g);
      if (what && what.tag != null) {
        // (practice's balance, design review 2026-11-23: the side of the equation written on its pan)
        CQ.el("div", "mini-tag", items, CQ.rich(String(what.tag)));
      } else if (what === "crown") {
        // (practice's balance, design review 2026-11-23: the crown on one side)
        const cr = CQ.img("crown", "mini-item", items);
        Object.assign(cr.style, { width: "170px", left: "-85px", top: "-104px" });
      } else if (what === "bar") {
        const b = CQ.img("bar", "mini-item", items);
        Object.assign(b.style, { width: "160px", left: "-80px", top: "-74px" });
      } else if (what === "coins3") {
        [-70, 0, 70].forEach((cx) => {
          const c = CQ.el("div", "mini-item mini-coin", items, '<span class="one">1</span>');
          Object.assign(c.style, { left: cx - 32 + "px", top: "-64px" });
        });
      }
    });
    CQ.el("div", "mb-beam", rig).appendChild(beamCanvas());
    hubPart(rig);
    return box;
  };

  // ================================================================== Balance scale
  class Balance {
    constructor(layer) {
      const BX = L.BX;
      const PY = L.PIVOT_Y;
      this.layer = layer;
      this.R = BAL.R;
      this.angle = 0;
      this.vel = 0;
      this.target = 0;
      this.items = { left: [], right: [] };
      this.rows = [4, 4, 4];
      this.crownMass = 5;
      this.itemK = 1; // crowns and bars are drawn smaller in Level 9, so two crowns and a bar fit on a pan
      this.counting = false;
      this.countN = 0;

      // Everything below is placed relative to the pivot inside one scaled container.
      this.rig = CQ.el("div", "bal-rig", layer);
      this.rig.style.transform = `translate(${BX}px, ${PY}px) scale(${BAL.S})`;
      const rig = this.rig;
      shadows(rig);
      standParts(rig);
      this.sides = {};
      ["left", "right"].forEach((side) => {
        const g = CQ.el("div", "bal-side " + side, rig);
        this.sides[side] = { g, items: panParts(g) };
      });
      this.beam = rig.appendChild(beamCanvas());
      this.hub = hubPart(rig);
      this.level = true;
      this.setEmblem(true, true);
      // The level's equation (x + 3 = 9), and after a swap its answer, for screen readers only: it is not
      // shown over the balance (asked 2026-11-05), so the scene keeps to the balance. The equation is
      // written out where it is worked with: the formula screen, the check, Levels 8–9's steps.
      this.sign = CQ.el("div", "eq-sign sr-only", layer);
      this.pendingClang = false;
      CQ.ticker.add((dt) => this.step(dt));
      this.apply();
    }
    step(dt) {
      const k = 32; // a soft spring: the beam tips and settles slowly enough to watch
      const c = 6.2;
      const acc = -k * (this.angle - this.target) - c * this.vel;
      this.vel += acc * dt;
      this.angle += this.vel * dt;
      if (Math.abs(this.angle - this.target) < 0.02 && Math.abs(this.vel) < 0.02) {
        this.angle = this.target;
        this.vel = 0;
      }
      if (this.pendingClang && Math.abs(this.angle - this.target) < Math.abs(this.target) * 0.12) {
        this.pendingClang = false;
        CQ.audio.play("balance.clang");
      }
      this.apply();
    }
    // Balance units (relative to the pivot) -> stage position.
    toWorld(p) {
      return { x: L.BX + p.x * BAL.S, y: L.PIVOT_Y + p.y * BAL.S };
    }
    apply() {
      const th = this.angle * deg;
      const c = Math.cos(th);
      const s = Math.sin(th);
      this.beam.style.transform = `rotate(${this.angle}deg)`;
      // the hanging points (just under the beam) turn with it about the pivot
      const hy = BAL.HANG_Y;
      this.localEnds = {
        left: { x: -this.R * c - hy * s, y: -this.R * s + hy * c },
        right: { x: this.R * c - hy * s, y: this.R * s + hy * c },
      };
      // stage positions of the two hanging points (used by labels, flights and Zippy)
      this.ends = { left: this.toWorld(this.localEnds.left), right: this.toWorld(this.localEnds.right) };
      this.sides.left.g.style.transform = `translate(${this.localEnds.left.x}px, ${this.localEnds.left.y}px)`;
      this.sides.right.g.style.transform = `translate(${this.localEnds.right.x}px, ${this.localEnds.right.y}px)`;
    }
    makeItem(spec) {
      const im = IM();
      let el;
      let w;
      let h;
      if (spec.type === "crown") {
        el = CQ.img("crown", "pan-item crown");
        w = this.crownW();
        h = (w * im.crown.h) / im.crown.w;
      } else if (spec.type === "coin") {
        el = CQ.el("div", "pan-item coin", null, '<span class="one">1</span><span class="count"></span>');
        w = h = L.COIN_W;
      } else {
        el = CQ.el("div", "pan-item pbar", null, `<span class="num">${spec.value}</span>`);
        w = (spec.w || L.PAN_BAR_W) * this.itemK;
        if (this.itemK !== 1) el.firstChild.style.fontSize = Math.round(54 * Math.sqrt(this.itemK)) + "px"; // small bars keep a readable number
        h = (w * im.bar.h) / im.bar.w;
      }
      el.style.width = w + "px";
      el.style.height = h + "px";
      const it = { type: spec.type, value: spec.value, el, w, h, slot: spec.slot || (spec.type === "crown" ? "main" : "extra") };
      if (spec.type === "coin") {
        el.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          this.countCoin(it);
        });
      }
      return it;
    }
    // A heavier crown is a bigger crown. Its width goes with the cube root of its mass (like a real
    // gold crown: twice the gold is 1.26 times as wide), L.CROWN_W at 5 units.
    crownW() {
      return L.CROWN_W * this.itemK * Math.cbrt(this.crownMass / 5);
    }
    // A faded ("ghost") item is only a reminder of where something was: it has no mass.
    mass(side) {
      return this.items[side].reduce((m, it) => m + (it.ghost ? 0 : it.type === "coin" ? 1 : it.type === "bar" ? it.value : this.crownMass), 0);
    }
    ghost(it, on) {
      it.ghost = !!on;
      it.el.classList.toggle("ghost", !!on);
    }
    setPan(side, specs, opts) {
      opts = opts || {};
      this.sides[side].items.innerHTML = "";
      if (opts.rows) this.rows = opts.rows;
      this.items[side] = specs.map((s) => this.makeItem(s));
      this.items[side].forEach((it) => this.sides[side].items.appendChild(it.el));
      this.layout(side);
    }
    addItem(side, spec, index) {
      const it = this.makeItem(spec);
      if (index == null) this.items[side].push(it);
      else this.items[side].splice(index, 0, it);
      this.sides[side].items.appendChild(it.el);
      this.layout(side);
      return it;
    }
    removeItem(it) {
      ["left", "right"].forEach((side) => {
        const i = this.items[side].indexOf(it);
        if (i >= 0) this.items[side].splice(i, 1);
      });
      it.el.remove();
    }
    // The swap: a new thing stands in another's place on the same pan. It starts hidden (it shows when
    // what flies there lands), and the rest of the pan glides over to make room instead of jumping.
    // keepOld: the old thing stays on show where it is (no longer weighed) until the caller removes its
    // element, so the pan is never empty while the new one is on its way.
    replaceItem(old, spec, keepOld) {
      const side = this.sideOf(old);
      const at = this.items[side].indexOf(old);
      const was = new Map(this.items[side].map((it) => [it, { x: it.x, y: it.y }]));
      this.items[side].splice(at, 1);
      if (!keepOld) old.el.remove();
      const it = this.addItem(side, spec, at);
      it.el.style.visibility = "hidden";
      this.items[side].forEach((o) => {
        const p = was.get(o);
        if (!p || (p.x === o.x && p.y === o.y)) return;
        CQ.anim(o.el, [{ transform: `translate(${p.x - o.x}px, ${p.y - o.y}px)` }, { transform: "translate(0px, 0px)" }], {
          duration: 420,
          easing: CQ.EASE.out,
          keep: false,
        });
      });
      return it;
    }
    sideOf(it) {
      return this.items.left.includes(it) ? "left" : "right";
    }
    find(side, pred) {
      return this.items[side].find(pred);
    }
    layout(side) {
      const items = this.items[side];
      const pos = this.p2 ? this.layoutP2(items, side) : side === "left" ? this.layoutLeft(items) : this.layoutRight(items);
      items.forEach((it, i) => {
        const p = pos[i] || { x: 0, y: 0, z: 1 };
        it.x = p.x;
        it.y = p.y;
        CQ.box(it.el, p.x - it.w / 2, p.y - it.h, it.w, it.h);
        it.el.style.zIndex = p.z || 1;
      });
    }
    layoutLeft(items) {
      const res = new Map();
      // a pile of coins (coinPile) with its middle at x (the coins of a row further right in front)
      const pile = (coins, base, step, x) =>
        coinPile(coins.length, base, step).forEach((p, i) => res.set(coins[i], { x: x + p.x, y: p.y, z: 3 + p.row * 6 + p.i }));
      // Coins gathered into one group (a value put in for x, with the coins that were beside it): one
      // pile, like the right pan's.
      const group = items.filter((it) => it.slot === "group");
      pile(group, 5, BAL.COIN_TOUCH, 0);
      const rest = items.filter((it) => it.slot !== "group");
      const main = rest.filter((it) => it.slot === "main");
      const subst = rest.filter((it) => it.slot === "subst"); // coins put in for x, where the crown stood
      const extra = rest.filter((it) => it.slot !== "main" && it.slot !== "subst");
      const coins = extra.filter((it) => it.type === "coin");
      const bars = extra.filter((it) => it.type === "bar");
      // The coins put in for x and the coins beside them are two groups, well apart, so 4 + 3 can be seen
      // on the pan (review, 2026-11-13: "Show four replacement coins and three additional coins as distinct
      // groups"). Each is a pile as narrow as coins can rest (two in the bottom row, more where they could
      // not hold the rest), and where the two, or the crown and its coins, would run past the plate's
      // rims, the two groups first come a little closer, then the coins of a row overlap a little (the
      // same size as ever: a coin weighs 1 unit on either pan), never so much that a coin's 1, or its
      // count when counted, is covered (Level 6's check, 8 or 7 coins for x and 4 beside them, the most).
      const two = subst.length > 0 && coins.length > 0;
      const MAIN_GAP = -10;
      const crownsW = main.reduce((w, m) => w + m.w, 0) + Math.max(0, main.length - 1) * MAIN_GAP;
      const widths = (step, twoGap) => {
        const subW = coinPileW(subst.length, 2, step);
        const extraW = Math.max(coinPileW(coins.length, 2, step), bars.length ? bars[0].w : 0);
        const mainW = crownsW + subW;
        const gap = mainW && extraW ? (two ? twoGap : 8) : 0;
        return { subW, extraW, mainW, gap, all: mainW + gap + extraW };
      };
      let step = BAL.COIN_TOUCH;
      const over = (twoGap) => widths(step, twoGap).all - BAL.PLATE_ROOM;
      const twoGap = Math.max(20, 30 - Math.max(0, over(30)));
      const gaps = (subst.length ? coinBase(subst.length, 2) - 1 : 0) + (coins.length ? coinBase(coins.length, 2) - 1 : 0);
      if (over(twoGap) > 0 && gaps) step = Math.max(L.COIN_W * 0.7, step - over(twoGap) / gaps);
      const w = widths(step, twoGap);
      // the crown (or crowns, side by side: two crowns overlap a little), or the coins put in for x in
      // its place, then what lies beside them
      let x0 = -w.all / 2;
      let mx = x0;
      main.forEach((m) => {
        res.set(m, { x: mx + m.w / 2, y: 0, z: 2 });
        mx += m.w + MAIN_GAP;
      });
      pile(subst, 2, step, x0 + w.subW / 2);
      x0 += w.mainW + w.gap;
      pile(coins, 2, step, x0 + w.extraW / 2);
      bars.forEach((b, i) => res.set(b, { x: x0 + w.extraW / 2, y: -i * 64, z: 3 + i }));
      return items.map((it) => res.get(it));
    }
    layoutRight(items) {
      const coins = items.filter((it) => it.type === "coin");
      const bars = items.filter((it) => it.type !== "coin");
      const res = new Map();
      if (bars.length) {
        const total = bars.reduce((s, b) => s + b.w, 0) + (bars.length - 1) * 12;
        let x = -total / 2;
        bars.forEach((b) => {
          res.set(b, { x: x + b.w / 2, y: 0, z: 2 });
          x += b.w + 12;
        });
      }
      // one pile resting on the plate, up to 5 in the bottom row (coinPile: 5 + 2 for 7, 5 + 4 + 2 for 11;
      // fewer than 6: one row, in the middle)
      coinPile(coins.length, 5, BAL.COIN_TOUCH).forEach((p, i) => res.set(coins[i], { x: p.x, y: p.y, z: 3 + p.row * 6 + p.i }));
      return items.map((it) => res.get(it));
    }
    // A coin-by-coin balance (Level 8, laid out as in Zippy's Crown Quest Part 2): the crowns, or the gold
    // bars in their places, side by side and never over one another, then the coins beside them in neat rows
    // (coinRows), all of it in the middle of the plate. Shared into two equal groups (it.grp "a" / "b", set by
    // js/flow.js), each group is a block of its own, its coins in two rows, the two blocks a little apart, and
    // where each stands is kept (this.blocks) for the dashed box round it (groupBoxes).
    layoutP2(items, side) {
      const res = new Map();
      const room = BAL.PLATE_ROOM - 16;
      const CG = 4; // between two crowns
      const GAP = 14; // between the crowns and the coins
      const block = (list, avail, grouped) => {
        const main = list.filter((it) => it.slot === "main" || it.type === "crown");
        const coins = list.filter((it) => it.type === "coin");
        const mainW = main.reduce((w, m) => w + m.w, 0) + Math.max(0, main.length - 1) * CG;
        const gap = main.length && coins.length ? GAP : 0;
        // in a group, two rows if they fit, otherwise as many to a row as fit beside each other in the
        // group's half of the plate (Level 8's 16 coins: two stacks of 2 × 4, the 4 × 4 block cut in two;
        // in two rows of 4 they ran far past the plate's rims: review, 2026-12-22, "The coins are not on the
        // balance")
        const fit = Math.max(1, Math.floor((avail - mainW - gap - L.COIN_W) / BAL.COIN_TOUCH) + 1);
        const per = grouped && coins.length > 2 ? Math.min(Math.ceil(coins.length / 2), fit) : 0;
        const grid = coinRows(coins.length, avail - mainW - gap, per);
        const h = Math.max(grid.h, ...main.map((m) => m.h), 0);
        return { main, coins, mainW, gap, grid, w: mainW + gap + grid.w, h };
      };
      const place = (b, x0) => {
        let x = x0;
        b.main.forEach((m) => {
          res.set(m, { x: x + m.w / 2, y: 0, z: 2 });
          x += m.w + CG;
        });
        const gx = x0 + b.mainW + b.gap + b.grid.w / 2;
        b.coins.forEach((c, i) => {
          const q = b.grid.pos[i];
          res.set(c, { x: gx + q.x, y: q.y, z: 3 + q.row * 8 + i });
        });
      };
      const grouped = items.some((it) => it.grp);
      this.blocks = this.blocks || {};
      if (grouped) {
        const GRP = 40; // between the two groups
        const A = block(items.filter((it) => it.grp !== "b"), (room - GRP) / 2, true);
        const B = block(items.filter((it) => it.grp === "b"), (room - GRP) / 2, true);
        const x0 = -(A.w + GRP + B.w) / 2;
        place(A, x0);
        place(B, x0 + A.w + GRP);
        this.blocks[side] = [
          { g: "a", x0, x1: x0 + A.w, h: A.h },
          { g: "b", x0: x0 + A.w + GRP, x1: x0 + A.w + GRP + B.w, h: B.h },
        ];
      } else {
        const b = block(items, room, false);
        place(b, -b.w / 2);
        this.blocks[side] = null;
      }
      return items.map((it) => res.get(it));
    }
    // A dashed box round each of a pan's two equal groups, the first lilac, the second pink, a soft tint in
    // each, behind the things in it; it pops in round them. on false: they go.
    groupBoxes(side, on) {
      const host = this.sides[side].items;
      host.querySelectorAll(".grp-box").forEach((e) => {
        if (on !== false) return e.remove();
        CQ.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: CQ.EASE.in, keep: false }).then(() => e.remove());
      });
      if (on === false || !this.blocks || !this.blocks[side]) return;
      const PAD = 12;
      this.blocks[side].forEach((bk, i) => {
        const e = CQ.el("div", "grp-box pan-grp grp-" + bk.g);
        host.insertBefore(e, host.firstChild);
        CQ.box(e, bk.x0 - PAD, -bk.h - PAD, bk.x1 - bk.x0 + 2 * PAD, bk.h + PAD + 6);
        const kf = CQ.motion.reduced
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: "scale(.85)" },
              { opacity: 1, transform: "scale(1)" },
            ];
        CQ.anim(e, kf, { duration: 320, delay: i * 120, easing: CQ.EASE.back, keep: false });
      });
    }
    // While a line is about one pan, the other pan, its plate, ropes and all on it, steps back (golden.css,
    // .bal-side.aside). side: the pan talked about; null: both pans as they were.
    onlySide(side) {
      ["left", "right"].forEach((sd) => this.sides[sd].g.classList.toggle("aside", !!side && sd !== side));
    }
    // World position of an item's centre (follows the beam).
    itemCenter(it) {
      const e = this.localEnds[this.sideOf(it)];
      return this.toWorld({ x: e.x + it.x, y: e.y + BAL.ITEMS_Y + it.y - it.h / 2 });
    }
    panCenter(side) {
      const e = this.localEnds[side];
      return this.toWorld({ x: e.x, y: e.y + BAL.ITEMS_Y - 40 });
    }
    evaluate(opts) {
      opts = opts || {};
      const d = this.mass("right") - this.mass("left");
      const t = d === 0 ? 0 : Math.sign(d) * Math.min(16, 10 + 2 * Math.abs(d));
      const changed = t !== this.target;
      this.target = t;
      if (opts.instant) {
        this.angle = t;
        this.vel = 0;
        this.apply();
      } else if (changed && t !== 0) {
        CQ.audio.play("balance.creak");
        this.pendingClang = true;
      }
      this.setEmblem(d === 0, opts.instant);
      return d;
    }
    wobble(v) {
      this.vel += v || 9;
    }
    // Level or not: said for screen readers on the hub, and a flash at the hub when it changes.
    setEmblem(eq, quiet) {
      const was = this.level;
      this.level = eq;
      this.hub.alt = eq ? "The balance is level: both sides are equal" : "The balance is tipped: the sides are not equal";
      if (!quiet && was !== eq) this.flashEmblem();
    }
    flashEmblem() {
      CQ.anim(this.hub, [{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], {
        duration: 520,
        easing: CQ.EASE.back,
        keep: false,
        essential: true,
      });
      CQ.fx.ring(this.layer, L.BX, L.PIVOT_Y, this.level ? "#2BB673" : "#C8473B"); // with the balance, wherever it stands
    }
    // The formula screen: the balance stays bright and sharp in its place while the rest of the scene
    // goes dark, darkest at the right where the maths is written (styles.css, #world.presenting; the view
    // glides to it in CQ.notebook). false brings the scene back. instant: at once (a chapter jump).
    present(on, instant) {
      const root = CQ.world.root;
      if (instant) root.classList.add("snap");
      root.classList.toggle("presenting", !!on);
      if (instant) {
        void root.offsetWidth;
        root.classList.remove("snap");
      }
    }
    setSign(text) {
      this.sign.textContent = text ? CQ.speakable(text) : "";
    }
    // Coin counting: tap coins to count them (1, 2, 3…), rising clinks. The running count shows on
    // the coin's own face, so a coin in the row above can never hide it.
    markCount(it, n) {
      it.counted = true;
      it.el.classList.add("counted");
      const c = it.el.querySelector(".count");
      c.textContent = n;
      c.classList.toggle("two", n >= 10);
    }
    countCoin(it) {
      if (!this.counting || it.counted) return;
      this.countN++;
      this.markCount(it, this.countN);
      CQ.audio.play("coin.clink", { index: this.countN });
    }
    clearCounts() {
      this.countN = 0;
      ["left", "right"].forEach((side) =>
        this.items[side].forEach((it) => {
          if (it.type !== "coin") return;
          it.counted = false;
          it.el.classList.remove("counted");
          it.el.querySelector(".count").textContent = "";
          it.el.querySelector(".count").classList.remove("two");
        })
      );
    }
    async autoCount(side, startAt) {
      this.clearCounts();
      this.countN = startAt || 0;
      // counting on from x's value: the coins put in for x (CQ.xPan) are that value already
      const coins = this.items[side].filter((it) => it.type === "coin" && !it.forX);
      for (const c of coins) {
        this.countN++;
        this.markCount(c, this.countN);
        CQ.audio.play("coin.clink", { index: this.countN });
        await CQ.run.wait(360);
      }
      return this.countN;
    }
    glowItems(side, pred, on) {
      this.items[side].forEach((it) => {
        if (!pred || pred(it)) it.el.classList.toggle("glow", on !== false);
      });
    }
    clearGlow() {
      ["left", "right"].forEach((s) => this.items[s].forEach((it) => it.el.classList.remove("glow")));
    }
    // Each pan, its plate and all on it, glows in its side's colour: the left like the LHS (teal), the
    // right like the RHS (orange); with the sides interchanged (swapPans), each lot keeps its own colour on
    // the other pan, like its side of the equation. (on false: stops, both colours on both pans. Each pan
    // used to lose only its own side's colour, so the colours of an interchange stayed on, crossed, for the
    // rest of the game: asked 2026-12-24, "Both pans are highlighted throughout".)
    glowSides(on) {
      const lhs = this.swapped ? "right" : "left";
      ["left", "right"].forEach((side) => {
        const own = on === false ? null : side === lhs ? "glow-lhs" : "glow-rhs";
        const plate = this.sides[side] && this.sides[side].g.querySelector(".bal-plate");
        [plate, ...this.items[side].map((it) => it.el)].forEach((el) => el && ["glow-lhs", "glow-rhs"].forEach((cls) => el.classList.toggle(cls, cls === own)));
      });
    }
    // The two pans' things change places, each lot keeping how it lies (Level 4's "Both sides are equal,
    // even if we interchange them.", as x + 3 = 8 turns round to 8 = x + 3 beside it: review, 2026-12-22,
    // "we can interchange the balance LHS and RHS as well with the equation"). The left pan's things go
    // over in a high arc, the right pan's under them in a low one, both in front of the post, each lot
    // keeping its glow (its plate's too). Called again, they go back. instant: at once (a jump, the
    // screen closing). The sides weigh the same, so the beam stays level. Resolves when they have landed.
    swapPans(instant, ms) {
      this.landSwap();
      const other = { left: "right", right: "left" };
      const from = { left: this.items.left, right: this.items.right };
      const ends = { left: { ...this.localEnds.left }, right: { ...this.localEnds.right } };
      this.items = { left: from.right, right: from.left }; // (what is asked of the balance from now on is right)
      this.swapped = !this.swapped;
      const plate = (sd) => this.sides[sd].g.querySelector(".bal-plate");
      ["glow-lhs", "glow-rhs"].forEach((cls) => {
        const was = { left: plate("left").classList.contains(cls), right: plate("right").classList.contains(cls) };
        plate("left").classList.toggle(cls, was.right);
        plate("right").classList.toggle(cls, was.left);
      });
      const fly = CQ.el("div", "bal-fly", this.rig);
      const run = {
        land: () => {
          if (this.swapping !== run) return;
          this.swapping = null;
          ["left", "right"].forEach((sd) =>
            from[sd].forEach((it) => {
              this.sides[other[sd]].items.appendChild(it.el);
              CQ.box(it.el, it.x - it.w / 2, it.y - it.h);
            })
          );
          fly.remove();
        },
      };
      this.swapping = run;
      if (instant) {
        run.land();
        return Promise.resolve();
      }
      const reduced = CQ.motion.reduced;
      const dur = ms || (reduced ? 600 : 1100);
      const flights = [];
      ["left", "right"].forEach((sd) => {
        const a = ends[sd];
        const b = ends[other[sd]];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const arc = sd === "left" ? -190 : 50; // (over, and under it)
        from[sd].forEach((it) => {
          fly.appendChild(it.el);
          CQ.box(it.el, a.x + it.x - it.w / 2, a.y + BAL.ITEMS_Y + it.y - it.h);
          let kf;
          if (reduced)
            kf = [
              { opacity: 1, translate: "0px 0px" },
              { opacity: 0, translate: "0px 0px", offset: 0.5 },
              { opacity: 0, translate: `${dx}px ${dy}px`, offset: 0.5 },
              { opacity: 1, translate: `${dx}px ${dy}px` },
            ];
          else {
            kf = [];
            for (let i = 0; i <= 16; i++) {
              const t = i / 16;
              const e = CQ.ease.inOut(t);
              kf.push({ translate: `${dx * e}px ${dy * e + arc * 4 * t * (1 - t)}px` });
            }
          }
          flights.push(CQ.anim(it.el, kf, { duration: dur, easing: "linear", keep: false, essential: true }));
        });
      });
      return Promise.all(flights).then(() => run.land());
    }
    // A swap of the pans on its way lands at once.
    landSwap() {
      if (this.swapping) this.swapping.land();
    }
    // The pans' things back where they began (the formula screen moving on, closing, a jump).
    unswap(animated) {
      if (!this.swapped) return Promise.resolve();
      return this.swapPans(!animated);
    }
    // Set up a whole level instantly and level the beam.
    setup(cfg) {
      this.landSwap();
      this.swapped = false;
      this.glowSides(false); // (the plates stay from level to level: none begins lit)
      this.crownMass = cfg.crown;
      this.itemK = cfg.itemScale || 1;
      this.p2 = !!cfg.pans; // (laid out by layoutP2)
      this.blocks = {};
      this.onlySide(null);
      // Level 8: crowns and coins coin by coin, cfg.pans = { left: { crowns, coins }, right: { coins } }
      if (cfg.pans) {
        ["left", "right"].forEach((side) => this.setPan(side, CQ.panSpecs(cfg.pans[side])));
        this.counting = false;
        this.clearCounts();
        this.evaluate({ instant: true });
        this.setSign(null);
        return;
      }
      const left = [];
      for (let i = 0; i < (cfg.crowns || 1); i++) left.push({ type: "crown" });
      if (cfg.leftBar) left.push({ type: "bar", value: cfg.leftBar, slot: "extra" });
      for (let i = 0; i < (cfg.left || 0); i++) left.push({ type: "coin", slot: "extra" });
      this.setPan("left", left);
      const right = [];
      if (cfg.rightBar) right.push({ type: "bar", value: cfg.rightBar, w: 170 });
      const rows = cfg.right || [];
      const n = rows.reduce((a, b) => a + b, 0);
      for (let i = 0; i < n; i++) right.push({ type: "coin" });
      this.setPan("right", right, { rows: rows.length ? rows : [4] });
      this.counting = false;
      this.clearCounts();
      this.evaluate({ instant: true });
      this.setSign(null);
    }
  }

  // ================================================================== gold bars on wooden stools
  // The stool art (props/brick-stand.png): a bar rests on its plank top, at y = L.BAR_BASE.
  const STAND = { w: L.STAND_W, h: (L.STAND_W * IM().brickStand.h) / IM().brickStand.w };
  STAND.rest = STAND.h * L.STAND_REST;
  CQ.STAND = STAND;
  CQ.placeStand = (el, x) => CQ.box(el, x - STAND.w / 2, L.BAR_BASE - STAND.rest, STAND.w, STAND.h);
  const BAR_H = (L.BAR_W * IM().bar.h) / IM().bar.w; // a bar on its stand
  // A faded copy of a gold bar (the one left on its stand while it is dragged, the hint hand's).
  function barGhost(v, cls) {
    const g = CQ.el("div", "gbar bar-ghost" + (cls ? " " + cls : ""), null, `<span class="num">${v}</span>`);
    g.style.width = L.BAR_W + "px";
    g.style.height = BAR_H + "px";
    return g;
  }

  class Bars {
    constructor(layer) {
      this.layer = layer;
      this.list = [];
    }
    setup(values, opts) {
      opts = opts || {};
      this.clear();
      const order = opts.shuffle === false ? values.slice() : CQ.shuffle(values);
      const xs = [L.BX - 270, L.BX, L.BX + 270];
      order.forEach((v, i) => {
        const x = xs[i];
        // the stool: the bar rests on its plank top
        const ped = CQ.el("div", "pedestal", this.layer);
        CQ.placeStand(ped, x);
        const slot = CQ.el("div", "bar-slot", this.layer);
        slot.setAttribute("role", "button");
        slot.setAttribute("aria-label", CQ.fmt(window.CONTENT.ui.goldBar, { v }));
        slot.style.width = L.BAR_W + "px";
        slot.style.height = BAR_H + "px";
        const g = CQ.el("div", "gbar", slot, `<span class="num">${v}</span>`);
        const tag = CQ.el("div", "tried-tag", slot, CONTENT.ui.tried);
        const bar = { value: v, slot, g, ped, tag, home: { x, y: L.BAR_BASE - BAR_H / 2 }, cur: null, state: "idle" };
        CQ.pos(slot, bar.home.x, bar.home.y);
        this.list.push(bar);
        CQ.Give.bind(bar);
      });
      this.refresh();
    }
    clear() {
      this.list.forEach((b) => {
        b.slot.remove();
        b.ped.remove();
      });
      this.list = [];
    }
    // Level 9 has two bars of the same value: prefer the one Zippy holds, then one still on its pedestal.
    get(v) {
      const all = this.list.filter((b) => b.value === v);
      return all.find((b) => b.state === "held") || all.find((b) => b.state === "idle") || all[0];
    }
    refresh() {
      this.list.forEach((b) => {
        const can = CQ.Give.can(b);
        b.slot.classList.toggle("locked", !can);
        b.slot.tabIndex = can ? 0 : -1;
      });
    }
    markTriedBar(b) {
      if (!b) return;
      const v = b.value;
      b.state = "tried";
      b.slot.classList.add("tried");
      b.slot.classList.remove("gone", "glow");
      b.slot.setAttribute("aria-label", CQ.fmt(window.CONTENT.ui.goldBarTried, { v }));
      this.refresh();
    }
    glow(v, on) {
      const b = this.get(v);
      if (b) b.slot.classList.toggle("glow", on !== false);
    }
    // A two-crown level: the bar used for the first crown is back on its stool, a fresh one of the same
    // value, popping in with a sparkle, for the second crown ("Give Swappy another 6-unit bar.").
    refill(v) {
      const b = this.list.find((x) => x.value === v && x.state === "used");
      if (!b) return;
      b.state = "idle";
      b.cur = null;
      b.slot.classList.remove("gone", "tried", "glow", "dragging");
      b.slot.setAttribute("aria-label", CQ.fmt(window.CONTENT.ui.goldBar, { v }));
      CQ.pos(b.slot, b.home.x, b.home.y);
      CQ.anim(b.slot, [{ opacity: 0, transform: "translate(-50%,-50%) scale(.4)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)" }], { duration: 480, easing: CQ.EASE.back, keep: false });
      CQ.fx.sparkle(CQ.world.fx, b.home.x, b.home.y, 12, 80);
      CQ.audio.play("crown.sparkle", { volume: 0.6 });
      this.refresh();
    }
    clearGlow() {
      this.list.forEach((b) => b.slot.classList.remove("glow"));
    }
    setVisible(on, dur) {
      this.list.forEach((b) => {
        [b.slot, b.ped].forEach((e) => {
          e.style.transition = `opacity ${dur || 500}ms ease`;
          e.style.opacity = on ? "" : "0";
          e.style.pointerEvents = on ? "" : "none";
        });
      });
    }
    center(v) {
      const b = this.get(v);
      return b ? { x: b.home.x, y: b.home.y } : { x: L.BX, y: L.BAR_BASE - BAR_H / 2 };
    }
    // The faded copy the hint hand carries from a bar to Zippy (screen coordinates, in the UI layer).
    carried(v) {
      const c = CQ.el("div", "hand-carry");
      c.appendChild(barGhost(v));
      return c;
    }
  }

  // A floating copy of a gold bar (for flights between pedestal, Zippy and pans).
  CQ.barFlyer = function (value, width) {
    const e = CQ.el("div", "gbar flying", null, `<span class="num">${value}</span>`);
    const w = width || L.BAR_W;
    e.style.width = w + "px";
    e.style.height = (w * IM().bar.h) / IM().bar.w + "px";
    e.style.fontSize = Math.round(w * 0.29) + "px";
    return e;
  };
  CQ.crownFlyer = function (width) {
    const e = CQ.img("crown", "crown-flyer");
    e.style.width = (width || L.CROWN_PX) + "px";
    return e;
  };

  // ================================================================== giving a bar to Zippy (drag, tap or keyboard)
  CQ.Give = {
    allowed: null,
    onGive: null,
    busy: false,
    dragging: false,
    heldBar: null, // the pedestal bar Zippy is holding
    enable(values, onGive) {
      this.allowed = new Set(values);
      this.onGive = onGive;
      this.busy = false;
      CQ.bars.refresh(); // which bar to give is the child's own choice: no hint floats off any bar
    },
    disable() {
      this.allowed = null;
      this.onGive = null;
      CQ.bars.refresh();
    },
    can(bar) {
      return !!(this.allowed && this.allowed.has(bar.value) && bar.state === "idle" && !this.busy);
    },
    // a bar is picked up (dragged, tapped or chosen with the keyboard): the flow's onPick, if any
    picked() {
      try {
        if (this.onPick) this.onPick();
      } catch (e) {
        console.error(e);
      }
    },
    bind(bar) {
      let grab = null;
      CQ.drag(bar.slot, {
        enabled: () => this.can(bar),
        start: (pt) => {
          this.picked();
          const w = CQ.camera.toWorld(pt);
          grab = { dx: bar.home.x - w.x, dy: bar.home.y - w.y };
          bar.cur = { x: bar.home.x, y: bar.home.y };
          this.dragging = true;
          // a faded copy stays on the stand: where the bar came from (and goes back to)
          if (!bar.restGhost) {
            bar.restGhost = barGhost(bar.value, "rest");
            CQ.bars.layer.insertBefore(bar.restGhost, bar.slot);
            CQ.pos(bar.restGhost, bar.home.x, bar.home.y);
          }
          bar.slot.classList.add("dragging");
          CQ.audio.play("bar.pick");
          CQ.zippy.ready(true);
          CQ.dropRing.show();
          CQ.hand.stop();
        },
        move: (pt) => {
          const w = CQ.camera.toWorld(pt);
          bar.cur = { x: w.x + grab.dx, y: w.y + grab.dy };
          CQ.pos(bar.slot, bar.cur.x, bar.cur.y);
          CQ.dropRing.hot(this.inZone(bar));
        },
        end: () => {
          this.dragging = false;
          if (this.inZone(bar)) this.catch(bar);
          else this.returnHome(bar);
        },
        tap: () => {
          this.dragging = false;
          this.picked();
          this.catch(bar);
        },
        key: () => {
          this.picked();
          this.catch(bar);
        },
      });
    },
    inZone(bar) {
      const z = CQ.zippy.zone();
      const c = bar.cur || bar.home;
      return c.x > z.x0 && c.x < z.x1 && c.y > z.y0 && c.y < z.y1;
    },
    async catch(bar) {
      if (this.busy || !this.allowed) return;
      this.busy = true;
      CQ.bars.refresh();
      CQ.dropRing.hide();
      CQ.hand.stop();
      const z = CQ.zippy;
      const old = this.heldBar;
      if (old && old !== bar && z.held && z.held.type === "bar") {
        z.setHeld(null);
        this.tossBack(old);
      }
      bar.slot.classList.remove("dragging");
      const from = bar.cur || bar.home;
      bar.state = "held";
      bar.slot.classList.add("gone");
      this.dropRestGhost(bar);
      CQ.pos(bar.slot, bar.home.x, bar.home.y);
      bar.cur = null;
      z.pose("ready"); // hands open as it comes
      const to = z.barBox(1); // it lands where his fingers close round it (his catch frame)
      await CQ.fly(CQ.world.drag, CQ.barFlyer(bar.value), from, to, { duration: 520, arc: -80, scaleTo: to.w / L.BAR_W });
      await z.catchBar(bar.value);
      this.heldBar = bar;
      this.busy = false;
      CQ.bars.refresh();
      const cb = this.onGive;
      if (cb) cb(bar.value);
    },
    // After a level swap the held bar is on the pan for good.
    useHeld() {
      const b = this.heldBar;
      this.heldBar = null;
      if (b) b.state = "used";
      CQ.bars.refresh();
    },
    returnHome(bar) {
      bar.slot.classList.remove("dragging");
      CQ.dropRing.hide();
      CQ.zippy.ready(false);
      CQ.audio.play("bar.return");
      const from = bar.cur || bar.home;
      bar.cur = null;
      CQ.tween(
        460,
        (k) => CQ.pos(bar.slot, CQ.lerp(from.x, bar.home.x, k), CQ.lerp(from.y, bar.home.y, k)),
        CQ.ease.out
      ).then(() => this.dropRestGhost(bar));
    },
    dropRestGhost(bar) {
      if (bar.restGhost) bar.restGhost.remove();
      bar.restGhost = null;
    },
    // Zippy throws a bar he is holding back onto its pedestal.
    async tossBack(bar, opts) {
      opts = opts || {};
      if (this.heldBar === bar) this.heldBar = null;
      CQ.audio.play("bar.return");
      const box = CQ.zippy.barBox(); // from his hands, at the size he holds it
      const from = opts.from || box;
      const scaleFrom = opts.scaleFrom != null ? opts.scaleFrom : box.w / L.BAR_W;
      await CQ.fly(CQ.world.drag, CQ.barFlyer(bar.value), from, bar.home, { duration: 780, arc: -170, scaleFrom, filterFrom: opts.filterFrom, numFrom: opts.numFrom });
      CQ.audio.play("bar.place");
      bar.slot.classList.remove("gone");
      if (opts.tried) CQ.bars.markTriedBar(bar);
      else if (bar.state === "held") bar.state = "idle";
      CQ.bars.refresh();
    },
  };
})();
