/* Christmas tune in the style of the Spectrum 128's AY chip: Jingle Bells (traditional, 1857).
   Three square-wave channels (lead, arpeggio chords, bass) plus noise drums.
   Adds a "Christmas tune" on/off button. To remove it, take out the <script src="xmastune.js"> line. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  var BEAT = 0.36; /* seconds per quarter note */
  /* Melody: [midi note or 0 for rest, length in beats] */
  var A = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],
           [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[76,1],[74,1],[74,1],[76,1],[74,2],[79,2]];
  var B = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],
           [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[79,1],[79,1],[77,1],[74,1],[72,4]];
  var MELODY = A.concat(B);
  var CH = { C: [60,64,67], F: [60,65,69], G: [59,62,67], D: [62,66,69] };
  var BASS = { C: 36, F: 41, G: 43, D: 38 };
  var BARS = ['C','C','C','C','F','C','D','G','C','C','C','C','F','C','G','C'];
  var LOOP = BARS.length * 4 * BEAT;

  var ctx = null, master = null, on = false, timer = null, nextLoop = 0, noiseBuf = null, live = [];
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function voice(type, level) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; g.gain.value = 0; o.connect(g); g.connect(master); o.start();
    live.push(o);
    return { o: o, g: g, level: level };
  }
  var lead, arp, bass;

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

  function scheduleLoop(t0, pass) {
    /* lead */
    var t = t0;
    MELODY.forEach(function (n) { if (n[0]) note(lead, t, n[0] + (pass % 2 ? 0 : 0), n[1] * BEAT, 0.12); t += n[1] * BEAT; });
    /* arpeggio chords at 50 steps a second, like a 50 Hz AY player, and bass */
    var step = 1 / 50;
    BARS.forEach(function (c, i) {
      var bt = t0 + i * 4 * BEAT, chord = CH[c], up = pass % 2 ? 12 : 0;
      arp.g.gain.setValueAtTime(arp.level, bt);
      for (var k = 0, at = bt; at < bt + 4 * BEAT - 0.001; k++, at += step) arp.o.frequency.setValueAtTime(hz(chord[k % 3] + up), at);
      for (var b = 0; b < 4; b++) {
        var tb = bt + b * BEAT;
        note(bass, tb, BASS[c] + (b % 2 ? 7 : 0), BEAT * 0.9, 0.08);
        hit(tb + BEAT / 2, 0.04, 0.10, 7000);                 /* hat */
        if (b % 2) hit(tb, 0.12, 0.28, 1500);                  /* snare */
      }
    });
  }

  function pump() {
    if (!on) return;
    while (nextLoop < ctx.currentTime + 2) { scheduleLoop(nextLoop, Math.round(nextLoop / LOOP)); nextLoop += LOOP; }
    timer = setTimeout(pump, 500);
  }

  function start() {
    if (!ctx) {
      ctx = new AC();
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    master = ctx.createGain(); master.gain.value = 0.13; master.connect(ctx.destination);
    lead = voice('square', 0.55); arp = voice('square', 0.22); bass = voice('square', 0.4);
    on = true; nextLoop = ctx.currentTime + 0.1; pump();
  }
  function stop() {
    on = false; clearTimeout(timer);
    if (master) { try { master.gain.setTargetAtTime(0, ctx.currentTime, 0.03); } catch (e) {} var m = master; setTimeout(function () { m.disconnect(); }, 200); }
    live.forEach(function (o) { try { o.stop(ctx.currentTime + 0.15); } catch (e) {} }); live = [];
  }

  /* On/off button */
  var css = document.createElement('style');
  css.textContent = '.tune{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;border:1.5px solid #3a3a42;' +
    'background:transparent;color:#f2f1ee;font:600 15px Archivo,system-ui,sans-serif;cursor:pointer;margin-top:14px}' +
    '.tune[aria-pressed=true]{background:#e5231b;border-color:#e5231b}' +
    '.tune:focus-visible{outline:3px solid #13a9e0;outline-offset:2px}' +
    '.tune i{display:inline-block;width:10px;height:10px;background:currentColor;clip-path:polygon(0 0,100% 50%,0 100%)}' +
    '.tune[aria-pressed=true] i{clip-path:none;width:10px;box-shadow:none;background:linear-gradient(90deg,currentColor 35%,transparent 35% 65%,currentColor 65%)}';
  document.head.appendChild(css);
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'tune'; btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = '<i aria-hidden="true"></i><span>Play the Christmas tune</span>';
  btn.addEventListener('click', function () {
    var now = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(now));
    btn.querySelector('span').textContent = now ? 'Stop the Christmas tune' : 'Play the Christmas tune';
    if (now) start(); else stop();
  });
  var anchor = document.querySelector('.hero p.hint') || document.querySelector('.thanks p.sign');
  if (anchor) anchor.insertAdjacentElement('afterend', btn);
  document.addEventListener('visibilitychange', function () { if (ctx && on) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
})();
