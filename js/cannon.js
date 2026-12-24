/*
 * Cannon Quest, after Golden Swap (asked 2026-12-23: "after game end, I want to add a canon quest game in this also …
 * after this learning section end … Like before, we had created", with a table of five equations for it, "the theme
 * should be same with this learning section. Dark section", and "add a between two questions template voice also
 * before canon quest game like before we had created").
 *
 * "Before" is Cannon Quest with learning (2026-12-16/17): a learning section first, then, at its end, the question
 * board says two lines, "We’ve balanced equations to collect crowns." and "Now, let’s use what we’ve learned to free
 * x!", in the user's recorded voice, and the cannon game starts. Here Golden Swap is the learning section and this page
 * stays the first page: the cannon game (cannon/, its own game, with its own sounds, voice and GSAP) plays in a frame
 * over the whole page (#cannon), so the two games never share a name, a style or a sound.
 *  - The frame is made once the start screen's own pictures are in (main.js, boot), with ?embed=1: the cannon game
 *    waits in it, unseen and asleep, and loads only its page and scripts.
 *  - Golden Swap's Play (inside its tap): the cannon game's sound is opened too (a tablet only plays sound that a tap
 *    started), straight into its page where the browser allows it (one origin), else by message. Then it fetches its
 *    pictures and sounds while Golden Swap plays.
 *  - Golden Swap's finale over (Swappy has danced, the narrator has said her lines, and the child has tapped Next;
 *    js/activities.js), the cannon game's turn (handOver): it lays out its night deck and says show; the frame fades in over the finale (FADE),
 *    Golden Swap's music and the night's crickets fade out, and the cannon game takes it from there: the two lines on
 *    its question board, its welcome, its tutorial and its five rounds. Golden Swap stays under the frame, unseen.
 *  - Replay on the cannon game's end screen (again), its only button (asked 2026-12-24: "there will be only one button
 *    Replay that will take us to the learning section"): this page starts again, on Golden Swap's start screen, the
 *    whole game again; only the cannon game's tutorial is left out in this visit (taught=1 to the frame).
 *  - Without the cannon game (no cannon/ folder, it never said hello, or ?cannon=0), Golden Swap ends as before, with
 *    its own Play again.
 *  - The screens list and the menu's chapters have Cannon Quest at the end, and index.html#cannon makes Play go
 *    straight there (js/flow.js), for testing.
 * Messages from the frame: { cq: 'hello' | 'show' | 'again' }; to it: { cq: 'play' | 'start' } (cannon/src/38_host.js).
 * The fade is opacity only, ease-in-out; with Reduced motion it is shorter (CQ.anim).
 */
