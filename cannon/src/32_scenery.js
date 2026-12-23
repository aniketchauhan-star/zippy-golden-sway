// =====================================================================
//  SCENERY: the living background, by night (the user, 23 Dec 2026: Cannon Quest now comes after Zippy's Golden
//  Swap, and "the theme should be same with this learning section. Dark section"). The picture is the user's own
//  moonlit jungle deck, made in ChatGPT (23 Dec 2026: art/night_background.png, as assets/img/bg_night.webp), in place
//  of the day picture recoloured by tools/make_night.py. Only transform and opacity move, almost all in CSS keyframes,
//  so it runs on the compositor thread and never stutters.
//  • MOON: top right, in the moonlight the picture paints there: Golden Swap's own moon (assets/img/moon.webp), its
//    soft glow breathing.
//  • NO painted clouds: the only cloud in the game is the equation's (the user, 19 Nov).
//  • JUNGLE: low moonlit mist drifting between the trees, fireflies drifting and blinking over the trees and the
//    big leaves (Golden Swap's own, .ff: its .bg-fly), and now and then a dark leaf tumbling down from the trees.
//    (By day there were shafts of sunlight, sunlit specks and birds: none by night, as in Golden Swap's valley.)
//  Freezes with the game on pause. Under reduced motion it stands still (each CSS loop ends where it rests).
// =====================================================================

// (bg units = the 1672×941 frame)
const MOON = { x: 1470, y: 120, r: 44 }; // top right, in the picture's moonlight: clear of the HUD, the equation cloud and the title's caged x
// the jungle pieces. Mist: centre, size, how far it drifts each way, seconds per sweep, strength. Low over the
// picture's trees (its forest runs from y ~385 down to the deck at ~645) and above its rope railing (y ~550–630)
const MIST = [
  { x: 520, y: 470, w: 900, h: 110, mx: 70, T: 52, o: 0.45 },
  { x: 1220, y: 455, w: 820, h: 100, mx: -60, T: 64, o: 0.4 },
  { x: 880, y: 495, w: 1100, h: 110, mx: 50, T: 58, o: 0.34 },
  { x: 150, y: 480, w: 600, h: 100, mx: -40, T: 46, o: 0.32 },
];
// fireflies, as in Golden Swap's valley (../js/world.js FLIES): x, y, how far each wanders (dx, dy), seconds per
// wander, seconds per blink, far (smaller). Over the trees and round the big leaves at both sides, under the cloud's
// belly and clear of the cannon and the cage in the middle of the deck
const FLIES = [
  [130, 470, 60, 40, 9.5, 2.4, 1], [260, 560, -50, 40, 11, 3.1, 0], [400, 430, 50, -30, 10, 2.7, 1], [90, 610, 40, 50, 12.5, 3.4, 0],
  [560, 500, -40, 30, 8.5, 2.2, 1], [1130, 480, 50, -30, 10.5, 2.9, 1], [1290, 540, -60, 40, 9, 3.6, 0], [1420, 450, 50, 40, 11.5, 2.5, 1],
  [1560, 600, -50, 30, 9.8, 3.2, 0], [1620, 500, 40, -40, 12, 2.8, 1], [760, 445, 40, 30, 10.2, 3.0, 1], [980, 455, -40, 30, 11.2, 3.5, 1],
];
// where leaves fall from (under the crowns of the trees that stand out of the forest; the three biggest were taken
// out on 23 Nov, tools/thin_trees.py): x, y; each falls with its own timing. Moonlit teal, so they just show against
// the dark trees
const LEAF_FROM = [[150, 400], [230, 405], [560, 430], [650, 425], [1120, 415], [1260, 420], [1345, 430], [1600, 440]];
const LEAF_HUE = ['#3c8a88', '#2b757c', '#4f9a8f', '#5aa596'];

// a small seeded random, so the scene is the same on every load
const scnRand = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
const scnPiece = (box, cls, css, vars) => {
  const e = document.createElement('i'); e.className = cls; Object.assign(e.style, css);
  if (vars) for (const k in vars) e.style.setProperty(k, vars[k]);
  box.appendChild(e); return e;
};

// ---------- MOON ----------
const Moon = {
  build() {
    const el = $('#bgMoon'); el.style.left = MOON.x + 'px'; el.style.top = MOON.y + 'px';
    const glow = document.createElement('i'); glow.className = 'mg'; el.appendChild(glow);
    const im = document.createElement('img'); im.className = 'md'; im.src = IMG + 'moon.webp'; im.alt = '';
    Object.assign(im.style, { left: -MOON.r + 'px', top: -MOON.r + 'px', width: MOON.r * 2 + 'px', height: MOON.r * 2 + 'px' });
    el.appendChild(im);
  },
};

// ---------- JUNGLE ----------
const Jungle = {
  build() {
    const box = $('#bgJungle'), R = scnRand;
    MIST.forEach((m) => scnPiece(box, 'ms', {
      left: m.x - m.w / 2 + 'px', top: m.y - m.h / 2 + 'px', width: m.w + 'px', height: m.h + 'px', opacity: m.o,
      animationDuration: m.T + 's', animationDelay: (-m.T * R()).toFixed(2) + 's',
    }, { '--mx': m.mx + 'px' }));
    FLIES.forEach(([x, y, dx, dy, secs, blink, far]) => { // each wanders on its own loop and blinks on another
      const f = scnPiece(box, 'ff' + (far ? ' far' : ''), { left: x + 'px', top: y + 'px', animationDuration: secs + 's', animationDelay: (-secs * R()).toFixed(2) + 's' },
        { '--dx': dx + 'px', '--dy': dy + 'px' });
      const g = document.createElement('b'); g.style.animationDuration = blink + 's'; g.style.animationDelay = (-blink * R()).toFixed(2) + 's'; f.appendChild(g);
    });
    LEAF_FROM.forEach(([x, y], i) => { // each leaf falls for ~60 % of its loop and rests unseen for the rest
      const T = 14 + R() * 9, c = LEAF_HUE[i % LEAF_HUE.length];
      const e = scnPiece(box, 'lf', { left: x + 'px', top: y + 'px', animationDuration: T.toFixed(2) + 's', animationDelay: (-T * R()).toFixed(2) + 's' },
        { '--lx': (R() * 70 - 35).toFixed(1) + 'px', '--ly': (100 + R() * 30).toFixed(1) + 'px' }); // (fades out above the picture's railing)
      e.innerHTML = `<b style="animation-duration:${(2.2 + R()).toFixed(2)}s;animation-delay:${(-2 * R()).toFixed(2)}s"><svg viewBox="0 0 20 20" style="animation-duration:${(1.6 + R() * 0.8).toFixed(2)}s"><path d="M10 1C15 5 16 12 10 19C4 12 5 5 10 1Z" fill="${c}" stroke="rgba(4,30,40,.7)" stroke-width="1"/><path d="M10 3V17" stroke="rgba(4,30,40,.6)" stroke-width="1.1" fill="none"/></svg></b>`;
    });
  },
};

const Scenery = {
  // at boot, before the start screen shows: the moon and the jungle's life
  build() { Moon.build(); Jungle.build(); },
  pause(p) { document.body.classList.toggle('scnPause', p); },
};
