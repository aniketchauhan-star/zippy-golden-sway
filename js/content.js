/*
 * Zippy's Golden Swap: the game's data (its balances, choices, practice and word problems, sounds) and which
 * words each part of it shows, by key. The words themselves are in locales/locales.json, English only, under
 * "en" (?lan= in the address picks a language: js/i18n.js): T("key") reads one, CQ.T("key", { v }) a line
 * (js/engine.js). Teachers can edit any word there, or any level number here, without touching the game
 * logic. After changing locales.json, run python3 tools/gen_locales.py, so that the game opened from disk
 * (file://) reads the same words (locales/locales.js).
 * {n}, {v}, {lhs}, {rhs}, {eq}, {side} in a line are filled in by the game.
 * A line with a recording plays it (assets/vo/<language>/<key>.mp3, made in Aamir's studio: CLAUDE.md; its
 * word timings in js/vo_lines.js). Until a line has a recording it is read by the device voice.
 *
 * Maths in any text: x is set in italics by itself; "[[x|4]]" is a fraction (x over 4); "{{− 8}}" is the
 * "same on both sides" highlight; "<<+ 4>>" a red highlight; "##…##" a gold one (what has just changed).
 * A highlight lights the numbers only: its + − × ÷ stay plain ("{{− 8}}" shows − then a boxed 8).
 */
