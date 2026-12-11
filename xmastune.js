/* "Bananas!": an original bouncy chip tune for Retro Port Lab, 130 BPM, with an AY-chip square-wave lead and 50 Hz arpeggio chords.
   Plays from the speaker icon in the menu. To remove it, take out the <script src="xmastune.js"> line. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  var BEAT = 60 / 130; /* a bouncy 130 BPM */
  /* "Bananas!", an original tune for Retro Port Lab. [midi note or 0 for rest, length in beats] */
  var A = [[76,.5],[76,.5],[79,1],[76,.5],[72,.5],[74,1],   [74,.5],[74,.5],[77,1],[74,.5],[71,.5],[72,1],
           [69,.5],[72,.5],[77,1],[76,.5],[74,.5],[72,1],   [74,1],[76,.5],[74,.5],[71,1],[67,1],
           [76,.5],[76,.5],[79,1],[81,.5],[79,.5],[76,1],   [77,.5],[77,.5],[81,1],[79,.5],[77,.5],[76,1],
           [74,.5],[76,.5],[77,.5],[79,.5],[81,.5],[79,.5],[77,.5],[74,.5],   [72,1.5],[67,.5],[72,2]];
  var B = [[81,.75],[81,.25],[79,.5],[76,.5],[72,1],[76,1],   [77,.75],[77,.25],[76,.5],[74,.5],[72,1],[69,1],
           [79,.5],[84,.5],[83,.5],[81,.5],[79,1],[76,1],      [74,.5],[79,.5],[77,.5],[74,.5],[71,1],[67,1],
           [81,.75],[81,.25],[79,.5],[76,.5],[72,1],[76,1],   [77,.5],[81,.5],[79,.5],[77,.5],[76,1],[74,1],
           [71,.5],[74,.5],[79,.5],[83,.5],[86,1],[83,1],     [84,1],[79,.5],[76,.5],[72,2]];
  var MELODY = A.concat(B);
  var CH = { C: [60,64,67], F: [60,65,69], G: [59,62,67], Am: [57,60,64] };
  var BASS = { C: 36, F: 41, G: 43, Am: 33 };
  var BARS = ['C','G','F','G','C','F','G','C','Am','F','C','G','Am','F','G','C'];
  var LOOP = BARS.length * 4 * BEAT;

  var ctx = null, master = null, on = false, timer = null, nextLoop = 0, noiseBuf = null, live = [];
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
    g.gain.setValueAtTime(1.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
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
    f.type = 'lowpass'; f.Q.value = 4;
    f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(700, t + len * 0.3); f.frequency.linearRampToValueAtTime(260, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.7, t + 0.01); g.gain.setValueAtTime(0.7, t + len * 0.85); g.gain.linearRampToValueAtTime(0.0001, t + len);
    [-6, 6].forEach(function (cents) {
      var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = cents;
      o.connect(f); o.start(t); o.stop(t + len + 0.02);
    });
    var sub = ctx.createOscillator(), sg = ctx.createGain(); sub.type = 'sine'; sub.frequency.value = hz(m);
    sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.6, t + 0.01); sg.gain.setValueAtTime(0.6, t + len * 0.85); sg.gain.linearRampToValueAtTime(0.0001, t + len);
    sub.connect(sg); sg.connect(master); sub.start(t); sub.stop(t + len + 0.02);
    f.connect(g); g.connect(master);
  }

  function scheduleLoop(t0, pass) {
    var S = BEAT / 4; /* a sixteenth */
    var t = t0;
    MELODY.forEach(function (n) { var len = n[1] * BEAT; if (n[0]) note(lead, t, n[0], len, 0.16); t += len; });
    BARS.forEach(function (c, i) {
      var bt = t0 + i * 4 * BEAT, chord = CH[c], root = BASS[c], fill = i % 8 === 7;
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

  function pump() {
    if (!on) return;
    while (nextLoop < ctx.currentTime + 2) { scheduleLoop(nextLoop, Math.round(nextLoop / LOOP)); nextLoop += LOOP; }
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
    on = true; nextLoop = ctx.currentTime + 0.1; pump();
    unlock();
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

  /* Speaker icon in the menu */
  var css = document.createElement('style');
  css.textContent = '.tune{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin:-10px -6px -10px 0;border:0;border-radius:10px;background:transparent;color:inherit;cursor:pointer;opacity:.85;padding:0;flex:none}' +
    '.tune:hover{opacity:1}.tune:focus-visible{outline:3px solid #13a9e0;outline-offset:-2px}.tune svg{width:22px;height:22px}' +
    '.tune.wait .w{animation:tw 1.2s steps(2) infinite}@keyframes tw{50%{opacity:.25}}' +
    '@media (prefers-reduced-motion:reduce){.tune.wait .w{animation:none}}' +
    '.top{position:relative}@media(max-width:700px){.top .tune{position:absolute;top:-6px;right:-8px;margin:0}.top .logo{padding-right:40px}}';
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
  var nav = document.querySelector('.nav');
  if (!nav) return;
  nav.appendChild(btn);
  paint();

  /* Try to start straight away; if the browser blocks it, start on the first tap, click or key */
  if (wanted) { try { start(); } catch (e) {} }
  var gesture = function (e) {
    if (e && e.target && e.target.closest && e.target.closest('.tune')) return;
    if (wanted) { if (!on) start(); else unlock(); }
    if (running()) ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (t) { removeEventListener(t, gesture, true); });
  };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (t) { addEventListener(t, gesture, true); });
  document.addEventListener('visibilitychange', function () { if (ctx && on) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
})();
