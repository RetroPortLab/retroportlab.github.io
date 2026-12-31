/* RPL TV: two more channels.
   NewShows.NewYear: a countdown to midnight, 2027, fireworks and Auld Lang Syne (traditional, 1788).
   NewShows.Caffeine: NEXTAmiga AGA Caffeine, now in testing with caffeine supporters.
   Each has the same interface as the other shows (start, step, seek, stop, LENGTH) and plays its own sound
   with play(fromMs) and stopAudio(). */
window.NewShows = (function () {
  var W = 160, H = 100;
  var RAIN = ['#e5231b', '#f6c415', '#20a64a', '#13a9e0'];
  var F = {
    A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',
    G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',
    M:'101111111101101',N:'110101101101101',O:'111101101101111',P:'110101110100100',Q:'010101101110011',R:'110101110101101',
    S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',
    Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111',
    '4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001001001','8':'111101111101111','9':'111101111001111',
    '.':'000000000000010','!':'010010010000010','*':'000101010101000',':':'000010000010000','-':'000000111000000','+':'000010111010000',
    '/':'001001010100100','=':'000111000111000',' ':'000000000000000'
  };
  var BAN = ['.......Y...W...Y', '........Y..W..Y.', '.........YWWWY..', '.........YWWWY..', '.........YYYYO..', '........YEYEYO..', '........YPYPYO..', '.......YRYYYO...', '......YYYMMMO...', '.....YYYYYYO....', '...YYYYYYYO.....', '.YYYYYYYOO......', 'KYYYYOOO........', '.OOOO...........'];
  var YEL = { Y: '#f6c415', O: '#c9950c', K: '#5a3d0a', E: '#ffffff', P: '#000000', M: '#5a3d0a', R: '#ff8fa3', W: '#fff4d6' };
  var BLU = { Y: '#13a9e0', O: '#0b6f96', K: '#063a52', E: '#ffffff', P: '#000000', M: '#063a52', R: '#ff8fa3', W: '#d8f3ff' };
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  function painter() {
    var o = {};
    o.txt = function (s, x, y, col, k) { k = k || 1; var c = o.ctx; c.fillStyle = col;
      for (var i = 0; i < s.length; i++) { var g = F[s[i]] || F[' '];
        for (var j = 0; j < 15; j++) if (g[j] === '1') c.fillRect(Math.round(x + (i * 4 + j % 3) * k), Math.round(y + Math.floor(j / 3) * k), k, k); } };
    o.ctxt = function (s, y, col, k) { k = k || 1; o.txt(s, (W - (s.length * 4 - 1) * k) / 2, y, col, k); };
    o.shadow = function (s, y, col, k) { k = k || 1; o.ctxt(s, y + k, '#000000', k); o.txt(s, (W - (s.length * 4 - 1) * k) / 2 - k, y, '#000000', k); o.ctxt(s, y, col, k); };
    o.banana = function (x, y, k, pal, hat) { var c = o.ctx;
      for (var r = 0; r < BAN.length; r++) for (var q = 0; q < BAN[r].length; q++) { var col = pal[BAN[r][q]];
        if (col) { c.fillStyle = col; c.fillRect(Math.round(x + q * k), Math.round(y + r * k), k, k); } }
      if (hat) { for (var h = 0; h < 5; h++) { c.fillStyle = h % 2 ? hat : '#ffffff'; c.fillRect(Math.round(x + (11 - h * 0.5) * k), Math.round(y + (-1 - h) * k), Math.max(1, (5 - h)) * k, k); }
        c.fillStyle = '#f6c415'; c.fillRect(Math.round(x + 12 * k), Math.round(y - 7 * k), k, k); } };
    o.stripe = function (y, h) { RAIN.forEach(function (col, i) { o.ctx.fillStyle = col; o.ctx.fillRect(i * 40, y, 40, h); }); };
    return o;
  }

  /* ---------------- sound: a small synth of its own ---------------- */
  var AC = null, out = null, live = [], timer = null;
  function actx() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); var cp = AC.createDynamicsCompressor(); cp.threshold.value = -18; cp.ratio.value = 4; out = AC.createGain(); out.gain.value = 1.6; out.connect(cp); cp.connect(AC.destination); }
    if (AC.state === 'suspended' && AC.resume) { try { var pr = AC.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} } return AC; }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function stopAudio() { if (timer) { clearTimeout(timer); timer = null; } live.forEach(function (n) { try { n.stop(); } catch (e) {} }); live = []; }
  function note(type, m, t, dur, vol, slide) { var c = AC; if (t < c.currentTime) return;
    var o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(hz(m), t); if (slide) o.frequency.exponentialRampToValueAtTime(hz(slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05); live.push(o); }
  var NB = null;
  function noise(t, dur, vol, f0, f1, type) { var c = AC; if (t < c.currentTime) return;
    if (!NB) { NB = c.createBuffer(1, c.sampleRate, c.sampleRate); var d = NB.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = NB; s.loop = true;
    f.type = type || 'bandpass'; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.05); live.push(s); }
  function bell(m, t, dur, vol) { note('sine', m, t, dur, vol); note('sine', m + 24, t, dur * 0.4, vol * 0.3); note('triangle', m + 12, t, dur * 0.6, vol * 0.25); }
  /* schedule(at) is given the context time of show-ms 0 and plays everything still ahead of fromMs */
  function playScore(score, fromMs, loopMs) { var c = actx(); if (!c) return; stopAudio();
    var t0 = c.currentTime + 0.05 - fromMs / 1000; score(t0);
    if (loopMs) timer = setTimeout(function () { playScore(score, 0, loopMs); }, Math.max(50, loopMs - fromMs)); }

  /* ---------------- Happy New Year ---------------- */
  var NY = (function () {
    var p = painter(), t = 0, sparks = [], stars = [], snow = [], LEN = 24000;
    function reset() { sparks = []; stars = []; snow = []; seed = 11; for (var i = 0; i < 60; i++) stars.push({ x: rnd() * W, y: rnd() * 70, c: rnd() < 0.3 ? '#f6c415' : '#d7d7ff', ph: rnd() * 6 }); }
    function burst(x, y, col, n) { for (var i = 0; i < n; i++) { var a = rnd() * 6.283, v = 0.015 + rnd() * 0.035; sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: col }); } }
    function sky(dt) { var c = p.ctx; c.fillStyle = '#07071a'; c.fillRect(0, 0, W, H);
      stars.forEach(function (s) { if (Math.sin(t / 300 + s.ph) > -0.6) { c.fillStyle = s.c; c.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); } });
      c.fillStyle = '#12122e'; for (var i = 0; i < 9; i++) { var bx = i * 18, bh = 10 + ((i * 37) % 13); c.fillRect(bx, H - bh, 16, bh); }   /* rooftops */
      c.fillStyle = '#f6c415'; for (var j = 0; j < 9; j++) if ((j * 7) % 3) c.fillRect(j * 18 + 5, H - 6, 2, 2); }
    function fire(dt) { var c = p.ctx;
      sparks.forEach(function (s) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 0.00003 * dt; s.life -= 0.00055 * dt;
        c.fillStyle = s.life > 0.35 ? s.c : '#55557a'; c.fillRect(Math.round(s.x), Math.round(s.y), s.life > 0.7 ? 2 : 1, s.life > 0.7 ? 2 : 1); });
      sparks = sparks.filter(function (s) { return s.life > 0 && s.y < H; }); }
    function draw(dt) { var c = p.ctx, s = t % LEN; sky(dt);
      if (s < 10000) {                                     /* the last ten seconds of 2026 */
        var left = 10 - Math.floor(s / 1000);
        p.shadow('NEW YEAR COUNTDOWN', 8, '#13a9e0', 1);
        p.shadow('23:59:' + (left < 10 ? '5' + (10 - left) : '50'), 18, '#ffffff', 1);
        var n = String(left), k = 6, fl = (s % 1000) < 120;
        p.shadow(n, 34, fl ? '#ffffff' : RAIN[left % 4], k);
        p.shadow('2026', 80, '#8a8aa8', 1);
        p.banana(14, 66, 1, YEL, '#e5231b'); p.banana(130, 66, 1, BLU, '#20a64a');
      } else {                                             /* midnight */
        var m = s - 10000;
        if (m < 60 || rnd() < 0.045) burst(20 + rnd() * 120, 10 + rnd() * 40, RAIN[Math.floor(rnd() * 4)], m < 60 ? 70 : 40);
        fire(dt);
        var pop = Math.min(1, m / 400), k2 = m < 400 ? Math.max(2, Math.round(7 * pop)) : 7;
        p.shadow('2027', m < 400 ? 40 - k2 * 2 : 14, (Math.floor(m / 150) % 2 && m < 1500) ? '#ffffff' : '#f6c415', k2);
        if (m > 900) p.shadow('HAPPY NEW YEAR', 54, '#ffffff', 2);
        if (m > 2500) { p.shadow('FROM RETRO PORT LAB', 70, '#13a9e0', 1);
          var hop = Math.abs(Math.sin(m / 260)) * 4;
          p.banana(8, 80 - hop, 1, YEL, '#e5231b'); p.banana(136, 80 - Math.abs(Math.sin(m / 260 + 1.2)) * 4, 1, BLU, '#20a64a'); }
        if (m > 4500) p.ctxt('WWW.RETROPORTLAB.COM', 87, '#f6c415', 1);
      }
      p.stripe(98, 2); }
    function score(t0) { var c = AC;
      for (var i = 0; i < 10; i++) { var tt = t0 + i; note('square', i < 9 ? 81 : 84, tt, 0.12, 0.09); noise(tt, 0.04, 0.12, 6000, null, 'highpass');
        note('sine', 36, tt, 0.25, 0.25, 30); if (i >= 6) noise(tt + 0.5, 0.08, 0.1, 1800, null, 'bandpass'); }
      note('sawtooth', 48, t0 + 0.2, 9.8, 0.03, 60); note('sawtooth', 55, t0 + 0.2, 9.8, 0.02, 67);   /* a rising swell to midnight */
      noise(t0 + 6, 4, 0.06, 400, 6000, 'bandpass');
      var mid = t0 + 10;
      noise(mid, 1.2, 0.5, 900, 60, 'lowpass'); note('sine', 45, mid, 0.8, 0.35, 30);            /* the big bang at midnight */
      [72, 76, 79, 84].forEach(function (m, i) { bell(m, mid + 0.05 + i * 0.07, 1.2, 0.07); });
      for (var f = 0; f < 18; f++) { var ft = mid + 1 + f * 0.75 + Math.random() * 0.3;            /* fireworks: a whistle, a pop, a crackle */
        note('sine', 84 + Math.random() * 6, ft, 0.35, 0.025, 96); noise(ft + 0.35, 0.25, 0.25, 1200, 200, 'lowpass');
        for (var cr = 0; cr < 6; cr++) noise(ft + 0.45 + cr * 0.05 + Math.random() * 0.05, 0.03, 0.08, 5000, null, 'highpass'); }
      /* Auld Lang Syne (traditional): melody on a bell-ish lead, with bass and chords */
      var mel = [[67,1],[72,1.5],[72,.5],[72,1],[76,1],[74,1.5],[72,.5],[74,1],[76,.5],[74,.5],[72,1.5],[72,.5],[76,1],[79,1],[81,3],
                 [81,1],[79,1.5],[76,.5],[76,1],[72,1],[74,1.5],[72,.5],[74,1],[76,.5],[74,.5],[72,1.5],[69,.5],[69,1],[67,1],[72,3]];
      var bt = 0.5, mt = mid + 2.5;
      var bars = [[48,[60,64,67]],[48,[60,64,67]],[55,[59,62,67]],[55,[59,62,67]],[48,[60,64,67]],[53,[57,60,65]],[57,[57,60,64]],[53,[57,60,65]],
                  [53,[57,60,65]],[48,[60,64,67]],[57,[57,60,64]],[53,[57,60,65]],[48,[60,64,67]],[55,[59,62,67]],[48,[60,64,67]],[48,[60,64,67]]];
      mel.forEach(function (n) { bell(n[0], mt, n[1] * bt * 1.6, 0.09); note('square', n[0], mt, n[1] * bt * 0.9, 0.018); mt += n[1] * bt; });
      bars.forEach(function (b, i) { var bt0 = mid + 2.5 + bt + i * 2 * bt; if (bt0 > t0 + LEN / 1000) return;
        note('triangle', b[0] - 12, bt0, bt * 1.9, 0.12); b[1].forEach(function (m) { note('triangle', m, bt0, bt * 1.8, 0.025); }); }); }
    return { W: W, H: H, LENGTH: LEN,
      start: function (cv) { cv.width = W; cv.height = H; p.ctx = cv.getContext('2d'); t = 0; reset(); draw(0); },
      step: function (dt) { if (!p.ctx) return; dt = Math.min(dt, 100); t += dt; draw(dt); },
      seek: function (ms) { t = ms; sparks = []; if (p.ctx) draw(0); },
      stop: function () { p.ctx = null; },
      play: function (from) { playScore(score, from || 0, LEN); }, stopAudio: stopAudio,
      playing: function () { return false; }, finished: function () { return false; }, takeControl: function () {}, input: function () {} };
  })();

  /* ---------------- Caffeine in testing ---------------- */
  var CF = (function () {
    var p = painter(), t = 0, LEN = 21000;
    var FEAT = [['PI ZERO = 68040 + FPU', '#ffffff'], ['RTG GRAPHICS CARD', '#f6c415'], ['INTERNET VIA NEXT WIFI', '#20a64a'], ['CAFFEINEOS RUNS', '#13a9e0']];
    function cup(x, y, s) { var c = p.ctx;
      c.fillStyle = '#ffffff'; c.fillRect(x, y, 14, 12); c.fillRect(x + 14, y + 2, 3, 2); c.fillRect(x + 16, y + 2, 2, 7); c.fillRect(x + 14, y + 7, 3, 2);
      c.fillStyle = '#6b3d1f'; c.fillRect(x + 1, y + 1, 12, 3); c.fillStyle = '#d9d9d9'; c.fillRect(x - 3, y + 12, 20, 2);
      c.fillStyle = '#c9ccd6'; for (var i = 0; i < 3; i++) { var w = Math.round(Math.sin(s / 220 + i * 2) * 1.5); c.fillRect(x + 3 + i * 4 + w, y - 4 - ((s / 60 + i * 5) % 6), 1, 3); } }
    function pi(x, y) { var c = p.ctx;
      c.fillStyle = '#0f7a3c'; c.fillRect(x, y, 46, 20); c.fillStyle = '#c9a227'; for (var i = 0; i < 20; i++) c.fillRect(x + 3 + i * 2, y + 2, 1, 2);
      c.fillStyle = '#222'; c.fillRect(x + 16, y + 7, 10, 9); c.fillStyle = '#c9ccd6'; c.fillRect(x + 2, y + 11, 5, 5); c.fillRect(x + 36, y + 13, 7, 5); }
    function desk(s) { var c = p.ctx;                                    /* a CaffeineOS-style desktop on the graphics card */
      c.fillStyle = '#2b3a55'; c.fillRect(14, 10, 132, 64);
      c.fillStyle = '#3d5c8a'; for (var y = 10; y < 74; y += 4) c.fillRect(14, y, 132, 1);
      c.fillStyle = '#d7d7d7'; c.fillRect(14, 10, 132, 6); p.txt('CAFFEINEOS', 17, 11, '#222233', 1);
      [[20, 22, '#f6c415'], [20, 36, '#13a9e0'], [20, 50, '#e5231b']].forEach(function (i) { c.fillStyle = i[2]; c.fillRect(i[0], i[1], 8, 7); c.fillStyle = '#ffffff'; c.fillRect(i[0] + 1, i[1] + 8, 6, 1); });
      var wx = 46, wy = 22; c.fillStyle = '#e8e8e8'; c.fillRect(wx, wy, 86, 40); c.fillStyle = '#13a9e0'; c.fillRect(wx, wy, 86, 6);
      p.txt('XSYSINFO', wx + 3, wy + 1, '#ffffff', 1);
      p.txt('CPU  68040', wx + 4, wy + 10, '#222233', 1); p.txt('FPU  68040', wx + 4, wy + 17, '#222233', 1);
      p.txt('MIPS 67', wx + 4, wy + 24, '#222233', 1); p.txt('RTG  640X480', wx + 4, wy + 31, '#222233', 1);
      c.fillStyle = '#1b1b28'; c.fillRect(40, 66, 80, 7);
      for (var k = 0; k < 6; k++) { c.fillStyle = RAIN[k % 4]; c.fillRect(44 + k * 12 + (Math.floor(s / 400) % 6 === k ? 0 : 0), 67 - (Math.floor(s / 400) % 6 === k ? 2 : 0), 8, 5); }
      if (Math.floor(s / 450) % 2) { c.fillStyle = '#ffffff'; c.fillRect(110 + Math.round(Math.sin(s / 700) * 10), 50 + Math.round(Math.cos(s / 900) * 6), 2, 3); } }
    function draw(dt) { var c = p.ctx, s = t % LEN; c.fillStyle = '#0b0b20'; c.fillRect(0, 0, W, H);
      if (s < 5000) {                                     /* the blue banana and the Pi */
        p.shadow('NEW IN TESTING', 6, '#f6c415', 2);
        var bob = Math.round(Math.sin(s / 300) * 2);
        p.banana(20, 34 + bob, 2, BLU);
        if (s > 1200) { pi(82, 40); p.txt('PI ZERO', 90, 64, '#20a64a', 1); }
        if (s > 2400) { p.txt('= AMIGA', 86, 72, '#ffffff', 1); p.txt('68040', 92, 80, '#13a9e0', 1); }
      } else if (s < 13000) {                             /* the desktop, and what it can do */
        var k = s - 5000; desk(k);
        var f = FEAT[Math.min(3, Math.floor(k / 2000))]; p.shadow(f[0], 82, f[1], 1);
      } else {                                            /* the call to testers */
        var m = s - 13000;
        p.shadow('NEXTAMIGA AGA', 6, '#ffffff', 2); p.shadow('CAFFEINE', 20, '#13a9e0', 3);
        p.shadow('IN TESTING NOW', 44, Math.floor(m / 400) % 2 ? '#f6c415' : '#ffffff', 2);
        cup(5, 66, m); cup(138, 66, m + 500);
        if (m > 1200) p.ctxt('CAFFEINE SUPPORTERS FIRST', 62, '#f6c415', 1);
        if (m > 2200) p.ctxt('BUYMEACOFFEE.COM/', 70, '#ffffff', 1);
        if (m > 2200) p.ctxt('RETROPORTLAB', 77, '#ffffff', 1);
        if (m > 3200) p.ctxt('WWW.RETROPORTLAB.COM', 86, '#13a9e0', 1);
      }
      p.stripe(98, 2); }
    function score(t0) {
      noise(t0 + 0.2, 1.4, 0.12, 500, 900, 'bandpass'); noise(t0 + 0.35, 1.1, 0.07, 1300, 700, 'bandpass');  /* coffee pours */
      [64, 68, 71, 76].forEach(function (m, i) { bell(m + 8, t0 + 1.6 + i * 0.12, 0.9, 0.06); });
      var bpm = 124, b = 60 / bpm, start = t0 + 2.4, end = t0 + LEN / 1000 - 0.3;
      var chords = [[40, [64, 68, 71]], [37, [61, 64, 68]], [45, [64, 69, 73]], [47, [66, 71, 75]]];
      var lead = [76, 0, 80, 83, 0, 80, 78, 76, 73, 0, 76, 80, 0, 78, 76, 0];
      for (var bar = 0; ; bar++) { var bt = start + bar * 4 * b; if (bt > end - 0.2) break; var ch = chords[bar % 4];
        for (var q = 0; q < 8; q++) { var st = bt + q * b / 2; if (st > end) break;
          note('triangle', ch[0] + (q % 2 ? 12 : 0), st, b * 0.45, 0.14);
          if (q % 2 === 0) note('sine', 36, st, 0.12, q % 4 === 0 ? 0.35 : 0.0001, 28);
          if (q % 4 === 2) noise(st, 0.12, 0.18, 1800, null, 'bandpass');
          noise(st + b / 4, 0.03, 0.05, 7000, null, 'highpass'); }
        if (bar % 2 === 1 || bar > 3) ch[1].forEach(function (m) { note('square', m, bt, b * 0.25, 0.012); note('square', m, bt + 1.5 * b, b * 0.25, 0.012); });
        if (bar >= 2) for (var l = 0; l < 16; l++) if (lead[l] && bt + l * b / 4 < end) note('square', lead[l] + (bar % 4 === 3 ? -2 : 0), bt + l * b / 4, b * 0.22, 0.028); }
      [76, 80, 83, 88].forEach(function (m, i) { bell(m, t0 + 13.05 + i * 0.1, 1.2, 0.07); }); }
    return { W: W, H: H, LENGTH: LEN,
      start: function (cv) { cv.width = W; cv.height = H; p.ctx = cv.getContext('2d'); t = 0; draw(0); },
      step: function (dt) { if (!p.ctx) return; dt = Math.min(dt, 100); t += dt; draw(dt); },
      seek: function (ms) { t = ms; if (p.ctx) draw(0); },
      stop: function () { p.ctx = null; },
      play: function (from) { playScore(score, from || 0, LEN); }, stopAudio: stopAudio,
      playing: function () { return false; }, finished: function () { return false; }, takeControl: function () {}, input: function () {} };
  })();

  return { NewYear: NY, Caffeine: CF, stopAudio: stopAudio };
})();
