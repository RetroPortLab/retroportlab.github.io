/* Soundtrack for the Ludicrous launch show: original music and sound effects, all synthesised with Web Audio and timed to
   the show's clock (64.6 s). LudAudio.play(ms) starts from that point in the show; LudAudio.stop() silences it. */
window.LudAudio = (function () {
  var ctx = null, out = null, noise = null, T0 = 0, P = 0, live = [];
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function bus() {
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(ctx.destination);
    var g = ctx.createGain(); g.gain.value = 0.55; g.connect(comp); return g;
  }
  /* show ms -> audio time; returns null for cues already passed */
  function at(ms) { return ms < P ? null : T0 + (ms - P) / 1000; }
  function keep(n) { live.push(n); return n; }

  function tone(type, m, ms, dur, vol, slideTo, attack) {
    var t = at(ms); if (t === null) return;
    var o = keep(ctx.createOscillator()), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(typeof m === 'number' && m < 200 ? hz(m) : m, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (attack || 0.005));
    g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  function bell(m, ms, dur, vol) { tone('sine', m, ms, dur, vol); tone('sine', m + 12, ms, dur * 0.6, vol * 0.35); tone('triangle', m + 19, ms, dur * 0.3, vol * 0.12); }
  function nz(ms, dur, vol, ftype, f0, f1, q) {
    var t = at(ms); if (t === null) return;
    var s = keep(ctx.createBufferSource()), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true;
    f.type = ftype || 'lowpass'; f.Q.value = q || 0.7; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  /* a bed that may already be under way when playback starts part-way through */
  function bed(startMs, endMs, vol, ftype, f0, f1, q) {
    if (endMs <= P) return; var s0 = Math.max(startMs, P), t = at(s0), t1 = at(endMs), fade = Math.min(1.5, (endMs - s0) / 2000);
    var s = keep(ctx.createBufferSource()), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true;
    f.type = ftype; f.Q.value = q || 0.7; var k0 = (s0 - startMs) / (endMs - startMs);
    f.frequency.setValueAtTime(f0 + (f1 - f0) * k0, t); f.frequency.linearRampToValueAtTime(f1, t1);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(1.5, fade)); g.gain.setValueAtTime(vol, t1 - fade); g.gain.linearRampToValueAtTime(0.0001, t1);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t1 + 0.05);
  }
  function drone(startMs, endMs, m, vol, c0, c1) {
    if (endMs <= P) return; var s0 = Math.max(startMs, P), t = at(s0), t1 = at(endMs), k0 = (s0 - startMs) / (endMs - startMs);
    var o = keep(ctx.createOscillator()), o2 = keep(ctx.createOscillator()), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.value = hz(m); o2.frequency.value = hz(m) * 1.006; f.type = 'lowpass'; f.Q.value = 4;
    f.frequency.setValueAtTime(c0 + (c1 - c0) * k0, t); f.frequency.linearRampToValueAtTime(c1, t1);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 1); g.gain.setValueAtTime(vol, t1 - 0.2); g.gain.linearRampToValueAtTime(0.0001, t1);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t1 + 0.05); o2.stop(t1 + 0.05);
  }
  function thunder(ms, big) { nz(ms, 0.25, big ? 0.9 : 0.5, 'highpass', 2500); nz(ms + 60, big ? 3.2 : 2.2, big ? 1.0 : 0.6, 'lowpass', 380, 45); if (big) tone('sine', 50, ms, 1.4, 0.7, 28); }
  function kick(ms, v) { var t = at(ms); if (t === null) return; v = (v || 0.8) * 0.8;
    var o = keep(ctx.createOscillator()), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.05);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.13);
    nz(ms, 0.03, v * 0.25, 'lowpass', 900); }
  function snare(ms, v) { nz(ms, 0.14, v || 0.4, 'highpass', 1500); tone('triangle', 190, ms, 0.08, (v || 0.4) * 0.6); }
  function hat(ms, v) { nz(ms, 0.04, v || 0.1, 'highpass', 8000); }
  function crash(ms) { nz(ms, 1.6, 0.35, 'highpass', 5000); }
  function arp(ms, chord, dur, vol) { for (var a = 0, k = 0; a < dur; a += 20, k++) tone('square', chord[k % 3], ms + a, 0.022, vol); }

  /* ---- a SID chip: pulse waves with sweeping width, 50 Hz arpeggios, a resonant filter and noise drums ---- */
  function sidPulse(m, ms, dur, vol, o) { var t = at(ms); if (t === null) return; o = o || {};
    var f0 = hz(m), osc = keep(ctx.createOscillator()); osc.type = 'sawtooth'; osc.frequency.setValueAtTime(o.from ? hz(o.from) : f0, t);
    if (o.from) osc.frequency.exponentialRampToValueAtTime(f0, t + 0.04);                     /* a quick slide into the note */
    var dl = ctx.createDelay(0.05), inv = ctx.createGain(), mix = ctx.createGain(), env = ctx.createGain();
    inv.gain.value = -1; dl.delayTime.setValueAtTime((o.w || 0.3) / f0, t);                  /* saw minus delayed saw = a pulse wave */
    var pw = keep(ctx.createOscillator()), pg = ctx.createGain(); pw.frequency.value = o.pwr || 1.3; pg.gain.value = 0.18 / f0;   /* width sweep */
    pw.connect(pg); pg.connect(dl.delayTime);
    osc.connect(mix); osc.connect(dl); dl.connect(inv); inv.connect(mix);
    var last = mix;
    if (o.cut) { var fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = o.q || 8;        /* the SID's filter, swept down */
      fl.frequency.setValueAtTime(o.cut[0], t); fl.frequency.exponentialRampToValueAtTime(o.cut[1], t + Math.min(dur, o.cut[2] || dur)); mix.connect(fl); last = fl; }
    if (o.vib) { var lf = keep(ctx.createOscillator()), lg = ctx.createGain(); lf.frequency.value = 6.2;    /* vibrato that comes in late */
      lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + 0.16); lg.gain.linearRampToValueAtTime(f0 * 0.025, t + 0.3); lf.connect(lg); lg.connect(osc.frequency); lf.start(t); lf.stop(t + dur + 0.05); }
    env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(vol, t + 0.003);
    env.gain.linearRampToValueAtTime(vol * (o.sus === undefined ? 0.75 : o.sus), t + 0.09); env.gain.setValueAtTime(vol * (o.sus === undefined ? 0.75 : o.sus), t + Math.max(0.1, dur - 0.03));
    env.gain.linearRampToValueAtTime(0.0001, t + dur);
    last.connect(env); env.connect(out); osc.start(t); pw.start(t); osc.stop(t + dur + 0.05); pw.stop(t + dur + 0.05); }
  function sidArp(chord, ms, dur, vol) { var t = at(ms); if (t === null) return;                     /* one voice, three notes at 50 Hz */
    var osc = keep(ctx.createOscillator()), g = ctx.createGain(); osc.type = 'square';
    for (var a = 0, k = 0; a < dur; a += 0.02, k++) osc.frequency.setValueAtTime(hz(chord[k % chord.length]), t + a);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.setValueAtTime(vol * 0.8, t + dur * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(out); osc.start(t); osc.stop(t + dur + 0.05); }
  function sidKick(ms, v) { var t = at(ms); if (t === null) return; v = v || 0.3;
    var o = keep(ctx.createOscillator()), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.07);
    g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.12); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.15);
    nz(ms, 0.012, v * 0.6, 'lowpass', 3000); }
  function sidSnare(ms, v) { v = v || 0.25; nz(ms, 0.13, v, 'bandpass', 2400, 900, 0.6);
    tone('square', 220, ms, 0.03, v * 0.35, 110); }
  function sidHat(ms, v) { nz(ms, 0.025, v || 0.06, 'highpass', 9000); }

  /* a simple step sequencer for the music cues: notes are [midi, beats] */
  function brass(m, ms, dur, vol) { var t = at(ms); if (t === null) return; var f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.Q.value = 1;
    f.frequency.setValueAtTime(600, t); f.frequency.linearRampToValueAtTime(2200, t + 0.06); f.frequency.linearRampToValueAtTime(1400, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    [-6, 6].forEach(function (c) { var o = keep(ctx.createOscillator()); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = c; o.connect(f); o.start(t); o.stop(t + dur + 0.05); });
    f.connect(g); g.connect(out); }
  function melody(startMs, bpm, notes, type, vol, endMs) { var b = 60000 / bpm, ms = startMs;
    notes.forEach(function (n) { if (endMs && ms >= endMs) return; if (n[0]) brass(n[0], ms, n[1] * b / 1000 * 0.92, vol); ms += n[1] * b; }); return ms; }

  function schedule() {
    /* channel changes into each segment */
    [0, 57600, 63600, 70600, 86100, 100100, 114100, 128100, 142100, 156100].forEach(function (c) { tone('square', 2400, c, 0.02, 0.12); nz(c, 0.45, 0.28, 'highpass', 1200); });
    /* ---- HQ, 0 to 6 s ---- */
    bed(1200, 24400, 0.16, 'bandpass', 2600, 3400, 0.6);                    /* rain, until the reveal */
    [[69, 0, 600], [72, 600, 600], [76, 1200, 600], [74, 1800, 400], [72, 2200, 400], [71, 2600, 800], [67, 3400, 400], [69, 3800, 1400]]
      .forEach(function (n) { bell(n[0] + 12, n[1], n[2] / 1000 * 1.6, 0.09); });
    [[45, 0, 2600], [41, 2600, 1200], [40, 3800, 1800]].forEach(function (n) { tone('triangle', n[0], n[1], n[2] / 1000, 0.12, null, 0.2); });
    for (var j = 0; j < 4; j++) bell(88 + (j % 2) * 3, 500 + j * 1300, 0.5, 0.025);                 /* twinkles for the tree lights */
    thunder(4300, false);
    /* ---- storm on the hill, 6 to 24.4 s ---- */
    var S = 6000;
    bed(S + 4000, S + 18400, 0.14, 'bandpass', 300, 900, 3);                /* wind */
    drone(S, S + 12300, 33, 0.09, 180, 900);
    thunder(S + 3800, false); thunder(S + 6100, false);
    nz(S + 6500, 1.4, 0.25, 'bandpass', 600, 2400, 2);                       /* the sign blowing away */
    thunder(S + 12300, true); nz(S + 12300, 1.2, 0.18, 'highpass', 3000);    /* the strike and a fizzing Pi */
    tone('square', 300, S + 13200, 0.35, 0.12, 900);                         /* boing as the banana peeks out */
    nz(S + 14400, 0.9, 0.3, 'bandpass', 400, 2500, 1.5); tone('sawtooth', 110, S + 14400, 0.9, 0.08, 440);   /* rocket lift */
    nz(S + 15200, 3.2, 0.35, 'bandpass', 300, 6000, 1.2); tone('sawtooth', 80, S + 15200, 3.2, 0.12, 1200); tone('square', 160, S + 15200, 3.2, 0.05, 2400);   /* zoom riser */
    /* ---- Introducing Ludicrous Mode, 24.4 to 33 s ---- */
    var R = 24400; crash(R); kick(R, 1); nz(R, 1.6, 0.4, 'lowpass', 1200, 200);      /* impact into the smoke */
    var fan = [[67, .5], [72, .5], [76, 1], [79, 2], [81, .5], [79, .5], [76, 1], [79, 2], [77, .5], [76, .5], [74, 1], [72, 2], [74, .5], [76, .5], [79, 1], [84, 2]];
    var b120 = 500, chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], basses = [36, 33, 41, 43];
    melody(R + 700, 120, fan, 'brass', 0.09); melody(R + 700, 120, fan.map(function (n) { return [n[0] - 12, n[1]]; }), 'brass', 0.04);
    for (var bar = 0; bar < 4; bar++) { var bm = R + 700 + bar * 4 * b120;
      for (var q = 0; q < 8; q++) { tone('triangle', basses[bar], bm + q * b120 / 2, 0.22, 0.2); hat(bm + q * b120 / 2 + b120 / 4, 0.06); }
      for (var k2 = 0; k2 < 4; k2++) { kick(bm + k2 * b120, 0.5); if (k2 % 2) snare(bm + k2 * b120, 0.3); }
      chords[bar].forEach(function (m) { tone('sawtooth', m, bm, 4 * b120 / 1000 * 0.95, 0.025, null, 0.08); }); }   /* soft held chords instead of the arpeggio */
    /* ---- channel flip, 33 to 36.6 s ---- */
    var C = 33000;
    [[0, 350], [1150, 1450], [2250, 2550], [3350, 3600]].forEach(function (w) { nz(C + w[0], (w[1] - w[0]) / 1000, 0.3, 'highpass', 1200); tone('square', 2400, C + w[0], 0.02, 0.15); });
    tone('sine', 1000, C + 350, 0.8, 0.12);                                   /* test card tone */
    tone('sawtooth', 50, C + 1450, 0.8, 0.05);                                /* no-signal hum */
    for (var tp = C + 2550; tp < C + 3350; tp += 60) tone('square', Math.random() < .5 ? 807 : 1600, tp, 0.05, 0.05);   /* tape squeal */
    /* ---- the drag race, 36.6 to 57.6 s ---- */
    var D = 36600;
    tone('square', 523, D + 200, 0.12, 0.1); tone('square', 659, D + 340, 0.12, 0.1); tone('square', 784, D + 480, 0.25, 0.1);   /* RPL RACE ident */
    for (var rv = D + 2800; rv < D + 5400; rv += 180) tone('sawtooth', 55 + Math.random() * 6, rv, 0.17, 0.05);   /* engines idling */
    tone('square', 440, D + 3450, 0.22, 0.14); tone('square', 440, D + 4100, 0.22, 0.14); tone('square', 880, D + 4750, 0.6, 0.16);   /* lights */
    var G = D + 5400;
    nz(G, 1.4, 0.5, 'bandpass', 500, 4000, 1); tone('sawtooth', 70, G, 1.3, 0.14, 600);            /* Ludicrous whoosh */
    for (var pp = G; pp < G + 2600; pp += 140) tone('square', 70, pp, 0.06, 0.06);                  /* old banana putt-putt */
    var b150 = 400, rc = [[62, 65, 69], [62, 65, 69], [58, 62, 65], [60, 64, 67]], rb = [38, 38, 34, 36], end = 57600;
    var riff = [[74, .5], [77, .5], [81, .5], [77, .5], [79, 1], [77, .5], [76, .5], [74, 1], [69, 1], [74, 1], [77, 1], [82, .5], [81, .5], [79, .5], [77, .5], [79, 1], [77, 1], [76, 1], [79, 1], [84, 2]];
    melody(G, 150, riff.concat(riff, riff), 'brass', 0.08, end);
    for (var rbar = 0; G + rbar * 4 * b150 < end; rbar++) { var rm = G + rbar * 4 * b150, c4 = rbar % 4;
      for (var s16 = 0; s16 < 16; s16++) { var sm = rm + s16 * b150 / 4; if (sm >= end) break; if (s16 % 2 === 0) tone('triangle', rb[c4], sm, 0.16, 0.2); hat(sm, s16 % 4 === 2 ? 0.08 : 0.04);
        if (s16 === 0 || s16 === 8 || s16 === 10) kick(sm, 0.6); if (s16 === 4 || s16 === 12) snare(sm, 0.35); }
      rc[c4].forEach(function (m) { tone('sawtooth', m, rm, Math.min(4 * b150, end - rm) / 1000 * 0.95, 0.02, null, 0.05); }); }
    var X = 44600; crash(X);                                                  /* the 46X sting */ kick(X, 1); [60, 64, 67, 72].forEach(function (m) { tone('sawtooth', m, X, 0.6, 0.06); });
    tone('square', 1568, X + 650, 0.12, 0.08); tone('square', 2093, X + 780, 0.3, 0.08);
    /* ---- also coming soon, 54.6 to 64.6 s ---- */
    /* ---- caffeine supporter ad, 57.6 to 63.6 s ---- */
    var K = 57600;
    nz(K + 600, 1.0, 0.12, 'bandpass', 500, 900, 4); nz(K + 700, 0.8, 0.08, 'bandpass', 1200, 700, 6);   /* a coffee pour */
    var cosy = [[65, .5], [69, .5], [72, 1], [70, .5], [69, .5], [67, 1], [65, .5], [67, .5], [69, .5], [72, .5], [74, 1.5], [72, .5]];
    cosy.reduce(function (ms, n) { bell(n[0] + 12, ms, n[1] * 0.6 * 1.5, 0.07); return ms + n[1] * 600; }, K + 1200);
    [[41, 0], [46, 2400], [48, 4200]].forEach(function (n) { tone('triangle', n[0], K + 1200 + n[1], 1.8, 0.12, null, 0.05); });
    bell(96, K + 3300, 0.6, 0.05);                                             /* a little ding for the heart */
    /* ---- also coming soon, 63.6 to 73.6 s ---- */
    /* ---- NEXTOric out now, 63.6 to 70.6 s ---- */
    var Q = 63600;
    for (var t1 = 0; t1 < 7; t1++) nz(Q + 500 + t1 * 120, 0.03, 0.22, 'bandpass', 2600, null, 3);           /* typing CLOAD"" */
    for (var tp2 = Q + 1800; tp2 < Q + 2600; tp2 += 50) tone('square', Math.random() < .5 ? 1200 : 2400, tp2, 0.04, 0.035);   /* loading */
    crash(Q + 2600); kick(Q + 2600, 1);
    [[72, .5], [76, .5], [79, .5], [84, 1.5], [83, .5], [84, .5], [88, 2]].reduce(function (ms, n) { brass(n[0], ms, n[1] * 0.42, 0.09); return ms + n[1] * 420; }, Q + 2700);
    [[48, 0], [53, 1680], [55, 2520], [48, 3360]].forEach(function (n) { tone('triangle', n[0], Q + 2700 + n[1], 1.6, 0.14, null, 0.05); });
    for (var bq = 0; bq < 10; bq++) { kick(Q + 2700 + bq * 420, 0.45); if (bq % 2) snare(Q + 2700 + bq * 420, 0.25); hat(Q + 2910 + bq * 420, 0.05); }
    bell(96, Q + 4400, 0.5, 0.05);
    /* ---- NEXTDOSVault out now, 70.6 to 83.6 s ---- */
    nz(70600 + 450, 0.6, 0.25, 'bandpass', 300, 2000, 1.2);                                                /* the logo whooshes in */
    kick(70600 + 1050, 0.8); [52, 59, 64, 71].forEach(function (m2) { brass(m2, 70600 + 1050, 1.3, 0.05); });   /* and lands with a chord */
    bell(91, 70600 + 1000, 0.5, 0.05);
    var V = 70600 + 2500;
    for (var t3 = 0; t3 < 8; t3++) nz(V + 300 + t3 * 130, 0.03, 0.22, 'bandpass', 2600, null, 3);            /* typing DOSVAULT */
    for (var sk = 0; sk < 6; sk++) nz(V + 1600 + sk * 140, 0.08, 0.2, 'bandpass', 300 + sk * 40, null, 5);       /* the hard disk seeking */
    crash(V + 2500); kick(V + 2500, 1);
    var vb = 60000 / 140, riffV = [[64, .5], [64, .5], [67, .5], [69, .5], [71, 1], [69, .5], [67, .5], [64, 1], [62, 1], [64, 2]];
    melody(V + 2500, 140, riffV.concat(riffV), 'brass', 0.075, V + 6200);
    for (var bb = 0; V + 2500 + bb * vb / 2 < V + 10400; bb++) { var bm2 = V + 2500 + bb * vb / 2; tone('triangle', [40, 40, 43, 38][Math.floor(bb / 8) % 4], bm2, 0.16, 0.18);
      if (bb % 2 === 0) kick(bm2, 0.5); if (bb % 4 === 2) snare(bm2, 0.3); hat(bm2 + vb / 4, 0.05); }
    for (var md = 0; md < 8; md++) tone('sine', 1200 + (md % 3) * 400, V + 6200 + md * 70, 0.06, 0.03);            /* online: the modem says hello */
    crash(V + 6200); [64, 67, 71, 76].forEach(function (m2) { tone('sawtooth', m2, V + 6200, 0.8, 0.05); });
    var big = [[76, 1], [74, .5], [71, .5], [76, 1], [79, 1], [81, 2], [79, 1], [76, 1]];
    melody(V + 6900, 140, big.concat(big), 'brass', 0.09, V + 10400);
    for (var pg = 0; pg < 8; pg++) bell(88 + (pg % 4) * 2, V + 7000 + pg * 420, 0.2, 0.03);                    /* packets */
    [[72, .5], [76, .5], [79, .5], [84, 1.5], [83, .5], [79, 1]].reduce(function (ms, n) { bell(n[0], ms, n[1] * 0.5 * 1.4, 0.08); return ms + n[1] * 500; }, V + 10500);
    tone('triangle', 48, V + 10500, 2.4, 0.12, null, 0.05);
    /* ---- NEXTAtari7800 out now, 86.1 to 100.1 s ---- */
    var Z = 86100;
    nz(Z + 200, 0.5, 0.15, 'bandpass', 800, 300, 2);                                                     /* the cartridge drops in */
    kick(Z + 1100, 0.9); nz(Z + 1100, 0.12, 0.3, 'lowpass', 1200);                                        /* clunk */
    [60, 67, 72, 76, 79].forEach(function (m3, i) { tone('triangle', m3, Z + 1300 + i * 70, 0.9 - i * 0.1, 0.06); });   /* power on */
    tone('sawtooth', 48, Z + 1600, 1.3, 0.05, null, 0.3);
    var O = Z + 3000;
    crash(O); kick(O, 1);
    var hook = [[72, .5], [72, .5], [79, 1], [77, .5], [76, .5], [74, 1], [72, .5], [74, .5], [76, 1], [79, 2]];
    melody(O, 132, hook.concat(hook), 'brass', 0.08, O + 4400);
    var ob = 60000 / 132;
    for (var b4 = 0; O + b4 * ob / 2 < O + 8600; b4++) { var bm4 = O + b4 * ob / 2; tone('triangle', [36, 36, 41, 43][Math.floor(b4 / 8) % 4], bm4, 0.16, 0.18);
      if (b4 % 2 === 0) kick(bm4, 0.5); if (b4 % 4 === 2) snare(bm4, 0.3); hat(bm4 + ob / 4, 0.05); }
    var G2 = O + 4400;                                                                                    /* light gun: a shot at each target */
    for (var sh = 0; sh < 6; sh++) { var sm2 = G2 + sh * 650 + 390; nz(sm2, 0.18, 0.4, 'highpass', 1800); tone('square', 900, sm2 + 100, 0.12, 0.05, 300); bell(84 + (sh % 3) * 3, sm2 + 160, 0.25, 0.04); }
    var hook2 = [[76, 1], [79, .5], [76, .5], [74, 1], [72, 1], [74, .5], [76, .5], [79, 1], [84, 2]];
    melody(G2, 132, hook2, 'brass', 0.06, G2 + 4200);
    var C2 = O + 8600;
    [[72, .5], [76, .5], [79, .5], [84, 1.5], [83, .5], [84, 2]].reduce(function (ms, n) { bell(n[0], ms, n[1] * 0.5 * 1.4, 0.08); return ms + n[1] * 500; }, C2 + 200);
    [[48, 0], [53, 1500], [48, 3000]].forEach(function (n) { tone('triangle', n[0], C2 + 200 + n[1], 1.4, 0.12, null, 0.05); });
    /* ---- NEXTGX4000 out now, 100.1 to 114.1 s ---- */
    var X = 100100;
    kick(X + 1100, 0.9); nz(X + 1100, 0.12, 0.3, 'lowpass', 1200);   /* power switch */
    tone('sine', 300, X + 1400, 1.6, 0.04, 1200);                                                             /* the raster bars sweep up */
    [57, 64, 69, 73, 76].forEach(function (m3, i) { bell(m3 + 12, X + 1500 + i * 90, 0.8, 0.05); });
    tone('sawtooth', 45, X + 1900, 1.2, 0.05, null, 0.3);
    var Y = X + 3200;
    crash(Y); kick(Y, 1);
    var gxh = [[69, .5], [72, .5], [76, 1], [74, .5], [72, .5], [69, 1], [67, .5], [69, .5], [72, 1], [76, 2]];
    melody(Y, 128, gxh.concat(gxh), 'brass', 0.08, Y + 4400);
    var yb = 60000 / 128;
    for (var b5 = 0; Y + b5 * yb / 2 < Y + 8400; b5++) { var bm5 = Y + b5 * yb / 2; tone('triangle', [45, 45, 41, 43][Math.floor(b5 / 8) % 4], bm5, 0.16, 0.18);
      if (b5 % 2 === 0) kick(bm5, 0.5); if (b5 % 4 === 2) snare(bm5, 0.3); hat(bm5 + yb / 4, 0.05); }
    var dem = [[76, 1], [74, .5], [72, .5], [69, 1], [72, 1], [74, .5], [76, .5], [79, 1], [81, 2]];
    melody(Y + 4400, 128, dem, 'brass', 0.065, Y + 8400);
    for (var dz = 0; dz < 6; dz++) tone('sine', 880 + dz * 110, Y + 4500 + dz * 600, 0.15, 0.025, 1760);     /* DMA sound zips */
    var Z2 = Y + 8400;
    [[69, .5], [72, .5], [76, .5], [81, 1.5], [80, .5], [81, 2]].reduce(function (ms, n) { bell(n[0], ms, n[1] * 0.5 * 1.4, 0.08); return ms + n[1] * 500; }, Z2 + 200);
    [[45, 0], [50, 1500], [45, 3000]].forEach(function (n) { tone('triangle', n[0], Z2 + 200 + n[1], 1.4, 0.12, null, 0.05); });
    /* ---- NEXTVectrex out now, 114.1 to 128.1 s ---- */
    var VX = 114100;
    tone('sawtooth', 60, VX + 1300, 1.6, 0.04, null, 0.3);                                                   /* the tube warms up */
    tone('sine', 400, VX + 1300, 0.5, 0.06, 1600); [60, 67, 72, 79].forEach(function (m4, i) { bell(m4 + 12, VX + 1900 + i * 90, 0.7, 0.05); });
    var VO = VX + 3200; crash(VO); kick(VO, 1);
    var vh = [[69, .5], [76, .5], [81, 1], [79, .5], [76, .5], [74, 1], [72, .5], [74, .5], [76, 1], [69, 2]];
    melody(VO, 126, vh.concat(vh), 'brass', 0.08, VO + 4400);
    var vb2 = 60000 / 126;
    for (var b6 = 0; VO + b6 * vb2 / 2 < VO + 8400; b6++) { var bm6 = VO + b6 * vb2 / 2; tone('triangle', [45, 45, 41, 40][Math.floor(b6 / 8) % 4], bm6, 0.16, 0.18);
      if (b6 % 2 === 0) kick(bm6, 0.5); if (b6 % 4 === 2) snare(bm6, 0.3); hat(bm6 + vb2 / 4, 0.05); }
    var VM = VO + 4400;                                                                                        /* the minefield: a shot, then a mine goes */
    for (var sh2 = 0; sh2 < 5; sh2++) { var t5 = VM + 600 + sh2 * 650; tone('square', 1800, t5, 0.18, 0.05, 300); nz(t5 + 300, 0.4, 0.3, 'lowpass', 1500, 200); }
    drone(VM, VM + 4000, 55, 0.05, 200, 600);
    var VC = VO + 8400;
    [[69, .5], [72, .5], [76, .5], [81, 1.5], [79, .5], [81, 2]].reduce(function (ms, n) { bell(n[0], ms, n[1] * 0.5 * 1.4, 0.08); return ms + n[1] * 500; }, VC + 200);
    [[45, 0], [50, 1500], [45, 3000]].forEach(function (n) { tone('triangle', n[0], VC + 200 + n[1], 1.4, 0.12, null, 0.05); });
    /* ---- NEXTMSX out now, 128.1 to 142.1 s ---- */
    var MX = 128100;
    tone('square', 1000, MX + 1300, 0.08, 0.06); tone('square', 2000, MX + 1400, 0.1, 0.05);                   /* the start-up beep */
    [72, 76, 79, 84].forEach(function (m4, i) { tone('square', m4, MX + 1800 + i * 80, 0.12, 0.05); });
    for (var t6 = 0; t6 < 6; t6++) nz(MX + 2300 + t6 * 110, 0.03, 0.22, 'bandpass', 2600, null, 3);
    var MO = MX + 3200; crash(MO); kick(MO, 1);
    var mh = [[72, .5], [74, .5], [76, .5], [79, .5], [81, 1], [79, .5], [76, .5], [74, 1], [72, .5], [76, .5], [79, 2]];
    melody(MO, 132, mh.concat(mh), 'brass', 0.075, MO + 4400);
    var mb = 60000 / 132;
    for (var b7 = 0; MO + b7 * mb / 2 < MO + 8400; b7++) { var bm7 = MO + b7 * mb / 2; tone('triangle', [48, 48, 45, 43][Math.floor(b7 / 8) % 4], bm7, 0.16, 0.18);
      tone('square', [60, 64, 67][b7 % 3] + 12, bm7, 0.05, 0.025);                                             /* PSG arpeggio */
      if (b7 % 2 === 0) kick(bm7, 0.5); if (b7 % 4 === 2) snare(bm7, 0.3); hat(bm7 + mb / 4, 0.05); }
    var MT = MO + 4400; tone('sawtooth', 110, MT, 2.2, 0.06, 660); tone('square', 220, MT, 2.2, 0.03, 1320);    /* turbo winding up */
    bell(96, MT + 2200, 0.5, 0.06);
    var MC = MO + 8400;
    [[72, .5], [76, .5], [79, .5], [84, 1.5], [83, .5], [84, 2]].reduce(function (ms, n) { bell(n[0], ms, n[1] * 0.5 * 1.4, 0.08); return ms + n[1] * 500; }, MC + 200);
    [[48, 0], [53, 1500], [48, 3000]].forEach(function (n) { tone('triangle', n[0], MC + 200 + n[1], 1.4, 0.12, null, 0.05); });
    /* ---- NEXTC64 out now, 142.1 to 156.1 s: a SID tune ---- */
    var CX = 142100;
    for (var kp = 0; kp < 17; kp++) nz(CX + 700 + kp * 55, 0.02, 0.18, 'bandpass', 2200, null, 4);          /* typing LOAD */
    for (var dk = 0; dk < 10; dk++) { nz(CX + 1700 + dk * 100, 0.05, 0.25, 'lowpass', 700); }                 /* the 1541 seeking */
    for (var ld = 0; ld < 20; ld++) tone('square', [48, 55, 60, 64][ld % 4] + 24, CX + 1900 + ld * 50, 0.045, 0.03);   /* loader chirps */
    var CO = CX + 3200; nz(CO, 0.6, 0.22, 'highpass', 4000, 9000);
    /* three voices and drums, Hubbard style: a bouncing octave bass, 50 Hz chord arpeggios and a pulse lead with vibrato */
    var BT = 60000 / 138, Q = BT / 4;                                                              /* a beat and a sixteenth */
    var prog = [[45, [57, 60, 64]], [41, [57, 60, 65]], [43, [55, 59, 62]], [40, [55, 59, 64]], [45, [57, 60, 64]]];
    for (var st = 0; CO + st * Q < CO + 8400; st++) { var bar = prog[Math.floor(st / 16) % prog.length], sm = CO + st * Q, ph = st % 16;
      var bn = bar[0] + ([0, 12, 0, 0, 12, 0, 7, 12, 0, 12, 0, 0, 12, 0, 10, 12][ph]);
      sidPulse(bn, sm, Q / 1000 * 0.9, 0.16, { w: 0.25, pwr: 0.9, cut: [2600, 380, 0.1], q: 9, sus: 0.5 });   /* bass, filter plucked each note */
      if (ph % 4 === 0) sidArp(bar[1], sm, BT / 1000 * 0.95, 0.045);                                       /* chords */
      if (ph === 0 || ph === 6 || ph === 10) sidKick(sm, 0.32); if (ph === 4 || ph === 12) sidSnare(sm, 0.24); if (ph % 2 === 1) sidHat(sm, 0.05); }
    var lead = [[69, 1], [72, .5], [76, .5], [74, 1], [72, .5], [71, .5],
                [72, 1.5], [69, .5], [77, 1], [76, 1],
                [74, .5], [76, .5], [74, .5], [71, .5], [67, 1], [71, 1],
                [76, 3], [74, .5], [76, .5],
                [81, 2], [79, .5], [76, .5], [72, 1]];
    var lm = CO + BT * 0.0, prev = null;
    lead.forEach(function (n) { if (lm < CO + 8400 - 60) sidPulse(n[0], lm, Math.min(n[1] * BT, CO + 8400 - lm) / 1000 * 0.95, 0.075,
      { w: 0.18, pwr: 1.7, vib: n[1] >= 1, from: prev && Math.abs(prev - n[0]) <= 2 ? prev : null }); prev = n[0]; lm += n[1] * BT; });
    /* the echo: the lead again, quieter, an eighth later, as SID tunes fake a delay */
    lm = CO + BT / 2; lead.forEach(function (n) { if (lm < CO + 8400 - 60) sidPulse(n[0] + 12, lm, Math.min(n[1] * BT, CO + 8400 - lm) / 1000 * 0.6, 0.02, { w: 0.4, pwr: 2.3 }); lm += n[1] * BT; });
    var CC = CO + 8400;
    [[69, .5], [72, .5], [76, .5], [81, 1.5], [79, .5], [81, 2]].reduce(function (ms, n) { sidPulse(n[0], ms, n[1] * 0.5 * 0.95, 0.08, { w: 0.2, vib: n[1] > 1 }); return ms + n[1] * 500; }, CC + 200);
    [[45, [57, 60, 64], 0], [41, [57, 60, 65], 1000], [43, [55, 59, 62], 1500], [45, [57, 61, 64], 2500]].forEach(function (n) {
      sidPulse(n[0], CC + 200 + n[2], n[2] === 2500 ? 1.6 : 0.95, 0.15, { w: 0.25, cut: [2000, 300, 0.4], q: 8 }); sidArp(n[1], CC + 200 + n[2], n[2] === 2500 ? 1.6 : 0.95, 0.04); });
    sidKick(CC + 200, 0.32); sidKick(CC + 2700, 0.32); nz(CC + 2700, 1.2, 0.15, 'highpass', 5000);
    comingSoon(156100, 3500);
    /* PC Engine and Oric on the end of Also coming soon */
    var E = 156100 + 7000;
    nz(E, 0.25, 0.2, 'bandpass', 900, 300, 3); tone('square', 1200, E + 700, 0.04, 0.08);                 /* whoosh, then the HuCard clicks in */
    tone('sine', 200, E + 200, 3.6, 0.03, 300);                                                         /* CD spinning */
    [[64, 0], [67, 1], [71, 2], [76, 3]].forEach(function (n) { bell(n[0] + 12, E + 1200 + n[1] * 220, 0.5, 0.06); });
    [[48, 0], [53, 2000]].forEach(function (n) { tone('triangle', n[0], E + n[1], 1.9, 0.1, null, 0.05); });
  }

  function comingSoon(A, intro) { var I = (intro || 2000) - 2000;
    var jing = [[72, .5], [76, .5], [79, .5], [84, .5], [83, 1], [79, 1], [77, .5], [81, .5], [84, .5], [81, .5], [79, 2], [76, .5], [79, .5], [84, .5], [88, .5], [86, 1], [84, 1], [83, .5], [86, .5], [79, .5], [83, .5], [84, 2]];
    jing.reduce(function (ms, n) { bell(n[0], ms, n[1] * 0.5 * 1.4, 0.07); return ms + n[1] * 500; }, A + 300);
    [[48, 0], [53, 2000], [48, 4000], [55, 6000]].forEach(function (n) { tone('triangle', n[0], A + 300 + n[1], 1.9, 0.12, null, 0.05); });
    tone('sine', 220, A + 2000 + I, 4, 0.03, 330);                                /* CD spinning up */
    if (!intro) for (var kc = 0; kc < 12; kc++) nz(A + 6000 + I + kc * 120, 0.03, 0.25, 'bandpass', 2500, null, 3);   /* DOS keyboard (Bananas show only) */
  }
  /* ---- the Bananas launch show (CH 3), 40 s ---- */
  function bananas() {
    [[76, .5], [76, .5], [79, 1], [76, .5], [72, .5], [74, 1]].reduce(function (ms, n) { bell(n[0], ms, n[1] * 0.46 * 1.4, 0.08); return ms + n[1] * 460; }, 200);
    for (var k = 0; k < 5; k++) { tone('square', 60 + k * 2, 2500 + k * 1100, 0.18, 0.1); }          /* 5, 4, 3, 2, 1 */
    bed(2500, 8000, 0.08, 'lowpass', 200, 700, 1);                                                     /* engines warming up */
    nz(8000, 4.5, 0.5, 'lowpass', 2500, 120, 0.7); tone('sawtooth', 55, 8000, 4.5, 0.12, 30); kick(8000, 1);   /* lift off */
    var A = [[76,.5],[76,.5],[79,1],[76,.5],[72,.5],[74,1],[74,.5],[74,.5],[77,1],[74,.5],[71,.5],[72,1],[69,.5],[72,.5],[77,1],[76,.5],[74,.5],[72,1],[74,1],[76,.5],[74,.5],[71,1],[67,1]];
    var S = 13000, b = 60000 / 130; melody(S, 130, A, 'brass', 0.07, 23000);
    var bars = [[48, [60, 64, 67]], [43, [59, 62, 67]], [41, [60, 65, 69]], [43, [59, 62, 67]], [48, [60, 64, 67]]];
    bars.forEach(function (br, i) { var bm = S + i * 4 * b; if (bm >= 23000) return;
      for (var q = 0; q < 8; q++) { var sm = bm + q * b / 2; if (sm < 23000) { if (q % 2 === 0) tone('triangle', br[0], sm, 0.22, 0.18); hat(sm + b / 4, 0.05); } }
      for (var k2 = 0; k2 < 4; k2++) { var km = bm + k2 * b; if (km < 23000) { kick(km, 0.45); if (k2 % 2) snare(km, 0.25); } }
      br[1].forEach(function (m) { tone('sawtooth', m, bm, Math.min(4 * b, 23000 - bm) / 1000 * 0.95, 0.018, null, 0.05); }); });
    crash(23000); [60, 64, 67, 72].forEach(function (m) { tone('sawtooth', m, 23000, 1.2, 0.05); });  /* fireworks */
    for (var f = 0; f < 14; f++) { var fm = 23300 + f * 470 + (f * 137 % 200); nz(fm, 0.35, 0.3, 'lowpass', 1800, 300); nz(fm + 90, 0.5, 0.08, 'highpass', 4000); }
    comingSoon(30000);
  }
  /* ---- Bug Hunt (CH 5): effects played as they happen ---- */
  var gameBus = null, waka = 0;
  function now(fn) { init(); if (ctx.state === 'suspended') ctx.resume(); if (!gameBus) gameBus = bus(); var keepOut = out, keepP = P, keepT = T0; out = gameBus; P = 0; T0 = ctx.currentTime + 0.01; fn(); out = keepOut; P = keepP; T0 = keepT; }
  function sfx(name, player) {
    now(function () {
      var v = player ? 1 : 0.4;
      if (name === 'dot') { waka = 1 - waka; tone('triangle', waka ? 520 : 390, 0, 0.06, 0.08 * v); }
      else if (name === 'power') { tone('square', 200, 0, 0.35, 0.08 * v, 900); tone('triangle', 300, 0, 0.35, 0.08 * v, 1200); }
      else if (name === 'eat') { tone('square', 300, 0, 0.12, 0.09 * v, 1400); tone('square', 1400, 120, 0.15, 0.07 * v, 500); }
      else if (name === 'die') { for (var i = 0; i < 8; i++) tone('triangle', 700 - i * 70, i * 120, 0.12, 0.1 * v, 600 - i * 70); }
      else if (name === 'clear') { [72, 76, 79, 84, 88].forEach(function (m, i) { bell(m, i * 110, 0.3, 0.08 * v); }); }
      else if (name === 'go') { [67, 72, 76].forEach(function (m, i) { tone('triangle', m, i * 90, 0.12, 0.09 * v); }); }
    });
  }
  return {
    LENGTH: 167100,
    sfx: sfx,
    playBananas: function (fromMs) { init(); if (ctx.state === 'suspended') ctx.resume(); this.stop(); out = bus(); P = Math.max(0, fromMs || 0); T0 = ctx.currentTime + 0.05; bananas(); },
    resume: function () { init(); if (ctx.state === 'suspended') ctx.resume(); },
    play: function (fromMs) { init(); if (ctx.state === 'suspended') ctx.resume(); this.stop(); out = bus(); P = Math.max(0, fromMs || 0); T0 = ctx.currentTime + 0.05; schedule(); },
    stop: function () { live.forEach(function (n) { try { n.stop(); } catch (e) {} }); live = []; if (out) { try { out.disconnect(); } catch (e) {} out = null; } }
  };
})();