window.CONTENT = {
  title: {
    name: T("titleName"), // the browser tab and screen readers (the title screen shows its painted sign)
    subtitle: T("titleSubtitle"), // under the title sign
    start: T("titleStart"), // the play button's name for screen readers (not shown)
    loading: T("titleLoading"),
    rotate: T("titleRotate"),
  },

  names: {
    grumble: T("nameGrumble"),
    grumbleTag: T("nameGrumbleTag"),
    zippy: T("nameZippy"),
    zippyTag: T("nameZippyTag"),
  },

  // The narrator's lines (caption bar + voice) are keys in locales/locales.json: CQ.say("l4a1") shows and
  // says one, CQ.T("l4a1") reads it. They follow the storyboard "Zippy's Golden Swap" (Simple Equations).

  // Zippy's own line (his voice only, no speech bubble: Zippy.say in js/world.js), after a value that did
  // not check out.
  zippy: {
    checked: T("zippyChecked"),
  },

  // Grumble's noises (comic text) and his one sleepy line.
  grumble: {
    tap: T("grumbleTap"),
    stir: T("grumbleStir"),
    roar: T("grumbleRoar"),
    alarm: T("grumbleAlarm"),
    hmm: T("comicHmm"), // Zippy peeking out from behind the tree
  },

  ui: {
    tryWord: T("uiTry"), // the check's "Try x = 4"
    back: T("uiBack"),
    next: T("uiNext"),
    tried: T("uiTried"),
    skip: T("uiSkip"),
    level: T("uiLevel"),
    practice: T("uiPractice"),
    wordTreasure: T("uiWordTreasure"),
    wordTreasureEmpty: T("uiWordTreasureEmpty"),
    close: T("uiClose"),
    paused: T("uiPaused"),
    resume: T("uiResume"),
    music: T("uiMusic"),
    sfx: T("uiSfx"),
    voice: T("uiVoice"),
    reducedMotion: T("uiReducedMotion"),
    chapters: T("uiChapters"),
    screens: T("uiScreens"),
    replay: T("uiReplay"),
    unit: T("uiUnit"),
    lhs: T("uiLhs"),
    rhs: T("uiRhs"),
    // read by screen readers only (not shown)
    hearAgain: T("uiHearAgain"),
    goldBar: T("uiGoldBar"),
    goldBarTried: T("uiGoldBarTried"),
    goldBarOff: T("uiGoldBarOff"),
    coinOff: T("uiCoinOff"),
    sides: { left: T("uiSideLeft"), right: T("uiSideRight") },
    lhsValue: T("uiLhsValue"),
    rhsValue: T("uiRhsValue"),
    emptyBox: T("uiEmptyBox"),
    answers: T("uiAnswers"),
    showAnswers: T("uiShowAnswers"),
    chooseLabel: T("uiShowAnswers"), // a Choose box (js/golden.js)
    cardTray: T("uiCardTray"),
    // the recap's two boxes (js/golden.js, runRecap)
    ways: { balance: T("waysBalance"), transposition: T("waysTransposition") },
  },

  // The words written on Level 4's formula screen (js/activities.js, NB_WORDS)
  formula: {
    variable: T("fmVariable"),
    constant: T("fmConstant"),
    expression: T("fmExpression"),
    equation: T("fmEquation"),
    lhs: T("fmLhs"),
    rhs: T("fmRhs"),
  },

  // Every screen of the quest, in order: the list in the top left corner jumps to any of them.
  // id = where it starts; n = the badge in front of its name.
  screens: [
    { id: "intro", n: "★", title: T("scrIntro") },
    { id: "L1", n: "1", title: T("scrL1") },
    { id: "L2", n: "2", title: T("scrL2") },
    { id: "L3", n: "3", title: T("scrL3") },
    { id: "L4a", n: "4a", title: T("scrL4a") },
    { id: "L4c", n: "4b", title: T("scrL4c") },
    { id: "L4g", n: "4c", title: T("scrL4g") },
    { id: "L5", n: "5", title: T("scrL5") },
    { id: "L6", n: "6", title: T("scrL6") },
    { id: "L7", n: "7", title: T("scrL7") },
    { id: "L8", n: "8", title: T("scrL8") },
    { id: "S1", n: "9a", title: T("scrS1") },
    { id: "S2", n: "9b", title: T("scrS2") },
    { id: "S3", n: "9c", title: T("scrS3") },
    { id: "P", n: "P", title: T("scrP") },
    { id: "R", n: "R", title: T("scrR") },
    { id: "W1", n: "W1", title: T("scrW1") },
    { id: "W2", n: "W2", title: T("scrW2") },
    { id: "W3", n: "W3", title: T("scrW3") },
    { id: "finale", n: "♛", title: T("scrFinale") },
    // Cannon Quest, the game after Golden Swap (js/cannon.js): its frame fades in (js/flow.js)
    { id: "cannon", n: "CQ", title: T("scrCannon") },
  ],

  // Chapter select (menu). id = where the chapter starts.
  chapters: [
    { id: "intro", title: T("chIntro"), sub: T("chIntroSub") },
    { id: "L1", title: T("chSwap"), sub: T("chSwapSub") },
    { id: "L4a", title: T("chMystery"), sub: T("chMysterySub") },
    { id: "L5", title: T("chForm"), sub: T("chFormSub") },
    { id: "S1", title: T("chNoBalance"), sub: T("chNoBalanceSub") },
    { id: "P", title: T("chPractice"), sub: T("chPracticeSub") },
    { id: "W1", title: T("chWords"), sub: T("chWordsSub") },
    { id: "finale", title: T("chFinale"), sub: T("chFinaleSub") },
    { id: "cannon", title: T("chCannon"), sub: T("chCannonSub") },
  ],

  /*
   * Levels. crown = each crown's hidden mass (x). left = coins beside the crown; leftBar = a gold bar beside
   * it instead. right = the right pan's coins (their count: they rest in a pile); rightBar = one gold bar
   * there instead. pans = Level 8's pans, coin by coin, laid out in neat rows (js/world.js, layoutP2).
   * crowns = how many matching crowns; itemScale = smaller crowns and bars so all fit. bars = the three gold
   * bars (in a new random order each time). chips = the three answers offered in each box of the check
   * (lhs, rhs) for a value tried; without them, the value and its two neighbours.
   * eqChoices = the three equations offered when the child forms the balance's equation (the first is right).
   */
  levels: {
    L1: { n: 1, kind: "swap", crown: 5, left: 0, right: [3, 2], bars: [3, 5, 7], intro: ["l1Which", "dragBar"] },
    L2: { n: 2, kind: "swap", crown: 7, left: 0, right: [4, 3], bars: [5, 7, 9], intro: ["l2Intro", "dragBar"] },
    L3: { n: 3, kind: "swap", crown: 4, left: 0, right: [2, 2], bars: [3, 4, 6], intro: ["l3Intro", "dragBar"] },
    // x + 3 = 8
    L4: {
      n: 4, kind: "mystery", crown: 5, left: 3, right: [4, 4], bars: [4, 5, 6],
      chips: { 4: { lhs: [6, 7, 8], rhs: [3, 7, 8] }, 5: { lhs: [7, 8, 9], rhs: [3, 5, 8] }, 6: { lhs: [8, 9, 10], rhs: [3, 6, 8] } },
    },
    // 2x + 3 = 15: the child forms each side, then chooses a bar for each crown
    L5: {
      n: 5, kind: "form", crown: 6, crowns: 2, leftBar: 3, rightBar: 15, bars: [4, 6, 7], itemScale: 0.8,
      lhsChoices: ["2x + 3", "x + 3", "3x"],
      rhsChoices: [11, 15, 17],
      chips: { 4: { lhs: [9, 11, 13], rhs: [11, 15, 17] }, 6: { lhs: [11, 15, 17], rhs: [11, 15, 17] }, 7: { lhs: [15, 17, 19], rhs: [11, 15, 17] } },
    },
    // x + 8 = 23: the equation picked, then solved directly (split, remove 8 from both sides), checked, swapped
    L6: {
      n: 6, kind: "smart", crown: 15, leftBar: 8, rightBar: 23, bars: [15, 23, 31],
      eqChoices: ["x + 8 = 23", "8x = 23", "x = 8 + 23"],
      help: { lhs: "x + 8", rhs: "23" },
      tries: [{ v: 10, line: "l6Try10" }, { v: 12, line: "l6Try12" }], // tried on the balance (tryValues in js/flow.js)
      chips: { 15: { lhs: [22, 23, 24] }, 23: { lhs: [30, 31, 32] }, 31: { lhs: [38, 39, 40] } },
    },
    // 2x = 14: two crowns, divided into two equal groups
    L7: {
      n: 7, kind: "two", crown: 7, crowns: 2, rightBar: 14, bars: [7, 7, 14], itemScale: 0.8,
      eqChoices: ["2x = 14", "x + 2 = 14", "x = 2 + 14"],
      help: { lhs: "2x", rhs: "14" },
      xChoices: [5, 7, 14],
      chips: { 7: { lhs: [12, 14, 16], rhs: [7, 14, 16] }, 14: { lhs: [26, 28, 30], rhs: [7, 14, 16] } },
    },
    // 2x + 3 = 19, coin by coin: 3 coins off each side, then two equal groups
    L8: {
      n: 8, kind: "coins", crown: 8, crowns: 2, pans: { left: { crowns: 2, coins: 3 }, right: { coins: 19 } }, bars: [8, 8, 16], itemScale: 0.8,
      eqChoices: ["2x + 3 = 19", "x + 3 = 19", "2x = 19 + 3"],
      help: { lhs: "2x + 3", rhs: "19" },
      xChoices: [6, 8, 16],
      chips: { 8: { lhs: [17, 19, 21] }, 16: { lhs: [33, 35, 37] } },
    },
  },

  // Level 4's "Is this an equation?" (js/activities.js, activityEquations): each card is sorted into one of
  // two boxes; a right drop turns green with the chime, and nothing is said (review, 2026-12-22).
  sort: {
    yes: T("sortEq"),
    no: T("sortNotEq"),
    cards: [
      { eq: "2x + 5 = 17", yes: true },
      { eq: "3x + 7", yes: false },
      { eq: "12 = 4 + y", yes: true },
      { eq: "x + 4 > 9", yes: false },
    ],
  },

  /*
   * Solving without the balance (S1–S3). In a row: {{…}}, what is done to both sides (boxed while it is
   * talked about); ⟦…⟧, a term that moves across the = (transposition): it hops from its place in one
   * row (hop[0]) to its place in another, its sign turning into the inverse on the way (hop[1]).
   */
  noBalance: {
    s1: { eq: "x − 4 = 7", add: "x − 4 {{+ 4}} = 7 {{+ 4}}", x: 11, choices: [3, 11, 28] },
    s2: {
      eq: "2x ⟦+ 3⟧ = 19",
      sub: "2x + 3 {{− 3}} = 19 {{− 3}}",
      moved: "2x = 19 ⟦− 3⟧",
      hop: ["+ 3", "− 3"],
      two: "⟦2⟧x = 16",
      div: "x = 16 ⟦÷ 2⟧",
      hop2: ["2", "÷ 2"],
      x: 8,
    },
    // the four inverse operations, a card each: the equation, then x alone with the operation moved
    // across (cue: the words of its line that name the operation)
    inverse: [
      { key: "s3Add", cue: "Adding 4", eq: "x ⟦+ 4⟧ = 9", to: "x = 9 ⟦− 4⟧", hop: ["+ 4", "− 4"] },
      { key: "s3Sub", cue: "Subtracting 4", eq: "x ⟦− 4⟧ = 9", to: "x = 9 ⟦+ 4⟧", hop: ["− 4", "+ 4"] },
      { key: "s3Mul", cue: "Multiplying by 4", eq: "⟦4⟧x = 20", to: "x = 20 ⟦÷ 4⟧", hop: ["4", "÷ 4"] },
      { key: "s3Div", cue: "Dividing by 4", eq: "x ⟦÷ 4⟧ = 5", to: "x = 5 ⟦× 4⟧", hop: ["÷ 4", "× 4"] },
    ],
  },

  /*
   * Practice: "Find the value of x." Five equations, each solved by transposition, a row at a time: a row
   * with a Choose box for the inverse operation (op: the right one; ops: the three offered) or for a value
   * (v: the right one; choices: the three offered). Right: the next row; wrong: the box shakes and the
   * answer is struck out, after two misses the right one glows.
   */
  practice: [
    { eq: "x + 7 = 15", x: 8, rows: [{ l: "x", r: "15 □ 7", op: "−", ops: ["+", "−", "×"] }, { l: "x", v: 8, choices: [8, 22, 105] }] },
    { eq: "x − 5 = 9", x: 14, rows: [{ l: "x", r: "9 □ 5", op: "+", ops: ["+", "−", "÷"] }, { l: "x", v: 14, choices: [4, 14, 45] }] },
    { eq: "4x = 28", x: 7, rows: [{ l: "x", r: "28 □ 4", op: "÷", ops: ["−", "×", "÷"] }, { l: "x", v: 7, choices: [7, 24, 32] }] },
    { eq: "x ÷ 3 = 6", x: 18, rows: [{ l: "x", r: "6 □ 3", op: "×", ops: ["+", "×", "÷"] }, { l: "x", v: 18, choices: [2, 9, 18] }] },
    {
      eq: "3x + 4 = 25", x: 7,
      rows: [
        { l: "3x", r: "25 □ 4", op: "−", ops: ["+", "−", "×"] },
        { l: "3x", v: 21, choices: [21, 29, 100] },
        { l: "x", r: "21 □ 3", op: "÷", ops: ["−", "×", "÷"] },
        { l: "x", v: 7, choices: [7, 18, 63] },
      ],
    },
  ],

  // Two ways to solve an equation (the recap): x + 6 = 14, by the balance and by transposition.
  recap: { eq: "x ⟦+ 6⟧ = 14", balance: "x + 6 {{− 6}} = 14 {{− 6}}", transp: "x = 14 ⟦− 6⟧", hop: ["+ 6", "− 6"], x: 8 },

  /*
   * Word problems (the user's mockups, 2026-12-22). Each is told with its picture across the top of the
   * slate; lines: the lines that tell it (the second ends "Let x be…": the picture's unknown turns into x);
   * then "□ = total" under the picture, the expression chosen (expr, among choices; help: said after a
   * wrong one). Then "Let's find the value of x.": eq, and x = □ (x, among values). Right at once: right
   * ("Correct! …"). Wrong: "Oops! Let's do it together." and the steps (guide), each a line and a row of
   * the working ({{…}}: what is done to both sides; strike: the two that cancel struck through first; ask:
   * a row with a Choose box; drop: rows (by their place in the working) that go once it is answered); then
   * "That's right!" and done. Both ways end on the picture, its unknown the answer. pic: js/golden.js,
   * wordPic.
   */
  words: [
    {
      id: "W1", pic: "pencils", lines: ["w1a", "w1q", "w1b"], total: 18, expr: "x + 6", choices: ["x + 6", "x − 6", "6x"], help: "w1Help",
      eq: "x + 6 = 18", x: 12, values: [3, 12, 24], right: "w1Right", done: "w1Done",
      guide: [
        { line: "w1Sub", cue: "Subtract 6", row: "x + 6 {{− 6}} = 18 {{− 6}}" },
        { line: "wSimplify", cue: "Simplify", strike: true, row: "x = 18 − 6" },
        { line: "pFind", ask: { l: "x", v: 12, choices: [3, 12, 24] } },
      ],
    },
    {
      id: "W2", pic: "notebooks", lines: ["w2a", "w2b"], total: 45, expr: "3x", choices: ["3x", "x + 3", "x ÷ 3"], help: "w2Help",
      eq: "3x = 45", x: 15, values: [15, 42, 135], right: "w2Right", done: "w2Done",
      guide: [
        { line: "wDiv3", cue: "Divide", row: "3x {{÷ 3}} = 45 {{÷ 3}}" },
        { line: "wSimplify", cue: "Simplify", strike: true, row: "x = 45 ÷ 3" },
        { line: "pFind", ask: { l: "x", v: 15, choices: [15, 42, 135] } },
      ],
    },
    {
      id: "W3", pic: "points", lines: ["w3a", "w3b", "w3c"], total: 25, expr: "3x + 4", choices: ["3x + 4", "4x + 3", "3x − 4"], help: ["w3Help", "w3Help2"],
      eq: "3x + 4 = 25", x: 7, values: [7, 18, 63], right: "w3Right", done: "w3Done",
      guide: [
        { line: "w3Sub", cue: "Subtract 4", row: "3x + 4 {{− 4}} = 25 {{− 4}}" },
        { line: "wSimplify", cue: "Simplify", strike: true, row: "3x = 25 − 4" },
        { line: "w3Find3x", ask: { l: "3x", v: 21, choices: [21, 29, 100] }, drop: [1, 2] },
        { line: "w3Div", cue: "divide", row: "3x {{÷ 3}} = 21 {{÷ 3}}" },
        { line: "wSimplify", cue: "Simplify", strike: true, row: "x = 21 ÷ 3" },
        { line: "pFind", ask: { l: "x", v: 7, choices: [7, 18, 63] } },
      ],
    },
  ],

  // Word Treasure (glossary). Gems are collected when each word is first taught.
  glossary: [
    { id: "variable", word: T("wordVariable"), meaning: T("wordVariableMeaning"), example: "x", color: "#F2C230" },
    { id: "constant", word: T("wordConstant"), meaning: T("wordConstantMeaning"), example: "3", color: "#F08A24" },
    { id: "expression", word: T("wordExpression"), meaning: T("wordExpressionMeaning"), example: "x + 3", color: "#9B5DE5" },
    { id: "equation", word: T("wordEquation"), meaning: T("wordEquationMeaning"), example: "x + 3 = 8", color: "#2BB673" },
    { id: "lhs", word: T("wordLhs"), meaning: T("wordLhsMeaning"), example: "x + 3", color: "#1FA3A3" },
    { id: "rhs", word: T("wordRhs"), meaning: T("wordRhsMeaning"), example: "8", color: "#D9971E" },
    { id: "solution", word: T("wordSolution"), meaning: T("wordSolutionMeaning"), example: "x = 5", color: "#E5484D" },
    { id: "transposition", word: T("wordTransposition"), meaning: T("wordTranspositionMeaning"), example: "x = 19 − 3", color: "#3D8BFD" },
  ],

  // The finale's words: the title across the top, its second line, and the button that plays the quest again.
  finale: {
    title: T("finTitle"),
    sub: T("finSub"),
    replay: T("finReplay"),
  },

  // Sounds: every sound effect, the night behind the game and the music are real recordings, natural, none
  // made by a synthesiser or by AI (asked 2026-12-18): animals, things, instruments and musicians, all
  // free to use (assets/audio/, made by tools/make_sounds.py, which lists each source). Swappy's sounds are
  // the "zippy.*" cues and the gorilla's the "grumble.*" ones. (The voice lines are in assets/vo/, see
  // docs/VOICEOVER.md.)
  audio: {
    overrides: {
      "zippy.win": "assets/audio/zippy-win-laugh.mp3",
      alarm: "assets/audio/alarm-bell.mp3",
      confetti: "assets/audio/confetti.mp3",
      "grumble.roar": "assets/audio/grumble-roar.mp3",
      "zippy.giggle": "assets/audio/zippy-giggle.mp3",
      "zippy.laugh": "assets/audio/zippy-laugh.mp3",
      "zippy.whee": "assets/audio/zippy-whee.mp3",
      "zippy.eek": "assets/audio/zippy-eek.mp3",
      "zippy.hmm": "assets/audio/zippy-hmm.mp3",
      "zippy.catch": "assets/audio/zippy-catch.mp3",
      "zippy.gulp": "assets/audio/zippy-gulp.mp3",
      "grumble.snore1": "assets/audio/grumble-snore-1.mp3",
      "grumble.snore2": "assets/audio/grumble-snore-2.mp3",
      "grumble.mumble": "assets/audio/grumble-mumble.mp3",
      "grumble.yawn": "assets/audio/grumble-yawn.mp3",
      "grumble.chest": "assets/audio/grumble-chest.mp3",
      "grumble.stomp": "assets/audio/grumble-stomp.mp3",
      "grumble.flop": "assets/audio/grumble-flop.mp3",
      "dust.puff": "assets/audio/dust-puff.mp3",
      "zippy.blink": "assets/audio/zippy-blink.mp3",
      "slide.up": "assets/audio/slide-up.mp3",
      "slide.down": "assets/audio/slide-down.mp3",
      "bar.pick": "assets/audio/bar-pick.mp3",
      "bar.place": "assets/audio/bar-place.mp3",
      "bar.return": "assets/audio/bar-return.mp3",
      "bar.crack": "assets/audio/bar-crack.mp3",
      "bar.merge": "assets/audio/bar-merge.mp3",
      "coin.clink": "assets/audio/coin-clink.mp3",
      "balance.creak": "assets/audio/balance-creak.mp3",
      "balance.clang": "assets/audio/balance-clang.mp3",
      "balance.level": "assets/audio/balance-level.mp3",
      "ui.tap": "assets/audio/ui-tap.mp3",
      "ui.pop": "assets/audio/ui-pop.mp3",
      "ui.swoosh": "assets/audio/ui-swoosh.mp3",
      "thought.pop": "assets/audio/thought-pop.mp3",
      "name.burst": "assets/audio/name-burst.mp3",
      "torch.fwoom": "assets/audio/torch-fwoom.mp3",
      correct: "assets/audio/correct.mp3",
      "focus.in": "assets/audio/focus-in.mp3",
      tryagain: "assets/audio/tryagain.mp3",
      "crown.sparkle": "assets/audio/crown-sparkle.mp3",
      fanfare: "assets/audio/fanfare.mp3",
      "scroll.open": "assets/audio/scroll-open.mp3",
      "chest.open": "assets/audio/chest-open.mp3",
      "title.boom": "assets/audio/title-boom.mp3",
      "title.absorb": "assets/audio/title-absorb.mp3",
    },
    // The gorilla's sleeping breaths, one after another (his "snores"): each is a quiet breath in, then a
    // wild gorilla's hum as he breathes out, which starts `out` s in; it lasts `len` s. His breathing follows
    // each one (js/world.js, sleep). (A real gorilla's voice, asked 2026-12-22: they were a man's snores.)
    snores: [
      { cue: "grumble.snore1", out: 1.5, len: 3.74 },
      { cue: "grumble.snore2", out: 1.4, len: 3.2 },
    ],
    // The moonlit valley at night behind the game: a real recording by a river (crickets, frogs, a waterfall
    // far away), looped from `from` to `to` s.
    night: { src: "assets/audio/night.mp3", from: 0.1, to: 40.1 },
    // The music, played by musicians (chosen for older students, Class 8: asked 2026-12-18). Each file
    // loops whole: it ends on a short fade, then the piece starts again. `level` is its volume (1 = as
    // made). title: the intro chapter; game: the levels; finale: the end.
    music: {
      title: { src: "assets/audio/music-intro.mp3", level: 1 },
      game: { src: "assets/audio/music-game.mp3", level: 0.85 },
      finale: { src: "assets/audio/music-finale.mp3", level: 1 },
    },
    // Swappy's win laugh lasts this long (s): his next line waits for it.
    winLaugh: 1.12,
  },
};