(function () {
  "use strict";
  const CQ = window.CQ;
  const params = new URLSearchParams(location.search);
  const FADE = 900; // ms: the frame's fade in (the cannon page's Host.FADE_IN is the same)
  const LOST = 45000; // ms: no hello from the frame by then, and the cannon game is left out
  const SHOW_WAIT = 30000; // ms: told start, it has this long to say show (its pictures are long in by then)
  const TAUGHT = "gs.cannonTaught"; // sessionStorage: the cannon game's tutorial has been shown in this visit

  CQ.cannon = {
    el: null,
    hello: false,
    missing: false,
    wantPlay: false,
    shown: false,
    onShow: null,
    wanted() {
      return params.get("cannon") !== "0" && !this.missing;
    },
    // ready to take over (the frame is there and listening)
    ready() {
      return !!(this.el && this.hello && !this.missing);
    },
    // the frame, unseen, its game waiting (boot, once the start screen's own pictures are in)
    make() {
      if (this.el || !this.wanted()) return;
      const q = new URLSearchParams();
      q.set("embed", "1");
      const lan = params.get("lan") || params.get("lang");
      if (lan) q.set("lan", lan);
      try {
        if (sessionStorage.getItem(TAUGHT)) q.set("taught", "1");
      } catch (e) {
        /* (no storage: the tutorial shows again) */
      }
      const f = (this.el = document.createElement("iframe"));
      f.id = "cannon";
      f.title = CQ.T("cannonTitle");
      f.setAttribute("allow", "autoplay *; fullscreen *");
      f.setAttribute("aria-hidden", "true");
      f.tabIndex = -1;
      f.src = "cannon/index.html?" + q.toString();
      window.addEventListener("message", (e) => this.msg(e));
      document.body.appendChild(f);
      setTimeout(() => {
        if (!this.hello) this.lost();
      }, LOST);
    },
    msg(e) {
      if (!this.el || e.source !== this.el.contentWindow || !e.data || typeof e.data.cq !== "string") return;
      const m = e.data.cq;
      if (m === "hello") {
        this.hello = true;
        if (this.wantPlay && !this.shown) this.tell("play"); // (Play was tapped before it was listening)
      } else if (m === "show") this.show();
      else if (m === "again") this.again();
    },
    // a message to the cannon game: straight into its page where the browser allows it (one origin: inside a tap,
    // its sound may start), else posted
    tell(cq) {
      const w = this.el && this.hello ? this.el.contentWindow : null;
      if (!w) return false;
      try {
        if (w.CannonHost) {
          w.CannonHost.hear({ cq });
          return true;
        }
      } catch (e) {
        /* (another origin, e.g. opened from disk: posted) */
      }
      try {
        w.postMessage({ cq }, "*");
        return true;
      } catch (e) {
        return false;
      }
    },
    // inside the tap on Golden Swap's Play (main.js, CQ.title.go)
    play() {
      this.wantPlay = true;
      this.tell("play");
    },
    // Golden Swap is over: the cannon game's turn. Resolves true once its frame has faded in, false if it can't come
    // (then Golden Swap ends as before)
    handOver() {
      if (!this.ready()) return Promise.resolve(false);
      if (this.shown) return Promise.resolve(true);
      return new Promise((res) => {
        const timer = setTimeout(() => {
          this.onShow = null;
          this.lost();
          res(false);
        }, SHOW_WAIT);
        this.onShow = () => {
          clearTimeout(timer);
          res(true);
        };
        this.tell("start");
      });
    },
    // the cannon game has laid out its deck: its frame fades in over Golden Swap, whose sound fades out
    async show() {
      if (this.shown || !this.el) return;
      this.shown = true;
      const f = this.el;
      CQ.audio.stopSpeech();
      CQ.audio.music(null);
      CQ.audio.ambience(false);
      if (CQ.nav) CQ.nav.close();
      f.classList.add("on");
      f.removeAttribute("aria-hidden");
      f.tabIndex = 0;
      await CQ.anim(f, [{ opacity: 0 }, { opacity: 1 }], { duration: FADE, easing: CQ.EASE.inOut });
      document.documentElement.classList.add("cannon-on"); // (Golden Swap, under it, is no longer drawn)
      try {
        f.focus();
        f.contentWindow.focus(); // (its keys: Enter for FIRE, 1–8 for the orbs)
      } catch (e) {
        /* (its keys then come with its first tap) */
      }
      if (this.onShow) {
        const r = this.onShow;
        this.onShow = null;
        r();
      }
    },
    // Replay on the cannon game's end screen (it has faded to the night's dark): the whole game again, from
    // Golden Swap's start screen (a chapter link, #L5 or ?cp=L5, is dropped), without the cannon game's tutorial
    again() {
      try {
        sessionStorage.setItem(TAUGHT, "1");
      } catch (e) {
        /* (no storage: the tutorial shows again) */
      }
      const q = new URLSearchParams(location.search);
      q.delete("cp");
      const rest = q.toString();
      location.replace(location.pathname + (rest ? "?" + rest : ""));
    },
    // the cannon game isn't there, or never answered: its frame goes, and Golden Swap ends as before
    lost() {
      if (this.shown) return;
      this.missing = true;
      if (this.el) this.el.remove();
      this.el = null;
    },
  };
})();
