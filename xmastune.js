/* Site music: three tracks (four on New Year's Day) with an AY-chip square-wave lead and 50 Hz arpeggio chords.
   "Bananas!" (an original tune, 130 BPM), Jingle Bells (traditional, 1857) as drum & bass at 184 BPM,
   and "Steel Patrol" (an original tune in the style of 128K Spectrum game music, 140 BPM).
   The track button switches tunes and the speaker icon mutes. To remove it, take out the <script src="xmastune.js"> line. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  /* Two tracks, picked with the track button next to the speaker. [midi note or 0 for rest, length in beats] */
  /* "Bananas!", an original tune for Retro Port Lab */
  var A = [[76,.5],[76,.5],[79,1],[76,.5],[72,.5],[74,1],   [74,.5],[74,.5],[77,1],[74,.5],[71,.5],[72,1],
           [69,.5],[72,.5],[77,1],[76,.5],[74,.5],[72,1],   [74,1],[76,.5],[74,.5],[71,1],[67,1],
           [76,.5],[76,.5],[79,1],[81,.5],[79,.5],[76,1],   [77,.5],[77,.5],[81,1],[79,.5],[77,.5],[76,1],
           [74,.5],[76,.5],[77,.5],[79,.5],[81,.5],[79,.5],[77,.5],[74,.5],   [72,1.5],[67,.5],[72,2]];
  var B = [[81,.75],[81,.25],[79,.5],[76,.5],[72,1],[76,1],   [77,.75],[77,.25],[76,.5],[74,.5],[72,1],[69,1],
           [79,.5],[84,.5],[83,.5],[81,.5],[79,1],[76,1],      [74,.5],[79,.5],[77,.5],[74,.5],[71,1],[67,1],
           [81,.75],[81,.25],[79,.5],[76,.5],[72,1],[76,1],   [77,.5],[81,.5],[79,.5],[77,.5],[76,1],[74,1],
           [71,.5],[74,.5],[79,.5],[83,.5],[86,1],[83,1],     [84,1],[79,.5],[76,.5],[72,2]];
  /* Jingle Bells (traditional, 1857) */
  var JA = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],
           [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[76,1],[74,1],[74,1],[76,1],[74,2],[79,2]];
  var JB = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],
           [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[79,1],[79,1],[77,1],[74,1],[72,4]];
  /* "Steel Patrol", an original tune in the style of 1980s 128K Spectrum game music */
  var SP = [[74,.75],[74,.25],[77,.5],[81,1],[79,.5],[77,.5],[76,.5],   [74,2],[69,1],[72,.5],[74,.5],
            [77,.75],[77,.25],[74,.5],[70,1],[72,.5],[74,.5],[77,.5],   [76,1.5],[72,.5],[79,1],[76,1],
            [81,.75],[81,.25],[79,.5],[77,.5],[81,1],[86,1],            [84,.5],[81,.5],[77,.5],[74,.5],[77,1],[81,1],
            [82,1],[81,.5],[77,.5],[79,1],[77,.5],[74,.5],              [73,1.5],[76,.5],[81,2],
            [79,.75],[79,.25],[82,.5],[86,1],[84,.5],[82,.5],[81,.5],   [79,2],[74,1],[77,.5],[79,.5],
            [81,.75],[81,.25],[77,.5],[74,1],[77,.5],[81,.5],[84,.5],   [86,3],[0,.5],[81,.5],
            [82,.5],[81,.5],[79,.5],[77,.5],[79,1],[82,1],              [84,.5],[82,.5],[81,.5],[79,.5],[76,1],[79,1],
            [81,.5],[85,.5],[88,1],[85,.5],[81,.5],[76,1],              [73,.5],[76,.5],[81,.5],[85,.5],[88,2]];
  var TRACKS = [
    { name: 'Bananas!', short: 'Bananas!', bpm: 130, dnb: false, melody: A.concat(B),
      ch: { C: [60,64,67], F: [60,65,69], G: [59,62,67], Am: [57,60,64] }, bass: { C: 36, F: 41, G: 43, Am: 33 },
      bars: ['C','G','F','G','C','F','G','C','Am','F','C','G','Am','F','G','C'] },
    { name: 'Jingle Bells DnB', short: 'Jingle DnB', bpm: 184, dnb: true, melody: JA.concat(JB),
      ch: { C: [60,64,67], F: [60,65,69], G: [59,62,67], D: [62,66,69] }, bass: { C: 36, F: 41, G: 43, D: 38 },
      bars: ['C','C','C','C','F','C','D','G','C','C','C','C','F','C','G','C'] },
    { name: 'Steel Patrol', short: 'Steel', bpm: 140, dnb: false, robo: true, melody: SP,
      ch: { Dm: [62,65,69], Bb: [58,62,65], C: [60,64,67], A: [57,61,64], Gm: [55,58,62] }, bass: { Dm: 38, Bb: 34, C: 36, A: 33, Gm: 31 },
      bars: ['Dm','Dm','Bb','C','Dm','Dm','Bb','A','Gm','Gm','Dm','Dm','Bb','C','A','A'] }
  ];
  /* "Happy New Year", an original tune in the style of the 128K Spectrum's AY chip, 150 BPM. It joins the tracks for
     New Year's Day 2027 (UK time) and starts by itself at midnight, unless the music was muted. ?newyear shows it early. */
  var NYM = [[79,.5],[79,.5],[83,1],[81,.5],[79,.5],[78,1],   [76,.5],[78,.5],[81,1],[78,1],[74,1],
             [76,.5],[79,.5],[83,1],[86,1],[83,1],            [84,1.5],[83,.5],[81,1],[79,1],
             [79,.5],[79,.5],[83,1],[81,.5],[79,.5],[78,1],   [81,.5],[83,.5],[86,1],[85,.5],[83,.5],[81,1],
             [79,.5],[81,.5],[83,.5],[84,.5],[83,1],[81,1],   [78,1],[74,1],[81,2],
             [83,.75],[83,.25],[86,.5],[83,.5],[79,1],[83,1], [84,.75],[84,.25],[88,.5],[84,.5],[81,1],[84,1],
             [86,.5],[83,.5],[79,.5],[83,.5],[86,1],[91,1],   [90,1],[88,.5],[86,.5],[85,1],[81,1],
             [88,.5],[86,.5],[84,.5],[83,.5],[81,1],[84,1],   [83,.5],[81,.5],[78,.5],[81,.5],[86,2],
             [91,1],[86,.5],[83,.5],[79,1],[83,1],            [79,2],[0,1],[74,.5],[78,.5]];
  var NYT = { name: 'Happy New Year', short: '2027', bpm: 150, dnb: false, robo: true, melody: NYM,
    ch: { G: [67,71,74], D: [62,66,69], Em: [64,67,71], C: [60,64,67] }, bass: { G: 31, D: 38, Em: 28, C: 36 },
    bars: ['G','D','Em','C','G','D','C','D','Em','C','G','D','C','D','G','G'] };
  var NY_AT = Date.UTC(2027, 0, 1, 0, 0, 0), NY_END = Date.UTC(2027, 0, 2, 0, 0, 0);
  function nyNow() { var n = Date.now(); return (n >= NY_AT && n < NY_END) || /[?&]newyear/.test(location.search); }
  var nyIn = nyNow(); if (nyIn) TRACKS.push(NYT);
  var cur = 0, T, BEAT, LOOP;
  function useTrack(i) { cur = (i + TRACKS.length) % TRACKS.length; T = TRACKS[cur]; BEAT = 60 / T.bpm; LOOP = T.bars.length * 4 * BEAT; }

  var ctx = null, master = null, on = false, pass = 0, timer = null, nextLoop = 0, noiseBuf = null, live = [];
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function voice(type, level) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; g.gain.value = 0; o.connect(g); g.connect(master); o.start();
    live.push(o);
    return { o: o, g: g, level: level };
  }
  var lead, arp;

  function note(v, t, m, len, decay) {
    v.o.frequency.setValueAtTime(hz(m), t);
    v.g.gain.setValueAtTime(v.level, t);
    if (decay) v.g.gain.setTargetAtTime(v.level * 0.55, t + 0.03, decay);
    v.g.gain.setValueAtTime(0, t + len * 0.92);
  }
  function hit(t, len, level, cut) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = cut;
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + len + 0.02);
  }
  function kick(t) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(36, t + 0.14);
    g.gain.setValueAtTime(T.dnb ? 1.5 : 1.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + (T.dnb ? 0.42 : 0.3));
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.45);
  }
  function snare(t, level) {
    hit(t, 0.14, 0.45 * level, 1200);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.06);
    g.gain.setValueAtTime(0.18 * level, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.1);
  }
  /* rolling reese-style bass: two detuned saws through a moving low-pass filter */
  function bassNote(t, m, len) {
    var f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'lowpass';
    if (T.dnb) { f.Q.value = 9; f.frequency.setValueAtTime(140, t); f.frequency.linearRampToValueAtTime(950, t + len * 0.45); f.frequency.linearRampToValueAtTime(180, t + len); }
    else if (T.robo) { f.Q.value = 3; f.frequency.setValueAtTime(1400, t); f.frequency.linearRampToValueAtTime(500, t + len); }
    else { f.Q.value = 4; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(700, t + len * 0.3); f.frequency.linearRampToValueAtTime(260, t + len); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.7, t + 0.01); g.gain.setValueAtTime(0.7, t + len * 0.85); g.gain.linearRampToValueAtTime(0.0001, t + len);
    (T.dnb ? [-14, 0, 14] : [-6, 6]).forEach(function (cents) {
      var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = cents;
      o.connect(f); o.start(t); o.stop(t + len + 0.02);
    });
    var sub = ctx.createOscillator(), sg = ctx.createGain(), sl = T.dnb ? 0.85 : 0.6; sub.type = 'sine'; sub.frequency.value = hz(m);
    sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(sl, t + 0.01); sg.gain.setValueAtTime(sl, t + len * 0.85); sg.gain.linearRampToValueAtTime(0.0001, t + len);
    sub.connect(sg); sg.connect(master); sub.start(t); sub.stop(t + len + 0.02);
    f.connect(g); g.connect(master);
  }

  function bananasLoop(t0, pass) {
    var S = BEAT / 4; /* a sixteenth */
    var t = t0;
    T.melody.forEach(function (n) { var len = n[1] * BEAT; if (n[0]) note(lead, t, n[0], len, 0.16); t += len; });
    T.bars.forEach(function (c, i) {
      var bt = t0 + i * 4 * BEAT, chord = T.ch[c], root = T.bass[c], fill = i % 8 === 7;
      /* bouncy beat: kick on 1 and 3 with a skip, snare on 2 and 4, open off-beat hats */
      kick(bt); kick(bt + 8 * S); if (i % 2) kick(bt + 14 * S);
      for (var k = 0; k < 16; k++) {
        var st = bt + k * S;
        if (k === 4 || k === 12) snare(st, 0.9);
        else if (fill && k >= 12) snare(st, 0.4 + (k - 12) * 0.12);
        if (k % 4 === 2) hit(st, 0.07, 0.13, 6500);        /* off-beat hat */
        else if (k % 2 === 1) hit(st, 0.02, 0.04, 9000);   /* little ticks */
      }
      /* bouncing octave bass */
      for (var q = 0; q < 8; q++) bassNote(bt + q * 2 * S, root + (q % 2 ? 12 : 0), 1.6 * S);
      /* AY chip chords: the 50 Hz arpeggio on the skank off-beats */
      var up = pass % 2 ? 12 : 0;
      [2, 6, 10, 14].forEach(function (k) {
        var st = bt + k * S;
        arp.g.gain.setValueAtTime(arp.level, st); arp.g.gain.setValueAtTime(0, st + S * 1.6);
        for (var a = 0, at = st; at < st + S * 1.6; a++, at += 1 / 50) arp.o.frequency.setValueAtTime(hz(chord[a % 3] + up), at);
      });
    });
  }

  function dnbLoop(t0, pass) {
    var S = BEAT / 4, t = t0;
    T.melody.forEach(function (n) { var len = n[1] * BEAT; if (n[0]) note(lead, t, n[0], len, 0.18); t += len; });
    T.bars.forEach(function (c, bar) {
      var bt = t0 + bar * 4 * BEAT, chord = T.ch[c], root = T.bass[c];
      /* two-step break: kick on 1 and the "and" of 3, snare on 2 and 4 */
      kick(bt); kick(bt + 10 * S);
      if (bar % 4 === 3) kick(bt + 14 * S);
      var roll = bar % 8 === 7;
      for (var k = 0; k < 16; k++) {
        var st = bt + k * S;
        if (k === 4 || k === 12) snare(st, 1);
        else if (roll && k >= 8) snare(st, 0.35 + (k - 8) * 0.08);
        else if (k === 7 || k === 15) snare(st, 0.22);
        if (k % 2 === 0) hit(st, 0.03, k % 4 === 2 ? 0.12 : 0.07, 8000);
        else hit(st, 0.02, 0.035, 9000);
      }
      /* rolling bass line */
      [[0, 2, 0], [2, 2, 0], [4, 2, 12], [6, 2, 0], [8, 2, -12], [10, 3, 0], [13, 1, 12], [14, 2, 7]].forEach(function (b) { bassNote(bt + b[0] * S, root + b[2], b[1] * S); });
      /* AY chip stabs: the 50 Hz arpeggio, gated on the off-beats */
      var up = pass % 2 ? 12 : 0;
      [2, 3, 8, 9, 14].forEach(function (k) {
        var st = bt + k * S;
        arp.g.gain.setValueAtTime(arp.level, st); arp.g.gain.setValueAtTime(0, st + S * 0.9);
        for (var a = 0, at = st; at < st + S; a++, at += 1 / 50) arp.o.frequency.setValueAtTime(hz(chord[a % 3] + up), at);
      });
    });
  }
  function roboLoop(t0, pass) {
    var S = BEAT / 4, t = t0;
    T.melody.forEach(function (n) { var len = n[1] * BEAT; if (n[0]) note(lead, t, n[0], len, 0.2); t += len; });
    T.bars.forEach(function (c, bar) {
      var bt = t0 + bar * 4 * BEAT, chord = T.ch[c], root = T.bass[c], fill = bar % 8 === 7;
      /* AY-style drums: noise snare, a punchy kick */
      kick(bt); kick(bt + 8 * S); if (bar % 2) kick(bt + 10 * S);
      for (var k = 0; k < 16; k++) {
        var st = bt + k * S;
        if (fill && k >= 8) snare(st, 0.35 + (k - 8) * 0.08);
        else if (k === 4 || k === 12) snare(st, 0.9);
        hit(st, 0.02, k % 4 === 0 ? 0.06 : 0.035, 9000);
      }
      /* the classic octave-jumping sixteenth bass */
      for (var q = 0; q < 16; q++) bassNote(bt + q * S, root + (q % 2 ? 12 : 0), S * 0.85);
      /* constant 50 Hz chord arpeggio, gated on each eighth, up an octave on the second time round */
      var up = pass % 2 ? 12 : 0;
      for (var e = 0; e < 8; e++) {
        var st2 = bt + e * 2 * S;
        arp.g.gain.setValueAtTime(arp.level, st2); arp.g.gain.setValueAtTime(0, st2 + S * 1.7);
        for (var a = 0, at = st2; at < st2 + S * 1.7; a++, at += 1 / 50) arp.o.frequency.setValueAtTime(hz(chord[a % 3] + up), at);
      }
    });
  }
  function scheduleLoop(t0, pass) { if (T.robo) roboLoop(t0, pass); else if (T.dnb) dnbLoop(t0, pass); else bananasLoop(t0, pass); }

  function pump() {
    if (!on) return;
    while (nextLoop < ctx.currentTime + 2) { scheduleLoop(nextLoop, pass++); nextLoop += LOOP; }
    timer = setTimeout(pump, 500);
  }

  function build() {
    ctx = new AC();
    ctx.onstatechange = function () { paint(); };
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function start() {
    if (!ctx) build();
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 5; comp.connect(ctx.destination);
    var low = ctx.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 140; low.gain.value = 7; low.connect(comp);
    master = ctx.createGain(); master.gain.value = 0.16; master.connect(low);
    lead = voice('square', 0.42); arp = voice('square', 0.2);
    on = true; pass = 0; nextLoop = ctx.currentTime + 0.1; pump();
    unlock();
    try { window.dispatchEvent(new Event('rplmusic-on')); } catch (e) {}
  }
  function stop() {
    on = false; clearTimeout(timer);
    if (master) { try { master.gain.setTargetAtTime(0, ctx.currentTime, 0.03); } catch (e) {} var m = master; setTimeout(function () { m.disconnect(); }, 200); }
    live.forEach(function (o) { try { o.stop(ctx.currentTime + 0.15); } catch (e) {} }); live = [];
  }
  /* Phones and most browsers only allow sound after a tap, click or key press */
  function unlock() {
    if (!ctx) return;
    try {
      if (ctx.state !== 'running') ctx.resume();
      var b = ctx.createBuffer(1, 1, 22050), src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.start(0);
    } catch (e) {}
    setTimeout(paint, 60);
  }
  function running() { return on && ctx && ctx.state === 'running'; }

  /* Remember mute between visits */
  var store = { get: function () { try { return localStorage.getItem('rplTune'); } catch (e) { return null; } },
                set: function (v) { try { localStorage.setItem('rplTune', v); } catch (e) {} } };
  var wanted = store.get() !== 'off';
  /* On pages with the RPL TV, the TV has the sound: the music waits until someone turns it on */
  if (document.querySelector('.rpltv')) wanted = false;
  window.RPLMusic = { quiet: function () { if (!wanted && !on) return; wanted = false; if (on) stop(); paint(); } };
  var saved = 0; try { saved = parseInt(localStorage.getItem('rplTrack'), 10) || 0; } catch (e) {}
  useTrack(nyIn ? TRACKS.length - 1 : saved);

  /* Speaker icon in the menu */
  var css = document.createElement('style');
  css.textContent = '.tune{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin:-10px -6px -10px 0;border:0;border-radius:10px;background:transparent;color:inherit;cursor:pointer;opacity:.85;padding:0;flex:none}' +
    '.tune:hover{opacity:1}.tune:focus-visible{outline:3px solid #13a9e0;outline-offset:-2px}.tune svg{width:22px;height:22px}' +
    '.tune.wait .w{animation:tw 1.2s steps(2) infinite}@keyframes tw{50%{opacity:.25}}' +
    '@media (prefers-reduced-motion:reduce){.tune.wait .w{animation:none}}' +
    '.trk{display:inline-flex;align-items:center;gap:6px;height:30px;margin:-4px 2px -4px 4px;padding:0 10px;border:2px solid currentColor;border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:700;cursor:pointer;opacity:.85;white-space:nowrap;flex:none}' +
    '.trk:hover{opacity:1}.trk:focus-visible{outline:3px solid #13a9e0;outline-offset:2px}.trk svg{width:14px;height:14px}.trk .s{display:none}' +
    '.top{position:relative}.top .music{display:flex;align-items:center;gap:4px;margin-left:auto;order:2}.top .music .trk,.top .music .tune{margin:0}.top .nav{order:3;flex-basis:100%}' +
    '@media(max-width:700px){.top .trk .l{display:none}.top .trk .s{display:inline}.top .trk{height:30px;padding:0 8px;font-size:12px}.top .music{position:absolute;top:-8px;right:-8px}.top .logo{padding-right:130px}}';
  document.head.appendChild(css);
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'tune';
  var SPK = '<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/>';
  function paint() {
    var playing = running(), wait = wanted && !playing;
    btn.classList.toggle('wait', wait);
    btn.setAttribute('aria-pressed', String(wanted));
    btn.setAttribute('aria-label', wanted ? 'Mute the music' : 'Play the music');
    btn.title = wanted ? (wait ? 'Music: tap anywhere to start' : 'Mute the music') : 'Play the music';
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + SPK +
      (wanted ? '<g class="w" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5"/><path d="M18 7a7 7 0 0 1 0 10"/></g>'
              : '<path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15 9.5l5 5M20 9.5l-5 5"/>') + '</svg>';
  }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (wanted && !running()) { if (!on) start(); else unlock(); paint(); return; }  /* first tap starts it */
    wanted = !wanted; store.set(wanted ? 'on' : 'off');
    if (wanted) start(); else stop();
    paint();
  });
  /* Track button: tap to switch between the tunes */
  var trk = document.createElement('button');
  trk.type = 'button'; trk.className = 'trk';
  function paintTrack() {
    var next = TRACKS[(cur + 1) % TRACKS.length].name;
    trk.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="M5 1h8v9a2 2 0 1 1-2-2h0V4H7v8a2 2 0 1 1-2-2z"/></svg><span class="l">' + T.name + '</span><span class="s">' + T.short + '</span>';
    trk.setAttribute('aria-label', 'Track: ' + T.name + '. Switch to ' + next);
    trk.title = 'Now: ' + T.name + ' \u00b7 tap for ' + next;
  }
  trk.addEventListener('click', function (e) {
    e.stopPropagation();
    useTrack(cur + 1);
    try { localStorage.setItem('rplTrack', String(cur)); } catch (err) {}
    paintTrack();
    if (!wanted) { wanted = true; store.set('on'); }
    if (on) stop();
    start(); paint();
  });
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var music = document.createElement('div'); music.className = 'music';
  music.appendChild(trk); music.appendChild(btn);
  var top = nav.closest('.top');
  if (top) top.insertBefore(music, nav); else { nav.appendChild(trk); nav.appendChild(btn); }
  paintTrack(); paint();

  /* midnight: the New Year tune joins the tracks and starts playing, unless the music was muted */
  setInterval(function () {
    if (nyIn || !nyNow()) return;
    nyIn = true; TRACKS.push(NYT); useTrack(TRACKS.length - 1); paintTrack();
    if (store.get() === 'off') return;
    wanted = true; if (on) stop(); start(); paint();
  }, 1000);

  /* Try to start straight away; if the browser blocks it, start on the first tap, click or key */
  if (wanted) { try { start(); } catch (e) {} }
  var gesture = function (e) {
    if (e && e.target && e.target.closest && e.target.closest('.tune, .trk')) return;
    if (wanted) { if (!on) start(); else unlock(); }
    if (running()) ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (t) { removeEventListener(t, gesture, true); });
  };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (t) { addEventListener(t, gesture, true); });
  document.addEventListener('visibilitychange', function () { if (ctx && on) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
})();
