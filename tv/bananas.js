/* BANANAS LAUNCH: the homepage TV's launch show for NEXTAmiga 0.12.80, the Bananas build.
   Same interface as the old game (start, step, stop), so the TV loop can play it. */
window.BananasShow = (function () {
  var W = 160, H = 100, cv, ctx, t = 0, stars = [], smoke = [], sparks = [], seed = 3;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var BAN = ['.......Y...W...Y', '........Y..W..Y.', '.........YWWWY..', '.........YWWWY..', '.........YYYYO..', '........YEYEYO..', '........YPYPYO..', '.......YRYYYO...', '......YYYMMMO...', '.....YYYYYYO....', '...YYYYYYYO.....', '.YYYYYYYOO......', 'KYYYYOOO........', '.OOOO...........', '................', '................'];
  var BP = { Y: '#f6c415', O: '#c9950c', K: '#5a3d0a', E: '#ffffff', P: '#000000', M: '#5a3d0a', R: '#ff8fa3', W: '#fff4d6' };
  var RAIN = ['#e5231b', '#f6c415', '#20a64a', '#13a9e0'];
  var F = {
    A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',
    G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',
    M:'101111111101101',N:'110101101101101',O:'111101101101111',P:'110101110100100',Q:'010101101110011',R:'110101110101101',
    S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',
    Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111',
    '4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001001001','8':'111101111101111','9':'111101111001111',
    '.':'000000000000010','!':'010010010000010','*':'000101010101000',':':'000010000010000','>':'100010001010100','\\':'100100010001001','_':'000000000000111','-':'000000111000000',' ':'000000000000000'
  };
  function txt(s, x, y, col, k) {
    k = k || 1; ctx.fillStyle = col;
    for (var i = 0; i < s.length; i++) { var g = F[s[i]] || F[' '];
      for (var j = 0; j < 15; j++) if (g[j] === '1') ctx.fillRect(Math.round(x + (i * 4 + j % 3) * k), Math.round(y + Math.floor(j / 3) * k), k, k); }
  }
  function ctxt(s, y, col, k) { k = k || 1; txt(s, (W - (s.length * 4 - 1) * k) / 2, y, col, k); }
  function banana(x, y, k) {
    for (var r = 0; r < BAN.length; r++) for (var c = 0; c < BAN[r].length; c++) { var col = BP[BAN[r][c]];
      if (col) { ctx.fillStyle = col; ctx.fillRect(Math.round(x + c * k), Math.round(y + r * k), k, k); } }
  }
  function flame(x, y, n) {
    for (var i = 0; i < n; i++) { var d = rnd() * 14, a = rnd() * 0.9 - 0.45;
      ctx.fillStyle = d < 4 ? '#ffffff' : d < 8 ? '#f6c415' : d < 11 ? '#ff8a1d' : '#e5231b';
      ctx.fillRect(Math.round(x - 1 + Math.sin(a) * d), Math.round(y + Math.cos(a) * d), 2, 2); }
  }
  function pad() {
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(40, 92, 80, 8); ctx.fillRect(46, 89, 68, 3);
    RAIN.forEach(function (c, i) { ctx.fillStyle = c; ctx.fillRect(92 + i * 4, 89, 3, 3); ctx.fillRect(90 + i * 4, 92, 3, 4); });
  }
  function makeStars() { stars = []; for (var i = 0; i < 70; i++) stars.push({ x: rnd() * W, y: rnd() * H, s: rnd() < 0.2 ? 2 : 1, c: rnd() < 0.3 ? '#f6c415' : '#d7d7ff' }); }
  function drawStars(speed, dt) {
    stars.forEach(function (s) { s.y += speed * dt * (s.s === 2 ? 1.6 : 1); if (s.y > H) { s.y -= H; s.x = rnd() * W; }
      ctx.fillStyle = s.c; ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, speed > 0.05 ? s.s + 2 : s.s); });
  }
  var MARQ = 'OUT NOW * NEXTAMIGA 0.12.80 * THE BANANAS BUILD * BANANAS: 64 MB OF PI MEMORY * ABOUT 6X A STOCK A1200 * BANANA SPLIT * BABY BANANAS * YANKEE 60HZ * FORCE PAL * RETROPORTLAB.GITHUB.IO * ';
  var LOOP = 40000;
  function disc(cx, cy, r, ang) {                     /* a pixel CD with a turning rainbow sheen */
    for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) { var d = Math.sqrt(x * x + y * y); if (d > r + 0.3) continue;
      var col = '#c9ccd6';
      if (d < 3) col = '#0b0b20'; else if (d < 6) col = '#8a8d99'; else if (d > r - 0.9) col = '#8a8d99';
      else { var a = (Math.atan2(y, x) - ang + 12.566) % 6.283; if (a < 0.5) col = RAIN[0]; else if (a < 1) col = RAIN[1]; else if (a < 1.5) col = RAIN[2]; else if (a < 2) col = RAIN[3]; else if (a > 3.14 && a < 3.5) col = '#ffffff'; }
      ctx.fillStyle = col; ctx.fillRect(cx + x, cy + y, 1, 1); }
  }
  function draw(dt) {
    var s = t % LOOP;
    ctx.fillStyle = '#0b0b20'; ctx.fillRect(0, 0, W, H);
    if (s < 2500) {                                   /* title */
      drawStars(0, dt); pad(); banana(64, 58, 2);
      ctxt('NEXTAMIGA 0.12.80', 8, '#ffffff', 2); ctxt('THE BANANAS BUILD', 24, '#f6c415', 1);
      ctxt('LAUNCH CONTROL', 32, '#13a9e0', 1);
    } else if (s < 8000) {                            /* countdown */
      drawStars(0, dt); pad();
      var n = 5 - Math.floor((s - 2500) / 1100); if (n < 1) n = 1;
      var shake = (rnd() - 0.5) * (6 - n) * 0.6;
      if (rnd() < 0.25 + (6 - n) * 0.05) smoke.push({ x: 64 + rnd() * 6, y: 88, r: 1, vx: (rnd() < 0.5 ? -1 : 1) * (0.01 + rnd() * 0.025), life: 1 });
      smoke.forEach(function (p) { p.x += p.vx * dt; p.y -= 0.0015 * dt; p.r = Math.min(3, p.r + 0.002 * dt); p.life -= 0.0009 * dt;
        ctx.fillStyle = p.life > 0.5 ? '#9a9aa6' : '#55556a'; ctx.fillRect(Math.round(p.x - p.r), Math.round(p.y - p.r), Math.round(p.r * 2), Math.round(p.r * 2)); });
      smoke = smoke.filter(function (p) { return p.life > 0; });
      banana(64 + shake, 58, 2);
      ctxt(String(n), 10, n <= 2 ? '#e5231b' : '#ffffff', 6);
      ctxt('T-MINUS', 44, '#13a9e0', 1);
    } else if (s < 13000) {                           /* lift off */
      var f = (s - 8000) / 5000, by = 58 - f * f * 140;
      drawStars(f * 0.12, dt);
      if (by > 30) pad();
      flame(66, by + 28, 40);
      banana(64, by, 2);
      ctxt('LIFT OFF!', 8, '#f6c415', 3);
    } else if (s < 23000) {                           /* in space */
      var g = (s - 13000) / 10000;
      drawStars(0.08, dt);
      var bx = -30 + g * 200, byy = 34 + Math.sin(g * 12) * 8;
      ctx.save(); flame(bx + 2, byy + 28, 25); ctx.restore();
      banana(bx, byy, 2);
      ctxt('OUT NOW', 6, Math.floor(s / 300) % 2 ? '#f6c415' : '#ffffff', 3);
      var off = (s - 13000) * 0.04, mw = MARQ.length * 4 * 2;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 84, W, 14);
      txt(MARQ + MARQ, W - (off % mw), 86, '#13a9e0', 2);
    } else if (s >= 30000) {                          /* coming soon */
      var c = s - 30000;
      drawStars(0.02, dt);
      if (c < 2000) {
        ctxt('COMING SOON', 30, Math.floor(s / 250) % 2 ? '#f6c415' : '#ffffff', 3);
        banana(72, 54 + Math.round(Math.sin(c / 150) * 2), 1);
        ctxt('TO A NEXT NEAR YOU', 74, '#13a9e0', 1);
      } else {
        ctxt('COMING SOON', 4, Math.floor(s / 400) % 2 ? '#f6c415' : '#ffffff', 2);
        RAIN.forEach(function (rc, i) { ctx.fillStyle = rc; ctx.fillRect(20, 17 + i, 120, 1); });
        if (c < 6000) {                                /* CD-I */
          var k = c - 2000, slide = Math.max(0, 1 - k / 500);
          disc(42 - Math.round(slide * 80), 56, 20, k / 180);
          txt('CD-I', 76 + Math.round(slide * 90), 40, '#ffffff', 5);
          txt('DISCS ON YOUR NEXT', 74 + Math.round(slide * 90), 74, '#13a9e0', 1);
        } else {                                       /* DOSGAMEVAULT */
          var k2 = c - 6000, word = 'DOSGAMEVAULT', n = Math.min(word.length, Math.floor(k2 / 120));
          ctx.fillStyle = '#c9ccd6'; ctx.fillRect(14, 28, 132, 52); ctx.fillStyle = '#000000'; ctx.fillRect(16, 30, 128, 48);
          txt('C:\\>' + word.slice(0, n) + (Math.floor(s / 300) % 2 ? '_' : ' '), 20, 36, '#c9ccd6', 1);
          if (n === word.length) {
            txt(word, 80 - 47, 50, Math.floor(s / 200) % 2 ? '#f6c415' : '#ffffff', 2);
            txt('PC GAMES ON YOUR NEXT', 80 - 41, 66, '#13a9e0', 1);
          }
          banana(132, 82, 1);
        }
      }
    } else {                                          /* fireworks finale */
      drawStars(0, dt);
      if (rnd() < 0.06 || sparks.length === 0) { var fx = 20 + rnd() * 120, fy = 15 + rnd() * 45, col = RAIN[Math.floor(rnd() * 4)];
        for (var i = 0; i < 40; i++) { var a = rnd() * 6.283, v = 0.02 + rnd() * 0.04; sparks.push({ x: fx, y: fy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: col }); } }
      sparks.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.00004 * dt; p.life -= 0.0006 * dt;
        ctx.fillStyle = p.life > 0.3 ? p.c : '#4b4b7a'; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); });
      sparks = sparks.filter(function (p) { return p.life > 0; });
      ctxt('OUT NOW!', 30, '#f6c415', 4);
      ctxt('THE BANANAS BUILD', 56, '#ffffff', 1);
      ctxt('NEXTAMIGA 0.12.80', 64, '#13a9e0', 1);
      banana(70, 72, 1);
    }
  }
  return {
    W: W, H: H,
    start: function (canvas) { cv = canvas; cv.width = W; cv.height = H; ctx = cv.getContext('2d'); t = 0; smoke = []; sparks = []; makeStars(); draw(0); },
    step: function (dt) { if (!ctx) return; dt = Math.min(dt, 100); t += dt; draw(dt); },
    stop: function () { ctx = null; },
    LENGTH: LOOP,
    seek: function (ms) { t = ms; smoke = []; sparks = []; if (ctx) draw(0); },
    /* nothing to play: these keep the old game's interface */
    playing: function () { return false; }, finished: function () { return false; },
    takeControl: function () {}, input: function () {}, touch: function () {}
  };
})();
