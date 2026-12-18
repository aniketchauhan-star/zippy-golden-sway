/*
 * Zippy's Golden Swap: recorded voice lines, by key (js/i18n.js).
 *
 * Every line the caption or Zippy's speech bubble shows is a key in locales/locales.json. Its recording,
 * once it has one, is assets/vo/<language>/<key>.mp3 (I18n.voice(key)), made in Aamir's studio in one
 * woman's voice (CLAUDE.md), and VO_LINES (js/vo_lines.js) holds its length and word timings. A line is
 * found by what it says (the key whose words, in this language, are the line's), wherever the game says
 * it. js/audio.js plays the clips; a line without a clip, or a browser that can't play MP3, uses the
 * device's own voice.
 *
 *   CQVoice.lookup(text)  -> { id, secs, src, words } or null (id: the line's key; words: when each word of
 *                            the line, split at spaces, starts and ends in the clip, in s: [start, end…])
 *   CQVoice.on()          -> true when recordings are in use
 *   CQVoice.element()     -> the one <audio> element every line plays on
 *   CQVoice.rate          -> playback speed: 1, or ?vospeed=2 (0.5–4) to check the lines quickly
 *   CQVoice.unlock()      -> call from a tap (Play): tablets only play sound that a tap started
 *   CQVoice.prefetch()    -> fetch every clip quietly, one at a time (when the game is on a server)
 *
 * ?vo=0 in the address turns the recordings off (the device voice reads every line).
 */
(function (win) {
  'use strict';

  var params = null;
  try { params = new win.URLSearchParams(win.location.search); } catch (e) { /* old browser */ }
  var off = !!params && params.get('vo') === '0';
  var rate = Math.max(0.5, Math.min(4, parseFloat(params && params.get('vospeed')) || 1));
  var el = null, unlocked = false, prefetching = false, ext = null;
  var blobs = {}; // key -> object URL of the prefetched file
  var byText = null; // a recorded line's words in this language -> its key
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  // this language's recorded lines: key -> [its length in s, its word timings]
  function lines() {
    var all = typeof VO_LINES !== 'undefined' ? VO_LINES : null; // eslint-disable-line no-undef
    var lang = win.I18n && win.I18n.voiceLang ? win.I18n.voiceLang() : 'en';
    return (all && all[lang]) || null;
  }
  // can this device play the clips? '.mp3' (every browser the game runs in can), '' if not
  function type() {
    if (ext === null) {
      ext = '';
      try {
        var a = typeof win.Audio === 'function' ? new win.Audio() : null;
        if (a && a.canPlayType('audio/mpeg') !== '') ext = '.mp3';
      } catch (e) { ext = ''; }
    }
    return ext;
  }
  function on() {
    return !off && !!lines() && !!type() && !!win.I18n;
  }
  function keyOf(text) {
    var map = lines();
    if (!byText) {
      byText = {};
      for (var k in map) if (own(map, k) && !own(byText, win.T(k))) byText[win.T(k)] = k;
    }
    return own(byText, text) ? byText[text] : null;
  }
  function lookup(text) {
    if (text === null || text === undefined || !on()) return null;
    var key = keyOf(String(text));
    if (key === null) return null;
    var e = lines()[key];
    return { id: key, secs: e[0], src: blobs[key] || win.I18n.voice(key), words: e[1] || null };
  }
  function element() {
    if (!el && typeof win.Audio === 'function') {
      el = new win.Audio();
      el.preload = 'auto';
    }
    return el;
  }
  function silentWav() { // a tiny silent WAV built in memory
    var n = 64, b = new Uint8Array(44 + n * 2), v = new DataView(b.buffer), s = '', i;
    function str(o, x) { for (var j = 0; j < x.length; j++) b[o + j] = x.charCodeAt(j); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true);
    v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
    for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return 'data:audio/wav;base64,' + win.btoa(s);
  }
  // From the Play tap: play the element muted, then pause it, so later lines may play without a tap.
  function unlock() {
    if (unlocked || !on()) return;
    var a = element();
    if (!a) return;
    unlocked = true;
    var src = silentWav();
    function done() {
      if (a.src !== src) return; // a line has started meanwhile
      try { a.pause(); } catch (e) { /* ignore */ }
      a.muted = false;
    }
    try {
      a.muted = true;
      a.src = src;
      var p = a.play();
      if (p && p.then) p.then(done, done); else done();
    } catch (e) { a.muted = false; }
    prefetch();
  }
  // Fetch every clip quietly, one after another, so each is ready before it is needed. Only when the
  // game is served over http(s): opened straight from the folder, the files are already at hand.
  function prefetch() {
    var map = lines();
    if (prefetching || !on() || !/^https?:$/.test(win.location.protocol) || typeof win.fetch !== 'function' || !win.URL || !win.URL.createObjectURL) return;
    prefetching = true;
    var ids = Object.keys(map); // (in the order a child first hears them)
    var i = 0;
    (function next() {
      if (i >= ids.length) return;
      var id = ids[i++];
      win.fetch(win.I18n.voice(id))
        .then(function (r) { return r.ok ? r.blob() : null; })
        .then(function (b) { if (b && b.size) blobs[id] = win.URL.createObjectURL(b); }, function () { /* played from the file instead */ })
        .then(next, next);
    })();
  }

  win.CQVoice = {
    lookup: lookup,
    on: on,
    element: element,
    rate: rate,
    unlock: unlock,
    prefetch: prefetch
  };
})(window);
