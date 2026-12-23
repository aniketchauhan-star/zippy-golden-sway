
// =====================================================================
//  THE PAGE ABOVE: Zippy's Golden Swap (../index.html) is the learning section, and this game comes after it (the
//  user, 23 Dec 2026: "after game end, I want to add a canon quest game … after this learning section end … like before
//  we had created … and please add a between two questions template voice also before canon quest game").
//  It is the flow of Cannon Quest with learning (16–17 Dec 2026), turned round: there the cannon page held the learning
//  in a frame; here Golden Swap's page is the first page and holds this one in a frame (#cannon, ../js/cannon.js), with
//  ?embed=1. Until its turn, the cannon game waits in it unseen and asleep, and fetches nothing of its play scene.
//  - Golden Swap's Play (tap): inside that tap this game's sound is opened too, the voice's player and the music's (a
//    tablet only plays sound that a tap started): play. Golden Swap's page calls straight in where the browser allows it
//    (one origin, CannonHost.hear), else posts it (opened from disk; the frame is allowed autoplay, so a browser that
//    lets a frame sound after a tap on the page above still lets it). Then the rest of this game is fetched, while
//    Golden Swap plays.
//  - Golden Swap's finale over (Swappy has danced and the narrator has said her lines): start. The empty night deck is
//    laid out here and this page says show; the frame fades in over Golden Swap's finale (its page runs the fade, in
//    FADE_IN), the question board says the two lines that lead into the cannon game (voBridge1, voBridge2: "We’ve
//    balanced equations to collect crowns." "Now, let’s use what we’ve learned to free x!"), and the cannon game starts
//    as ever: the welcome, the scene builds itself, the tutorial, the five rounds.
//  - Play again on the end screen: again: the whole game again from Golden Swap's start screen (its page starts again;
//    the tutorial is left out in this visit: its page then gives this frame taught=1). Home: this game's own start
//    screen, in the frame (home=1 in the frame's address, not storage: a frame opened from disk may have none), whose
//    Play goes straight to the cannon game.
//  Messages to the page: { cq: 'hello' (its scripts have run) | 'show' (the deck is laid out: fade the frame in) |
//  'again' (Play again) }. From it: { cq: 'play' | 'start' }. A message counts only from the other page.
//  Opened on its own (cannon/index.html, no frame), the game is as it was without the learning: its start screen first,
//  and Play again plays the five rounds again.
// =====================================================================
const Host = {
  on: new URLSearchParams(location.search).get('embed') === '1' && window.parent !== window,
  home: new URLSearchParams(location.search).get('home') === '1', // (Home, in the frame: this game's own start screen)
  played: false, started: false, onStart: null, asleep: false,
  FADE_IN: 0.9, // s: the frame's fade in over Golden Swap's finale (../js/cannon.js FADE has the same)
  tell(what) {
    if (!this.on) return;
    try { window.parent.postMessage({ cq: what }, '*'); } catch (e) { /* (no page above) */ }
  },
  hear(m) {
    if (!m || typeof m.cq !== 'string') return;
    if (m.cq === 'play') this.play();
    else if (m.cq === 'start') this.start();
  },
  // inside the tap on Golden Swap's Play: this game's sound opens too (the music's player started and held), and the
  // rest of the game is fetched while Golden Swap plays
  play() {
    if (this.played || this.home) return;
    this.played = true;
    Sound.init(); Sound.wake(); VO.open(); Music.start(); Music.pause(); fetchRest();
  },
  // Golden Swap is over: the cannon game's turn (hostFirst, src/40_game.js)
  start() {
    if (this.started || this.home) return;
    this.started = true;
    if (this.onStart) this.onStart();
  },
  // resolves when the page above says start
  turn() { return this.started ? Promise.resolve() : new Promise((res) => (this.onStart = res)); },
  // the cannon game's screen while it waits: hidden, not drawn, its scenery and its clock standing still
  sleep(on) {
    this.asleep = on;
    document.documentElement.classList.toggle('waiting', on);
    Scenery.pause(on); Clock.paused = on;
  },
  // its scripts have run: from now on the page above can talk to it (straight in, or by message)
  listen() {
    if (!this.on) return;
    window.CannonHost = { hear: (m) => this.hear(m) };
    addEventListener('message', (e) => { if (e.source === window.parent) this.hear(e.data); });
    this.tell('hello');
  },
};
