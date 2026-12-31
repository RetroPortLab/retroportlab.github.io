/* Ludicrous launch show for the homepage TV: Retro Port Lab HQ in a storm, a Pi Zero struck by lightning, the Ludicrous
   banana, a drag race against Bananas, then the TV flicks to the RPL Race channel, then the CD-i and DOSGAMEVAULT also-coming-soon scene. All original pixel art. */
window.LudicrousShow = (function () {
  var W = 160, H = 100, cv = null, x = null, t = 0;
  var F = {
    A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',
    G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',
    M:'101111111101101',N:'110101101101101',O:'111101101101111',P:'110101110100100',Q:'010101101110011',R:'110101110101101',
    S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',
    Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111',
    '4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001001001','8':'111101111101111','9':'111101111001111',
    '.':'000000000000010','!':'010010010000010','*':'000101010101000',':':'000010000010000','-':'000000111000000','+':'000010111010000','"':'101101000000000','?':'111001011000010',
    ',':'000000000010100','>':'100010001010100','\\':'100100010001001','_':'000000000000111','%':'101001010100101','/':'001001010100100',"'":'010010000000000',' ':'000000000000000'
  };
  function raw(s, px, py, c, k) { x.fillStyle = c;
    for (var i = 0; i < s.length; i++) { var g = F[s[i]] || F[' '];
      for (var j = 0; j < 15; j++) if (g[j] === '1') x.fillRect(Math.round(px + (i * 4 + j % 3) * k), Math.round(py + Math.floor(j / 3) * k), k, k); } }
  function txt(s, px, py, c, k, sh) { k = k || 1; if (sh !== false) raw(s, px + 1, py + 1, sh || '#000000', k); raw(s, px, py, c, k); }
  function ct(s, py, c, k, sh) { k = k || 1; txt(s, (W - (s.length * 4 - 1) * k) / 2, py, c, k, sh); }
  function band(y, h) { x.fillStyle = 'rgba(0,0,0,0.6)'; x.fillRect(0, y, W, h); }
  var BAN = ['.......Y...W...Y','........Y..W..Y.','.........YWWWY..','.........YWWWY..','.........YYYYO..','........YSSSSO..','........YSYSYO..','.......YRYYYO...','......YYYMMMO...','.....YYYYYYO....','...YYYYYYYO.....','.YYYYYYYOO......','KYYYYOOO........','.OOOO...........'];
  var BP = { Y:'#f6c415', O:'#c9950c', K:'#5a3d0a', M:'#5a3d0a', R:'#ff8fa3', W:'#fff4d6', S:'#0b0b20', E:'#ffffff', P:'#000000' };
  var LP = { Y:'#2fc0ff', O:'#0b6f9c', K:'#063a52', M:'#063a52', R:'#ff8fa3', W:'#d8f4ff', S:'#0b0b20', E:'#ffffff', P:'#000000' };
  function banK(px, py, k, lud) { var pal = lud ? LP : BP;
    for (var r = 0; r < BAN.length; r++) for (var c = 0; c < 16; c++) { var ch = BAN[r][c];
      if (!lud && r === 5 && c >= 9 && c <= 12) ch = (c === 9 || c === 11) ? 'E' : 'Y';
      if (!lud && r === 6 && c >= 9 && c <= 12) ch = (c === 9 || c === 11) ? 'P' : 'Y';
      var col = pal[ch]; if (col) { x.fillStyle = col; x.fillRect(Math.floor(px + c * k), Math.floor(py + r * k), Math.ceil(k), Math.ceil(k)); } }
    if (lud) { x.fillStyle = '#ffffff'; x.fillRect(Math.floor(px + 10 * k), Math.floor(py + 5 * k), Math.ceil(k), Math.ceil(k)); } }
  function ban(px, py, lud) { banK(Math.round(px), Math.round(py), 1, lud); }
  var RAIN = ['#e5231b', '#f6c415', '#20a64a', '#13a9e0'];
  function flame(px, py, n, len, dir) {
    for (var i = 0; i < n; i++) { var d = Math.random() * len, a = Math.random() * 0.8 - 0.4;
      x.fillStyle = d < len * .3 ? '#fff' : d < len * .55 ? '#f6c415' : d < len * .8 ? '#ff8a1d' : '#e5231b';
      if (dir) x.fillRect(Math.round(px - dir[0] * d + Math.sin(a) * d * .3 * dir[1]), Math.round(py - dir[1] * d + Math.sin(a) * d * .3 * dir[0]), 1, 1);
      else x.fillRect(Math.round(px - Math.cos(a) * d), Math.round(py + Math.sin(a) * d * .5), 1, 1); } }
  function bolt(sx, sy, ex, ey) { var px = sx, py = sy; x.fillStyle = '#ffffff';
    while (py < ey) { var ny = Math.min(ey, py + 4), nx = px + (Math.random() - .5) * 8 + (ex - px) * 0.2, st = Math.max(Math.abs(nx - px), 4);
      for (var i = 0; i <= st; i++) x.fillRect(Math.round(px + (nx - px) * i / st), Math.round(py + (ny - py) * i / st), 2, 1);
      if (Math.random() < .25) { var bx = nx, by = ny; for (var k = 0; k < 5; k++) { bx += (Math.random() < .5 ? -2 : 2); by += 2; x.fillRect(Math.round(bx), Math.round(by), 1, 1); } }
      px = nx; py = ny; } }
  function clouds(off, lit, cover) { for (var pass = 0; pass < 2; pass++) { x.fillStyle = pass ? (lit ? '#8a8aa8' : '#2a2a38') : (lit ? '#b0b0c8' : '#3a3a4a');
    for (var i = 0; i < 10; i++) { var cx = ((i * 24 + off + pass * 12) % 240) - 40, cy = pass ? 14 + (i % 2) * 3 : 4 + (i % 3) * 5;
      if (cx > cover * 200 - 40) continue; x.fillRect(cx, cy, 30, 8); if (!pass) x.fillRect(cx + 6, cy - 4, 18, 6); } } }
  function stars() { x.fillStyle = '#d7d7ff'; for (var i = 0; i < 30; i++) x.fillRect((i * 53) % W, (i * 29) % 60, 1, 1); }
  var drops = [], splash = [], smoke = [], dust = [], puffs = [], warp = [];
  for (var i = 0; i < 110; i++) drops.push({ x: Math.random() * W * 1.5, y: Math.random() * H, v: 1.4 + Math.random() });
  for (var j = 0; j < 60; j++) warp.push({ a: Math.random() * 6.283, d: Math.random() * 90, c: RAIN[j % 4] });
  function rain(wind, amt, floor) { x.fillStyle = '#7a8cc8';
    drops.forEach(function (d, i) { d.y += d.v; d.x += wind * d.v; var hit = d.y > floor && d.x > 0 && d.x < W;
      if (hit || d.y > H) { if (hit && i / drops.length < amt) splash.push({ x: d.x, y: floor, l: 1 }); d.y = -3; d.x = Math.random() * W * 1.5 - 40; }
      if (i / drops.length < amt) { x.fillRect(Math.round(d.x), Math.round(d.y), 1, 2); x.fillRect(Math.round(d.x + wind), Math.round(d.y + 2), 1, 1); } });
    x.fillStyle = '#9fb0e0'; splash.forEach(function (p) { p.l -= 0.15; x.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), 1, 1); x.fillRect(Math.round(p.x + 1), Math.round(p.y - 1), 1, 1); });
    splash = splash.filter(function (p) { return p.l > 0; }); }
  function hill(lit, wind, tt) { x.fillStyle = lit ? '#3f9a55' : '#1d5a2e'; x.fillRect(0, 84, W, 16); x.fillRect(36, 80, 88, 4); x.fillRect(52, 77, 56, 3);
    x.fillStyle = lit ? '#5fc070' : '#2c7a40';
    for (var i = 0; i < W; i += 7) { var yy = (i > 36 && i < 124) ? (i > 52 && i < 108 ? 77 : 80) : 84, bend = Math.round(Math.sin(tt / 160 + i) * wind * 1.5 + wind * 1.5);
      x.fillRect(i, yy - 2, 1, 2); x.fillRect(i + bend, yy - 3, 1, 1); } }
  function pi(px, py, led, lit) { x.fillStyle = lit ? '#2fa055' : '#1f7a3a'; x.fillRect(px, py, 34, 14); x.fillStyle = '#c9a227';
    for (var i = 0; i < 20; i++) { x.fillRect(px + 3 + i * 1.5 | 0, py + 1, 1, 1); x.fillRect(px + 3 + i * 1.5 | 0, py + 3, 1, 1); }
    x.fillStyle = '#2a2a30'; x.fillRect(px + 10, py + 6, 8, 6); x.fillRect(px + 21, py + 7, 4, 4);
    x.fillStyle = '#c9ccd6'; x.fillRect(px + 1, py + 6, 5, 6); x.fillRect(px + 12, py + 12, 5, 2); x.fillRect(px + 22, py + 12, 3, 2); x.fillRect(px + 27, py + 12, 3, 2);
    x.fillStyle = led ? '#20ff60' : '#0f4020'; x.fillRect(px + 30, py + 7, 2, 2); }

  /* ---- scene 0: Retro Port Lab HQ ---- */
  function hq(s) {
    var lit = (s > 4300 && s < 4420) || (s > 4700 && s < 4780);
    x.fillStyle = lit ? '#3a3a58' : '#141420'; x.fillRect(0, 0, W, H); if (s < 1500) stars();
    clouds(s * 0.025, lit, Math.min(1, s / 3500));
    rain(0.4 + s / 6000, Math.min(1, Math.max(0, (s - 1500) / 3000)), 86);
    x.fillStyle = lit ? '#3f9a55' : '#1d5a2e'; x.fillRect(0, 86, W, 14);
    /* the lab */
    x.fillStyle = lit ? '#a04232' : '#6e2a20'; x.fillRect(34, 46, 92, 40);
    x.fillStyle = lit ? '#c05a48' : '#8a3a2c'; for (var r = 0; r < 10; r++) for (var c = -1; c < 12; c++) { var bx0 = 34 + c * 8 + (r % 2) * 4, bx1 = Math.min(bx0 + 6, 125), bxs = Math.max(bx0, 35); if (bx1 > bxs) x.fillRect(bxs, 47 + r * 4, bx1 - bxs, 1); }
    x.fillStyle = '#2a2a30'; x.fillRect(30, 42, 100, 4); x.fillRect(34, 38, 92, 4);
    /* dish on the roof */
    x.fillStyle = '#c9ccd6'; x.fillRect(104, 30, 8, 2); x.fillRect(102, 28, 2, 3); x.fillRect(112, 28, 2, 3); x.fillRect(107, 32, 2, 6); x.fillStyle = '#e5231b'; x.fillRect(107, 26, 2, 2);
    /* sign */
    x.fillStyle = '#0b0b20'; x.fillRect(48, 48, 64, 11); raw('RETRO PORT LAB', 53, 50, '#ffffff', 1);
    RAIN.forEach(function (rc, i) { x.fillStyle = rc; x.fillRect(48 + i * 16, 57, 16, 2); });
    /* windows: one with someone at a desk, lit by a monitor */
    var glow = Math.floor(s / 180) % 3;
    x.fillStyle = '#f6d36b'; x.fillRect(40, 62, 22, 16); x.fillRect(98, 62, 22, 16);
    x.fillStyle = '#2a2a30'; x.fillRect(50, 62, 1, 16); x.fillRect(40, 70, 22, 1); x.fillRect(108, 62, 1, 16); x.fillRect(98, 70, 22, 1);
    x.fillStyle = '#1a1a24'; x.fillRect(100, 70, 5, 8); x.fillRect(101, 67, 3, 3);
    x.fillStyle = '#3a3a48'; x.fillRect(110, 71, 8, 6); x.fillStyle = ['#13a9e0', '#20a64a', '#f6c415'][glow]; x.fillRect(111, 72, 6, 4);
    x.fillStyle = '#4a3020'; x.fillRect(99, 77, 20, 1);
    /* door */
    x.fillStyle = '#2a1a10'; x.fillRect(73, 66, 14, 20); x.fillStyle = '#f6c415'; x.fillRect(84, 76, 1, 1);
    /* snow on the roof and Christmas lights along the eaves */
    x.fillStyle = '#ffffff'; x.fillRect(34, 36, 92, 2); x.fillRect(30, 41, 100, 1); x.fillRect(31, 40, 4, 1); x.fillRect(60, 40, 6, 1); x.fillRect(96, 40, 5, 1);
    x.fillStyle = '#2a2a30'; x.fillRect(30, 44, 100, 1);
    var XL = ['#e5231b', '#20a64a', '#f6c415', '#13a9e0'];
    for (var li = 0; li < 17; li++) { x.fillStyle = (li + Math.floor(s / 400)) % 2 ? XL[li % 4] : '#3a3a48'; x.fillRect(32 + li * 6, 45 + (li % 2), 2, 2); }
    /* Christmas tree */
    x.fillStyle = '#4a3020'; x.fillRect(15, 80, 4, 6);
    x.fillStyle = lit ? '#2f8a45' : '#1a5a2c';
    for (var tr = 0; tr < 3; tr++) for (var ty = 0; ty < 10; ty++) { var tw = 2 + ty + tr * 2; x.fillRect(17 - tw, 52 + tr * 9 + ty, tw * 2, 1); }
    x.fillStyle = '#ffffff'; for (tr = 0; tr < 3; tr++) { var tw2 = 11 + tr * 2; x.fillRect(17 - tw2, 61 + tr * 9, 3, 1); x.fillRect(17 + tw2 - 3, 61 + tr * 9, 3, 1); } x.fillRect(16, 52, 2, 1);
    x.fillStyle = Math.floor(s / 300) % 2 ? '#fff4a0' : '#f6c415'; x.fillRect(16, 49, 2, 2); x.fillRect(15, 50, 4, 1);
    [[12, 58, 0], [20, 60, 1], [9, 67, 2], [23, 69, 3], [14, 72, 1], [6, 77, 0], [19, 78, 2], [27, 76, 3]].forEach(function (b, i) {
      x.fillStyle = (i + Math.floor(s / 350)) % 3 ? XL[b[2]] : '#ffffff'; x.fillRect(b[0], b[1], 2, 2); });
    /* a black cat strolling along the grass in front of the house */
    var cxp = Math.round(-14 + (s / 6000) * 190), step = Math.floor(s / 160) % 2, cy0 = 91;
    x.fillStyle = '#000000'; x.fillRect(cxp, cy0, 9, 4); x.fillRect(cxp + 8, cy0 - 3, 4, 4); x.fillRect(cxp + 8, cy0 - 4, 1, 1); x.fillRect(cxp + 11, cy0 - 4, 1, 1);
    x.fillRect(cxp - 2, cy0 - 3 + step, 2, 1); x.fillRect(cxp - 3, cy0 - 4 + step, 1, 2);
    x.fillRect(cxp + (step ? 1 : 0), cy0 + 4, 1, 2); x.fillRect(cxp + (step ? 3 : 4), cy0 + 4, 1, 2); x.fillRect(cxp + (step ? 6 : 5), cy0 + 4, 1, 2); x.fillRect(cxp + (step ? 8 : 7), cy0 + 4, 1, 2);
    x.fillStyle = '#9ad94a'; x.fillRect(cxp + 9, cy0 - 2, 1, 1); x.fillRect(cxp + 11, cy0 - 2, 1, 1);
    if (s > 4300 && s < 4500) bolt(70, 0, 108, 27);
    if (lit) { x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(0, 0, W, H); }
    band(2, 26); ct('MEANWHILE, AT', 5, '#ffffff', 1); ct('RETRO PORT LAB HQ', 13, '#f6c415', 2);
    if (s > 5400) { x.fillStyle = 'rgba(0,0,0,' + Math.min(1, (s - 5400) / 600) + ')'; x.fillRect(0, 0, W, H); }
  }

  /* ---- scene 1: the storm on the hill ---- */
  var T = { windUp: 5500, signGo: 6500, guru: 8300, strike: 12300, peek: 13200, rise: 14400, zoom: 15200, reveal: 18400 };
  function makePuffs() { puffs = [];
    for (var i = 0; i < 46; i++) puffs.push({ x: Math.random() * W, y: Math.random() * H, r: 10 + Math.random() * 12, g: Math.random() < .5 ? '#c9c9d4' : '#9a9aa6' });
    puffs.forEach(function (p) { var dx = p.x - 80, dy = p.y - 50, dl = Math.hypot(dx, dy) || 1; p.vx = dx / dl * (0.25 + Math.random() * 0.35); p.vy = dy / dl * (0.2 + Math.random() * 0.3); }); }
  function storm(s) {
    var shake = 0, lit = [3800, 6100, T.strike].some(function (k) { return s > k && s < k + 130; });
    if (s > T.strike && s < T.strike + 1400) shake = (Math.random() - .5) * 2;
    var zooming = s > T.zoom && s < T.reveal, reveal = s >= T.reveal;
    x.fillStyle = lit ? '#3a3a58' : (reveal || zooming) ? '#0b0b20' : '#141420'; x.fillRect(0, 0, W, H);
    if (reveal) stars();
    if (zooming) { var kz = (s - T.zoom) / (T.reveal - T.zoom);
      warp.forEach(function (w) { w.d += 1.5 + kz * 5; if (w.d > 110) w.d = Math.random() * 10; var len = 3 + kz * 14; x.fillStyle = w.c;
        for (var j = 0; j < len; j++) x.fillRect(Math.round(80 + Math.cos(w.a) * (w.d + j) * 1.6), Math.round(50 + Math.sin(w.a) * (w.d + j)), 1, 1); }); }
    else if (!reveal) {
      x.save(); x.translate(Math.round(shake), 0);
      clouds(s * 0.025, lit, 1);
      var wind = s < T.windUp ? 0.9 : 1.4; rain(wind, 1, 82); hill(lit, wind, s);
      var px = 63, py = 63;
      if (s < T.signGo) { var sway = s > T.windUp ? Math.round(Math.sin(s / 60) * 1.5) : 0; x.fillStyle = '#8a6a3a'; x.fillRect(34, 60, 2, 20);
        x.save(); x.translate(sway, 0); x.fillStyle = '#d8c8a0'; x.fillRect(1, 34, 72, 28); x.fillStyle = '#a8987a'; x.fillRect(1, 61, 72, 1);
        txt('PISTORM', 6, 37, '#3a2a10', 2, false); txt('ON THAT?', 6, 49, '#3a2a10', 2, false); x.restore(); }
      else if (s < T.signGo + 1500) { var ks = (s - T.signGo) / 1500; x.save(); x.translate(37 + ks * 150, 48 - ks * 50); x.rotate(ks * 6);
        x.fillStyle = '#d8c8a0'; x.fillRect(-36, -14, 72, 28); x.restore(); x.fillStyle = '#8a6a3a'; x.fillRect(34, 72, 2, 8); }
      else { x.fillStyle = '#8a6a3a'; x.fillRect(34, 72, 2, 8); }
      pi(px + (s > T.strike && s < T.strike + 1600 ? (Math.random() - .5) * 2 : 0), py, s > T.strike, lit);
      if (s > T.strike) { if (Math.random() < .6) smoke.push({ x: px + 14 + Math.random() * 8, y: py, l: 1 });
        smoke.forEach(function (p) { p.y -= 0.3; p.x += 0.15; p.l -= 0.012; x.fillStyle = p.l > .5 ? '#9a9aa6' : '#55556a'; x.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); });
        smoke = smoke.filter(function (p) { return p.l > 0; }); }
      if (s > T.guru && s < T.strike) { var on = Math.floor(s / 600) % 2; x.fillStyle = '#000'; x.fillRect(6, 10, 148, 44);
        x.fillStyle = on ? '#e5231b' : '#000'; x.fillRect(6, 10, 148, 3); x.fillRect(6, 51, 148, 3); x.fillRect(6, 10, 3, 44); x.fillRect(151, 10, 3, 44);
        ct('GURU MEDITATION', 16, '#e5231b', 1, false); ct('PISTORM NOT', 25, '#e5231b', 2, false); ct('POSSIBLE ON A PI ZERO', 40, '#e5231b', 1, false); }
      if (s > T.strike && s < T.strike + 300) bolt(80, 0, px + 17, py);
      if (s > T.strike && s < T.strike + 800) { var kb = (s - T.strike) / 800;
        [[6, -1, 0.6], [80, 1, 0.9]].forEach(function (h) { x.fillStyle = '#000'; x.fillRect(h[0] + h[1] * kb * 60, 10 + kb * h[2] * 50, 74, 44);
          x.fillStyle = '#e5231b'; x.fillRect(h[0] + h[1] * kb * 60, 10 + kb * h[2] * 50, 74, 3); }); }
      if (s > T.peek && s < T.rise) ban(px + 9, py - 14 + Math.round(Math.sin(s / 25)), true);
      if (s > T.rise && s < T.zoom) { var kr = (s - T.rise) / (T.zoom - T.rise), bx = px + 9 + (72 - px - 9) * kr, by = py - 14 - (py - 14 - 38) * kr * kr;
        flame(bx + 8, by + 15, 30, 10 + kr * 8, [0, -1]); ban(bx, by, true); }
      x.restore();
    }
    if (zooming) { var k = (s - T.zoom) / (T.reveal - T.zoom), sc = 1 + Math.pow(k, 2.2) * 16, bw = 16 * sc, bh = 14 * sc, wob = Math.sin(s / 40) * sc * 0.4;
      for (var i = 0; i < Math.min(80, 20 + sc * 4); i++) { var a = Math.random() * 6.283, d = bw * 0.35 + Math.random() * sc * 3;
        x.fillStyle = Math.random() < .4 ? '#ffffff' : Math.random() < .6 ? '#2fc0ff' : '#d8f4ff';
        x.fillRect(Math.round(80 + Math.cos(a) * d * 1.2), Math.round(50 + Math.sin(a) * d), Math.ceil(sc / 2), Math.ceil(sc / 2)); }
      banK(80 - bw / 2 + wob, 50 - bh / 2, sc, true); }
    if (reveal) { var r = s - T.reveal; if (!puffs.length) makePuffs();
      x.fillStyle = 'rgba(47,192,255,0.12)'; x.fillRect(0, 0, W, H);
      ct('INTRODUCING', 3, '#ffffff', 2);
      if (r > 700) { ct('LUDICROUS', 17, Math.floor(s / 500) % 2 ? '#2fc0ff' : '#ffffff', 3, '#063a52'); ct('CORE', 35, '#f6c415', 3, '#5a3d0a'); }
      var yb = 55 + Math.round(Math.sin(s / 220) * 2); flame(80, yb + 30, 14, 7, [0, -1]); banK(64, yb, 2, true);
      x.fillStyle = 'rgba(0,0,0,0.7)'; x.fillRect(0, 90, W, 10); txt('NEXTAMIGA -', 34, 93, '#ffffff', 1); txt('COMING SOON', 82, 93, Math.floor(s / 450) % 2 ? '#f6c415' : '#ffffff', 1);
      var kp = Math.min(1, r / 3200);
      puffs.forEach(function (p) { p.x += p.vx * (1 + kp * 3); p.y += p.vy * (1 + kp * 3); var rr = p.r * (1 + kp * 0.8), al = Math.max(0, 1 - kp * 1.1); if (al <= 0) return;
        x.globalAlpha = al; x.fillStyle = p.g;
        for (var yy = -rr; yy <= rr; yy += 2) for (var xx = -rr; xx <= rr; xx += 2) if (xx * xx + yy * yy < rr * rr) x.fillRect(Math.round(p.x + xx), Math.round(p.y + yy), 2, 2); });
      x.globalAlpha = 1;
      if (r < 250) { x.fillStyle = 'rgba(255,255,255,' + (1 - r / 250) + ')'; x.fillRect(0, 0, W, H); } }
    if (lit) { x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(0, 0, W, H); }
    if (s < 500) { x.fillStyle = 'rgba(0,0,0,' + (1 - s / 500) + ')'; x.fillRect(0, 0, W, H); }
  }

  /* ---- scene 2: the drag race ---- */
  function track() { x.fillStyle = '#2a2a30'; x.fillRect(0, 40, W, 48); x.fillStyle = '#55556a'; for (var i = 0; i < W; i += 8) x.fillRect(i, 65, 4, 1);
    for (var r = 0; r < 12; r++) { x.fillStyle = (r % 2) ? '#fff' : '#000'; x.fillRect(146, 40 + r * 4, 2, 4); x.fillStyle = (r % 2) ? '#000' : '#fff'; x.fillRect(148, 40 + r * 4, 2, 4); }
    RAIN.forEach(function (c, i) { x.fillStyle = c; x.fillRect(0, 88 + i, W, 1); }); }
  function staticNoise() { for (var y = 0; y < H; y += 2) for (var xx = 0; xx < W; xx += 2) { var v = Math.random() * 255 | 0; x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.fillRect(xx, y, 2, 2); }
    x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(0, (t / 4) % H, W, 6); }
  function osd(s) { raw(s, 15, 83, '#000000', 2); raw(s, 14, 82, '#20ff60', 2); }   /* every channel number: big, green, bottom left */
  var CHAN = 3600;
  function channels(c) {
    if (c < 350 || (c > 1150 && c < 1450) || (c > 2250 && c < 2550) || c > 3350) { staticNoise(); if (c > 3350) osd('CH 5'); return; }
    if (c < 1150) {                                   /* test card */
      var bars = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
      bars.forEach(function (b, i) { x.fillStyle = b; x.fillRect(Math.floor(i * W / 7), 0, Math.ceil(W / 7), 70); });
      x.fillStyle = '#101010'; x.fillRect(0, 70, W, 30); x.fillStyle = '#ffffff'; x.fillRect(20, 78, 30, 14); x.fillStyle = '#3a0060'; x.fillRect(60, 78, 30, 14);
      osd('CH 1'); return; }
    if (c < 2250) {                                   /* no signal */
      x.fillStyle = '#1d3fd1'; x.fillRect(0, 0, W, H); ct('NO SIGNAL', 44, '#ffffff', 2); osd('CH 11'); return; }
    /* a Spectrum loading screen */
    var on = Math.random() < .5, y = 0; while (y < H) { var h = 1 + Math.random() * 4; x.fillStyle = on ? '#1d3fd1' : '#f6c415'; x.fillRect(0, y, W, h + 1); y += h; on = !on; }
    x.fillStyle = '#d7d7d7'; x.fillRect(16, 12, 128, 76); raw('PROGRAM: TAPE', 24, 20, '#000000', 1); osd('CH 12');
  }
  function race(r) {
    if (r < CHAN) { channels(r); return; }
    r -= CHAN;
    x.fillStyle = '#0b0b20'; x.fillRect(0, 0, W, H);
    var oldX = 8, newX = 8, shake = 0, g = r - 5400;
    if (g > 0) { oldX = 8 + Math.min(g * 0.011, 140); newX = 8 + Math.min(g * g * 0.0004, 200); }
    if (g > 0 && g < 1200) shake = (Math.random() - .5) * 2;
    x.save(); x.translate(Math.round(shake), 0); track(); txt('BANANAS', 2, 35, '#f6c415', 1); txt('LUDICROUS', 2, 61, '#2fc0ff', 1);
    if (g > 0 && oldX < 140) flame(oldX, 55, 8, 5); ban(oldX, 42, false);
    if (g > 0 && newX < 180) { flame(newX, 81, 40, 28); for (var i = 0; i < 3; i++) dust.push({ x: newX - 4, y: 82 + Math.random() * 3, l: 1 }); }
    dust.forEach(function (d) { d.x -= 0.6; d.l -= 0.03; x.fillStyle = d.l > .5 ? '#9a9aa6' : '#55556a'; x.fillRect(Math.round(d.x), Math.round(d.y), 1, 1); });
    dust = dust.filter(function (d) { return d.l > 0; });
    if (newX < W + 20 && r < 8000) ban(newX, 68, true);
    if (r >= 8000) {                                   /* the winner comes back and jumps for joy */
      var back = Math.min(1, (r - 8000) / 600), hop = back < 1 ? 0 : Math.abs(Math.sin((r - 8600) / 170)) * 14;
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(Math.round(176 - back * 52) + 2, 82, 12 - Math.round(hop / 3), 2);
      ban(176 - back * 52, 68 - hop, true); }
    x.restore();
    if (r > 2800 && r < 13000) { x.fillStyle = '#e5231b'; x.fillRect(118, 2, 40, 9); raw('RPL RACE', 122, 4, '#ffffff', 1); if (Math.floor(r / 500) % 2) { x.fillStyle = '#ffffff'; x.fillRect(119, 5, 2, 2); } }
    if (r < 2800) { band(0, 36); ct('DRAG RACE', 4, '#ffffff', 3); ct('BANANAS VS LUDICROUS', 26, '#2fc0ff', 1); }
    if (r < 1200) osd('CH 5');
    else if (r < 5400) { var n = Math.floor((r - 2800) / 650); x.fillStyle = '#2a2a30'; x.fillRect(56, 4, 48, 16);
      for (var l = 0; l < 3; l++) { x.fillStyle = n >= 3 ? '#20a64a' : (n > l ? '#e5231b' : '#4a1010'); x.fillRect(60 + l * 12, 8, 8, 8); }
      ct(n >= 3 ? 'GO!' : 'READY', 24, n >= 3 ? '#20a64a' : '#f6c415', 2); }
    else if (r < 8000) ct('WHOOSH!', 8, Math.floor(r / 400) % 2 ? '#2fc0ff' : '#ffffff', 3);
    else if (r < 13000) { band(0, 40); ct('46X', 2, Math.floor(r / 500) % 2 ? '#2fc0ff' : '#ffffff', 4); ct('A STOCK A1200', 24, '#ffffff', 1); ct('BANANAS WAS ONLY 6X', 32, '#f6c415', 1); }
    else { band(2, 39); ct('COMING SOON', 5, Math.floor(r / 500) % 2 ? '#2fc0ff' : '#ffffff', 2); ct('NEXTAMIGA', 19, '#ffffff', 1); ct('LUDICROUS CORE', 27, '#2fc0ff', 2); } }


  /* ---- scene 2b: caffeine supporter ad on CH 7, using the mug from the Supporters page ---- */
  var mug = null;
  function buildMug() {
    var PW = 64, PH = 56, px = new Uint8Array(PW * PH);
    function set(a, b, v) { if (a >= 0 && a < PW && b >= 0 && b < PH) px[b * PW + a] = v; }
    for (var y = 16; y <= 40; y++) for (var xx = 17; xx <= 42; xx++) { var edge = xx <= 18 || xx >= 41 || y <= 17 || y >= 39, corner = (y >= 38 && (xx <= 19 || xx >= 40));
      if (edge && !(y >= 40 && (xx <= 18 || xx >= 41)) && !(corner && y === 40)) set(xx, y, 1); }
    for (xx = 17; xx <= 42; xx++) { set(xx, 16, 1); set(xx, 17, 1); }
    for (y = 19; y <= 36; y++) for (xx = 41; xx <= 52; xx++) { var dx = (xx - 43) / 9, dy = (y - 27.5) / 8.5, d = dx * dx + dy * dy; if (xx > 42 && d <= 1 && d >= 0.5) set(xx, y, 1); }
    for (y = 0; y < PH; y++) for (xx = 0; xx < PW; xx++) { var X = (xx - 29.5) / 8, Y = -(y - 28) / 7.5, f = Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y; if (f <= 0 && xx > 19 && xx < 40) set(xx, y, 2); }
    for (xx = 9; xx <= 54; xx++) { set(xx, 42, 4); if (xx > 11 && xx < 52) set(xx, 43, 4); if (xx > 15 && xx < 48) set(xx, 44, 4); }
    var word = 'RETRO PORT LAB', wx = Math.floor((PW - (word.length * 4 - 1)) / 2);
    for (var i = 0; i < word.length; i++) { var g = F[word[i]]; for (var k = 0; k < 15; k++) if (g[k] === '1') set(wx + k % 3, 48 + Math.floor(k / 3), 5); wx += 4; }
    var c = document.createElement('canvas'); c.width = PW; c.height = PH; var g2 = c.getContext('2d'), ink = { 1: '#1d3fd1', 2: '#c41a12', 4: '#0c0c0e', 5: '#c41a12' };
    g2.fillStyle = '#d7d7d7'; g2.fillRect(0, 0, PW, PH);
    for (y = 0; y < PH; y++) for (xx = 0; xx < PW; xx++) { var v = px[y * PW + xx]; if (v) { g2.fillStyle = ink[v]; g2.fillRect(xx, y, 1, 1); } }
    return c;
  }
  function coffee(c, s) {
    if (!mug) mug = buildMug();
    x.fillStyle = '#2a1a10'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#3a2516'; for (var i = 0; i < W; i += 10) x.fillRect(i, 0, 5, 92);
    /* the mug on its Spectrum screen, with steam rising */
    x.fillStyle = '#0c0c0e'; x.fillRect(5, 11, 74, 66); x.drawImage(mug, 10, 16);
    x.fillStyle = '#0c0c0e';
    [[23, 0], [29, 1.6], [35, 3.1]].forEach(function (st) { for (var y = 3; y <= 13; y++) { var sx = Math.round(st[0] + 1.6 * Math.sin(y * 0.75 + st[1] + s / 220)); x.fillRect(10 + sx, 16 + y, 1, 1); if (y % 2) x.fillRect(11 + sx, 16 + y, 1, 1); } });
    /* the message */
    var cx = 118;
    function rt(str, y, col, k) { txt(str, cx - ((str.length * 4 - 1) * k) / 2, y, col, k); }
    rt('BECOME A', 12, '#ffffff', 1);
    rt('CAFFEINE', 20, '#f6c415', 2); rt('SUPPORTER', 32, '#f6c415', 2);
    if (c > 1500) { rt('GET EARLY ACCESS', 48, '#2fc0ff', 1); rt('TO NEW CORES', 55, '#2fc0ff', 1); }
    if (c > 2600) { x.fillStyle = (Math.floor(s / 400) % 2) ? '#c41a12' : '#e5231b';
      [[95, 66], [137, 66]].forEach(function (hp) { x.fillRect(hp[0], hp[1], 2, 1); x.fillRect(hp[0] + 3, hp[1], 2, 1); x.fillRect(hp[0] - 1, hp[1] + 1, 7, 2); x.fillRect(hp[0], hp[1] + 3, 5, 1); x.fillRect(hp[0] + 1, hp[1] + 4, 3, 1); x.fillRect(hp[0] + 2, hp[1] + 5, 1, 1); });
      rt('JOIN US', 66, '#ffffff', 1); }
    if (c > 3300) { rt('BUYMEACOFFEE.COM', 76, '#ffffff', 1); rt('/RETROPORTLAB', 83, '#f6c415', 1); }
    RAIN.forEach(function (rc, i) { x.fillStyle = rc; x.fillRect(0, 93 + i, W, 1); });
  }

  /* ---- scene 2c: NEXTOric out now, on CH 6 ---- */
  function oricKit(ox, oy, screenOn, s) {
    x.fillStyle = '#1c1c22'; x.fillRect(ox, oy + 28, 62, 16); x.fillRect(ox + 4, oy + 24, 54, 4); x.fillStyle = '#3a3a44'; x.fillRect(ox, oy + 42, 62, 3);
    for (var kr = 0; kr < 3; kr++) for (var kk = 0; kk < 12; kk++) { x.fillStyle = (kr === 1 && kk === 11) || (kr === 2 && kk === 0) ? '#c41a12' : '#9a9aa6'; x.fillRect(ox + 4 + kk * 4 + kr, oy + 27 + kr * 4, 3, 3); }
    x.fillStyle = '#9a9aa6'; x.fillRect(ox + 16, oy + 39, 24, 2);
    x.fillStyle = '#0c0c0e'; x.fillRect(ox + 8, oy, 46, 22); x.fillStyle = screenOn ? '#000000' : '#20a0ff'; x.fillRect(ox + 10, oy + 2, 42, 18);
  }
  function oricAd(c, s) {
    x.fillStyle = '#000000'; x.fillRect(0, 0, W, H);
    if (c < 2600) {                                   /* an Oric screen loading the core */
      x.fillStyle = '#00ffff'; x.fillRect(0, 4, W, 7); raw('CAPS', 4, 5, '#000000', 1); raw('NEXT ORIC', 116, 5, '#000000', 1);
      var cmd = 'CLOAD""', n = Math.min(cmd.length, Math.floor(Math.max(0, c - 500) / 120));
      F['"'] = F['"'] || '101101000000000';
      raw('READY', 6, 18, '#ffffff', 1); raw(cmd.slice(0, n), 6, 26, '#ffffff', 1);
      if (c > 1400) { raw('SEARCHING..', 6, 38, '#ffffff', 1); }
      if (c > 1800) { raw('LOADING NEXTORIC', 6, 46, '#ffff00', 1);
        for (var bx = 0; bx < Math.min(148, (c - 1800) / 5); bx += 4) { x.fillStyle = (bx / 4 + Math.floor(s / 80)) % 2 ? '#00ff00' : '#ff00ff'; x.fillRect(6 + bx, 56, 3, 4); } }
      if (Math.floor(s / 300) % 2) { x.fillStyle = '#ffffff'; x.fillRect(6 + n * 4, 26, 3, 5); }
      return;
    }
    var k = c - 2600;
    x.fillStyle = '#ff0000'; x.fillRect(0, 0, W, 3); x.fillRect(0, 97, W, 3);
    ct('OUT NOW!', 6, Math.floor(s / 350) % 2 ? '#ffff00' : '#ffffff', 3, '#ff0000');
    var slide = Math.max(0, 1 - k / 450);
    oricKit(6 - Math.round(slide * 80), 34, k > 300, s);
    if (k > 300) { raw('READY', 18 - Math.round(slide * 80), 38, '#ffffff', 1); if (Math.floor(s / 300) % 2) { x.fillStyle = '#ffffff'; x.fillRect(18, 45, 3, 5); } }
    var tx = 76 + Math.round(slide * 90);
    txt('NEXTORIC', tx, 30, '#00ffff', 2); txt('V0.8', tx, 44, '#ffffff', 2);
    if (k > 700) { txt('ATMOS', tx, 59, '#ffff00', 1); txt('ORIC-1', tx + 24, 59, '#ffff00', 1); txt('PRAVETZ 8D', tx, 66, '#ffff00', 1); }
    if (k > 1300) { txt('TAPES DISKS', tx, 75, '#00ff00', 1); txt('SAVE STATES', tx, 82, '#00ff00', 1); }
    var hop = Math.abs(Math.sin(k / 170)) * 8; banK(42, 72 - hop, 1, false);
    if (k > 1800) { x.fillStyle = 'rgba(0,0,0,0.7)'; x.fillRect(0, 89, W, 8); ct('WWW.RETROPORTLAB.COM', 90, '#ffffff', 1); }
  }

  /* ---- scene 2d: NEXTDOSVault out now, on CH 9 ---- */
  var GAMES = ['DOOM', 'HERETIC', 'HEXEN', 'STRIFE', 'WOLFENSTEIN 3D', 'SPEAR OF DESTINY', 'DUKE NUKEM 3D', 'QUAKE', 'THEME PARK', 'TOMB RAIDER', 'FADE TO BLACK', 'MAGIC CARPET', 'SYSTEM SHOCK', 'REBEL ASSAULT 1+2', '11 LUCASARTS GAMES'];
  var GAMES2 = ['COMMAND + CONQUER', 'RED ALERT', 'DUNE II', 'DESCENT 1+2', 'PINBALL DREAMS', 'PINBALL FANTASIES', 'SIERRA ADVENTURES', 'BENEATH A STEEL SKY', 'SIMON THE SORCERER', 'KYRANDIA 1-3', 'DREAMWEB', 'ELVIRA + WAXWORKS'];
  var DVNEW = '   NEW IN V1.02 ... COMMAND AND CONQUER ... RED ALERT ... ONLINE BATTLES FOR 2 TO 6 NEXTS ... DUNE II ... DESCENT 1 AND 2 ... PINBALL DREAMS ... PINBALL FANTASIES ... KINGS QUEST ... SPACE QUEST ... LEISURE SUIT LARRY ... POLICE QUEST ... BENEATH A STEEL SKY ... SIMON THE SORCERER ... LURE OF THE TEMPTRESS ... DREAMWEB ... KYRANDIA ... ELVIRA ... WAXWORKS ...   ';
  function nextBox(px, py, lit) { x.fillStyle = '#1c1c22'; x.fillRect(px, py, 20, 9); x.fillStyle = '#3a3a44'; x.fillRect(px, py + 9, 20, 2);
    RAIN.forEach(function (c, i) { x.fillStyle = c; x.fillRect(px + 12 + i * 2, py + 2, 2, 5); });
    x.fillStyle = '#9a9aa6'; for (var k = 0; k < 4; k++) x.fillRect(px + 2 + k * 2, py + 3, 1, 1); x.fillStyle = lit ? '#20ff60' : '#0f4020'; x.fillRect(px + 2, py + 6, 2, 1); }
  var dvLogo = new Image(); dvLogo.src = 'tv/dosvault-logo.png';
  function dosAd(c, s) {
    x.fillStyle = '#000000'; x.fillRect(0, 0, W, H);
    if (c < 2500) {                                   /* the NEXTDOSVault logo from the cores screen */
      x.fillStyle = '#24246d'; x.fillRect(0, 0, W, 72); x.fillStyle = '#000048'; x.fillRect(0, 72, W, 28);
      txt('RETRO PORT LAB PRESENTS', 80 - 45, 5, '#ffffff', 1);
      var z = Math.min(1, c / 600), ez = 1 - Math.pow(1 - z, 3), lw = Math.round(160 * (0.3 + 0.7 * ez)), lh = Math.round(67 * (0.3 + 0.7 * ez));
      if (dvLogo.complete && dvLogo.naturalWidth) x.drawImage(dvLogo, Math.round(80 - lw / 2), Math.round(47 - lh / 2), lw, lh);
      if (c > 900 && c < 1500) { var gx2 = Math.round(-20 + (c - 900) / 600 * 200); x.fillStyle = 'rgba(255,255,255,0.35)';
        for (var gy2 = 14; gy2 < 81; gy2++) x.fillRect(gx2 + Math.round((gy2 - 14) * 0.3), gy2, 4, 1); }
      if (c > 1800) ct('CLASSIC PC GAMES ON YOUR NEXT', 88, '#f6c415', 1);
      return;
    }
    c -= 2500;
    if (c < 2500) {                                   /* a DOS prompt starting the vault */
      var cmd = 'DOSVAULT', n = Math.min(cmd.length, Math.floor(Math.max(0, c - 300) / 130));
      raw('NEXTDOS 6.22', 6, 6, '#c9ccd6', 1); raw('C:\\>' + cmd.slice(0, n), 6, 18, '#c9ccd6', 1);
      if (Math.floor(s / 300) % 2 && c < 1500) { x.fillStyle = '#c9ccd6'; x.fillRect(6 + (4 + n) * 4, 22, 3, 1); }
      if (c > 1500) raw('LOADING THE VAULT...', 6, 30, '#c9ccd6', 1);
      if (c > 1800) { x.fillStyle = '#1d3fd1'; x.fillRect(6, 42, 148, 8); x.fillStyle = '#f6c415'; x.fillRect(7, 43, Math.min(146, (c - 1800) / 4.6), 6); }
      return;
    }
    if (c < 6200) {                                   /* out now, and the games */
      var k = c - 2500;
      x.fillStyle = '#e5231b'; x.fillRect(0, 0, W, 2); x.fillRect(0, 98, W, 2);
      ct('NEXTDOSVAULT', 4, '#2fc0ff', 2); ct('V1.02 OUT NOW!', 16, Math.floor(s / 350) % 2 ? '#f6c415' : '#ffffff', 2, '#e5231b');
      if (k < 1700) {                                 /* the games so far */
        var shown = Math.min(GAMES.length, Math.floor(k / 90) + 1);
        for (var g = 0; g < shown; g++) { var col = g < 8 ? 0 : 1, row = g < 8 ? g : g - 8; txt(GAMES[g], col ? 82 : 6, 29 + row * 7, ['#e5231b', '#f6c415', '#20a64a', '#13a9e0'][g % 4], 1); }
      } else {                                        /* new in 1.02 */
        var k2 = k - 1700, shown2 = Math.min(GAMES2.length, Math.floor(k2 / 110) + 1);
        ct('NEW IN 1.02', 30, Math.floor(s / 300) % 2 ? '#ffffff' : '#ff6bd6', 1);
        for (var g2 = 0; g2 < shown2; g2++) { var c2 = g2 < 6 ? 0 : 1, r2 = g2 < 6 ? g2 : g2 - 6; txt(GAMES2[g2], c2 ? 82 : 4, 40 + r2 * 7, g2 < 2 ? '#ff6bd6' : ['#f6c415', '#20a64a', '#13a9e0', '#ffffff'][g2 % 4], 1); }
        if (k2 > 1500) ct('HAPPY NEW YEAR!', 88, '#f6c415', 1);
      }
      return;
    }
    if (c < 10400) {                                  /* the big one: online play */
      var o = c - 6200;
      x.fillStyle = '#05051a'; x.fillRect(0, 0, W, H);
      ct('ONLINE PLAY!', 3, Math.floor(s / 250) % 2 ? '#f6c415' : '#ffffff', 3, '#e5231b');
      /* a spinning globe in the middle, linked to four Nexts */
      var gx = 80, gy = 45, gr = 12;
      for (var yy = -gr; yy <= gr; yy++) for (var xx = -gr; xx <= gr; xx++) { var d = Math.sqrt(xx * xx + yy * yy); if (d > gr) continue;
        var lon = (Math.asin(xx / (Math.sqrt(gr * gr - yy * yy) || 1)) * 4 + s / 300) % 3.14, land = Math.sin(lon * 3 + yy * 0.4) > 0.35;
        x.fillStyle = d > gr - 1 ? '#13a9e0' : land ? '#20a64a' : '#1d3fd1'; x.fillRect(gx + xx, gy + yy, 1, 1); }
      var spots = [[8, 23], [132, 23], [8, 50], [132, 50]];
      spots.forEach(function (sp, i) {
        var sx = sp[0] + 10, sy = sp[1] + 5, ex = gx + (sx < gx ? -gr : gr) * 0.7, ey = gy + (sy < gy ? -gr : gr) * 0.5;
        x.fillStyle = '#2a2a50'; for (var t2 = 0; t2 <= 1; t2 += 0.03) x.fillRect(Math.round(sx + (ex - sx) * t2), Math.round(sy + (ey - sy) * t2), 1, 1);
        for (var pk = 0; pk < 3; pk++) { var f = ((s / 600 + pk / 3 + i * 0.17) % 1), tt = (i % 2 ? f : 1 - f);
          x.fillStyle = ['#f6c415', '#2fc0ff', '#ff6bd6', '#20ff60'][i]; x.fillRect(Math.round(sx + (ex - sx) * tt) - 1, Math.round(sy + (ey - sy) * tt) - 1, 2, 2); }
        nextBox(sp[0], sp[1], Math.floor(s / 200 + i) % 2); raw('P' + (i + 1), sp[0] + 6, sp[1] + 13, '#ffffff', 1); });
      if (o > 600) { ct('UP TO 8 PLAYERS', 72, '#f6c415', 2); }
      if (o > 1300 && o < 2600) { ct('DOOM  HERETIC  HEXEN  STRIFE', 84, '#2fc0ff', 1); ct('CO-OP AND DEATHMATCH OVER WIFI', 91, '#20ff60', 1); }
      if (o >= 2600) { ct('NEW! COMMAND AND CONQUER', 84, '#ff6bd6', 1); ct('AND RED ALERT, 2 TO 6 NEXTS', 91, '#20ff60', 1); }
      return;
    }
    var m = c - 10400;                                /* more to come */
    x.fillStyle = '#0b0b20'; x.fillRect(0, 0, W, H); stars();
    ct('MORE GAMES', 10, '#ffffff', 3); ct('ADDED EVERY WEEK', 32, Math.floor(s / 400) % 2 ? '#f6c415' : '#2fc0ff', 2);
    for (var fl = 0; fl < 5; fl++) { var fx = 18 + fl * 30, fy = ((m / 12) + fl * 23) % 60 + 48; x.fillStyle = '#1d3fd1'; x.fillRect(fx, fy, 10, 10); x.fillStyle = '#c9ccd6'; x.fillRect(fx + 2, fy, 5, 4); x.fillStyle = '#f4f4f4'; x.fillRect(fx + 1, fy + 6, 8, 3); }
    banK(72, 60 + Math.round(Math.sin(m / 150) * 2), 1, false);
    x.fillStyle = 'rgba(0,0,0,0.8)'; x.fillRect(0, 79, W, 19);
    var dvo = Math.floor(m / 12); for (var dk = 0; dk < 42; dk++) txt(DVNEW[(Math.floor(dvo / 4) + dk) % DVNEW.length], dk * 4 - (dvo % 4), 81, '#f6c415', 1);
    ct('WWW.RETROPORTLAB.COM', 91, '#ffffff', 1);
  }

  /* ---- scene 2e: NEXTAtari7800 out now, on CH 78 ---- */
  var A78V = 'V0.21';
  function console78(px, py, on) {                         /* a black wedge console with a chrome band and a cartridge slot */
    x.fillStyle = '#16161c'; x.fillRect(px, py + 6, 64, 18); x.fillRect(px + 6, py + 2, 52, 4); x.fillStyle = '#2a2a34'; x.fillRect(px, py + 22, 64, 3);
    x.fillStyle = '#b8b8c4'; x.fillRect(px, py + 12, 64, 2); x.fillStyle = '#6a6a78'; x.fillRect(px, py + 14, 64, 1);
    x.fillStyle = '#000000'; x.fillRect(px + 20, py + 2, 24, 3);
    for (var b = 0; b < 4; b++) { x.fillStyle = '#9a9aa6'; x.fillRect(px + 6 + b * 6, py + 17, 4, 3); }
    x.fillStyle = on ? '#ff3030' : '#4a1010'; x.fillRect(px + 54, py + 18, 3, 2); }
  function cart78(px, py) { x.fillStyle = '#2a2a30'; x.fillRect(px, py, 20, 16); x.fillStyle = '#d8d8e0'; x.fillRect(px + 2, py + 2, 16, 10);
    RAIN.forEach(function (c, i) { x.fillStyle = c; x.fillRect(px + 3, py + 4 + i * 2, 14, 1); }); }
  var targets = [[30, 30], [118, 26], [70, 20], [40, 52], [112, 50], [80, 40]];
  function a78Ad(c, s) {
    x.fillStyle = '#000000'; x.fillRect(0, 0, W, H);
    if (c < 3000) {                                  /* a cartridge goes in and the console switches on */
      x.fillStyle = '#10102a'; x.fillRect(0, 0, W, H); stars();
      var drop = Math.min(1, c / 900), cy = Math.round(-20 + drop * 54);
      if (c < 1100) cart78(70, cy);
      console78(48, 50, c > 1300);
      if (c >= 1100) cart78(70, 34 + Math.min(2, (c - 1100) / 60));
      if (c > 1300 && c < 1700) { x.fillStyle = 'rgba(255,255,255,' + (1 - (c - 1300) / 400) * 0.6 + ')'; x.fillRect(0, 0, W, H); }
      if (c > 1600) ct('NEXTATARI7800', 8, '#f6c415', 2, '#e5231b');
      if (c > 2100) ct('POWER ON', 86, Math.floor(s / 250) % 2 ? '#ffffff' : '#ff3030', 1);
      return;
    }
    c -= 3000;
    if (c < 4400) {                                  /* out now, and what it plays */
      x.fillStyle = '#e5231b'; x.fillRect(0, 0, W, 2); x.fillRect(0, 98, W, 2);
      ct('OUT NOW!', 4, Math.floor(s / 350) % 2 ? '#f6c415' : '#ffffff', 3, '#e5231b');
      var slide = Math.max(0, 1 - c / 450);
      console78(4 - Math.round(slide * 80), 34, true); cart78(26 - Math.round(slide * 80), 20);
      var tx = 76 + Math.round(slide * 90);
      txt('NEXTATARI7800', tx - 2, 26, '#2fc0ff', 1); txt(A78V, tx, 33, '#ffffff', 2);
      var lines = [['7800 PROSYSTEM', '#f6c415'], ['AND THE 2600', '#f6c415'], ['DUAL POKEY', '#20ff60'], ['YM2151 AND XM', '#20ff60'], ['HIGH SCORE CART', '#20ff60']];
      for (var i = 0; i < lines.length; i++) if (c > 700 + i * 350) txt(lines[i][0], tx - 2, 48 + i * 8, lines[i][1], 1);
      var hop = Math.abs(Math.sin(c / 170)) * 8; banK(28, 76 - hop, 1, false);
      return;
    }
    c -= 4400;
    if (c < 4200) {                                  /* light gun gallery, aimed with a PS/2 mouse */
      x.fillStyle = '#0a1a30'; x.fillRect(0, 0, W, 72); x.fillStyle = '#2a5a2e'; x.fillRect(0, 72, W, 28);
      ct('LIGHT GUN', 3, '#f6c415', 2, '#e5231b');
      var per = 650, n = Math.floor(c / per), f = (c % per) / per, tg = targets[n % targets.length], prev = n ? targets[(n - 1) % targets.length] : [80, 60];
      targets.forEach(function (t2, j) { if (j < n % targets.length && n >= j) return; x.fillStyle = '#e5231b'; x.fillRect(t2[0] - 4, t2[1] - 4, 9, 9); x.fillStyle = '#ffffff'; x.fillRect(t2[0] - 2, t2[1] - 2, 5, 5); x.fillStyle = '#e5231b'; x.fillRect(t2[0] - 1, t2[1] - 1, 3, 3); });
      var e = Math.min(1, f / 0.6), ax = Math.round(prev[0] + (tg[0] - prev[0]) * e), ay = Math.round(prev[1] + (tg[1] - prev[1]) * e);
      if (f > 0.6 && f < 0.75) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); }
      if (f >= 0.75) { x.fillStyle = '#f6c415'; [[-5, 0], [5, 0], [0, -5], [0, 5], [-3, -3], [3, 3], [-3, 3], [3, -3]].forEach(function (d) { x.fillRect(tg[0] + Math.round(d[0] * (f - 0.5) * 2), tg[1] + Math.round(d[1] * (f - 0.5) * 2), 1, 1); }); }
      x.fillStyle = '#20ff60'; x.fillRect(ax - 4, ay, 3, 1); x.fillRect(ax + 2, ay, 3, 1); x.fillRect(ax, ay - 4, 1, 3); x.fillRect(ax, ay + 2, 1, 3);
      txt('SCORE ' + ('000' + Math.min(n, 6) * 100).slice(-4), 4, 64, '#ffffff', 1);
      if (c > 900) ct('AND TRAKBALL', 76, '#2fc0ff', 1);
      if (c > 1600) ct('WITH A PS/2 MOUSE', 84, '#ffffff', 1);
      if (c > 2300) ct('PLUS SAVEKEY SAVES', 92, '#20ff60', 1);
      return;
    }
    var m = c - 4200;                                /* closer */
    x.fillStyle = '#0b0b20'; x.fillRect(0, 0, W, H); stars();
    ct('TWO CONSOLES', 8, '#ffffff', 2); ct('ONE CORE', 22, Math.floor(s / 400) % 2 ? '#f6c415' : '#2fc0ff', 2);
    console78(48, 50, true); cart78(70, 35 + Math.round(Math.sin(m / 200) * 1));
    banK(22, 60 + Math.round(Math.sin(m / 150) * 2), 1, false); banK(126, 60 + Math.round(Math.cos(m / 150) * 2), 1, false);
    x.fillStyle = 'rgba(0,0,0,0.7)'; x.fillRect(0, 80, W, 18); ct('KS3 CORE', 82, '#f6c415', 1); ct('WWW.RETROPORTLAB.COM', 90, '#ffffff', 1);
  }

  /* ---- scene 2f: NEXTGX4000 out now, on CH 40 ---- */
  var GXV = 'V0.15';
  var gxImg = new Image(); gxImg.src = 'tv/gx4000.png'; var gxImgS = new Image(); gxImgS.src = 'tv/gx4000-s.png';
  function gxConsole(px, py, on, small) {                  /* the GX4000 from the core's cores-screen picture */
    var im = small ? gxImgS : gxImg; if (im.complete && im.naturalWidth) x.drawImage(im, px, py); }
  function bars(s, y0, y1) {                                /* the Plus's raster bars, from its 4096-colour palette */
    for (var y = y0; y < y1; y++) { var a = y * 0.18 + s / 260, r = 8 + Math.round(7 * Math.sin(a)), g = 8 + Math.round(7 * Math.sin(a + 2.1)), b = 8 + Math.round(7 * Math.sin(a + 4.2));
      x.fillStyle = 'rgb(' + r * 17 + ',' + g * 17 + ',' + b * 17 + ')'; x.fillRect(0, y, W, 1); } }
  function gxAd(c, s) {
    x.fillStyle = '#000000'; x.fillRect(0, 0, W, H);
    if (c < 3200) {                                  /* the console switches on, and the Plus palette lights up */
      x.fillStyle = '#10101e'; x.fillRect(0, 0, W, H);
      if (c > 1400) bars(s, 0, Math.min(H, Math.round((c - 1400) / 8)));
      gxConsole(27, 50, c > 1300);
      if (c > 1900) ct('NEXTGX4000', 8, '#ffffff', 2, '#c41a12');
      if (c > 2400) ct('4096 COLOURS', 86, '#ffffff', 1);
      return;
    }
    c -= 3200;
    if (c < 4400) {                                  /* out now, and what the Plus ASIC does */
      x.fillStyle = '#c41a12'; x.fillRect(0, 0, W, 2); x.fillRect(0, 98, W, 2);
      ct('OUT NOW!', 4, Math.floor(s / 350) % 2 ? '#f6c415' : '#ffffff', 3, '#c41a12');
      var slide = Math.max(0, 1 - c / 450);
      gxConsole(1 - Math.round(slide * 80), 38, true, true);
      var tx = 78 + Math.round(slide * 90);
      txt('NEXTGX4000', tx, 26, '#2fc0ff', 1); txt(GXV, tx, 33, '#ffffff', 2);
      var lines = [['HARDWARE SPRITES', '#f6c415'], ['4096 COLOURS', '#f6c415'], ['SPLIT SCREEN', '#20ff60'], ['SOFT SCROLLING', '#20ff60'], ['DMA SOUND', '#20ff60']];
      for (var i = 0; i < lines.length; i++) if (c > 700 + i * 350) txt(lines[i][0], tx, 48 + i * 8, lines[i][1], 1);
      var hop = Math.abs(Math.sin(c / 170)) * 8; banK(26, 76 - hop, 1, false);
      return;
    }
    c -= 4400;
    if (c < 4000) {                                  /* a little Plus demo: raster sky, smooth scrolling hills, a sprite */
      bars(s, 0, 46);
      var off = c / 30;
      for (var hx = 0; hx < W; hx++) { var h1 = 54 + Math.round(Math.sin((hx + off * 0.5) / 14) * 5), h2 = 66 + Math.round(Math.sin((hx + off) / 9) * 4);
        x.fillStyle = '#1d3fd1'; x.fillRect(hx, h1, 1, H - h1); x.fillStyle = '#20a64a'; x.fillRect(hx, h2, 1, H - h2); }
      x.fillStyle = '#0b5a26'; x.fillRect(0, 84, W, 16);
      banK(30 + Math.round(Math.sin(c / 400) * 10), 30 + Math.round(Math.sin(c / 230) * 6), 1, false);
      ct('SPLIT SCREEN', 4, '#ffffff', 2, '#c41a12');
      if (c > 900) ct('LIGHT PHAZER', 74, '#f6c415', 1);
      if (c > 1600) ct('AND ANALOGUE STICK', 82, '#ffffff', 1);
      if (c > 2300) ct('N-GO KEYBOARD READY', 90, '#2fc0ff', 1);
      return;
    }
    var m = c - 4000;                                /* closer */
    x.fillStyle = '#0b0b20'; x.fillRect(0, 0, W, H); stars();
    ct('THE 1990 CONSOLE', 8, '#ffffff', 2); ct('ON YOUR NEXT', 22, Math.floor(s / 400) % 2 ? '#f6c415' : '#2fc0ff', 2);
    gxConsole(27, 45, true);
    banK(8, 58 + Math.round(Math.sin(m / 150) * 2), 1, false); banK(136, 58 + Math.round(Math.cos(m / 150) * 2), 1, false);
    x.fillStyle = 'rgba(0,0,0,0.7)'; x.fillRect(0, 80, W, 18); ct('KS3 CORE', 82, '#f6c415', 1); ct('WWW.RETROPORTLAB.COM', 90, '#ffffff', 1);
  }

  /* ---- scene 2g: NEXTVectrex out now, on CH 82 ---- */
  var VECV = 'V0.5';
  var vxImg = new Image(); vxImg.src = 'tv/vectrex.png'; var vxImgS = new Image(); vxImgS.src = 'tv/vectrex-s.png';
  function vxConsole(px, py, small) { var im = small ? vxImgS : vxImg; if (im.complete && im.naturalWidth) x.drawImage(im, px, py); }
  function vline(x0, y0, x1, y1, col) {                    /* a vector line, one pixel at a time */
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy; x.fillStyle = col;
    for (var n = 0; n < 400; n++) { x.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  function vshape(pts, cx, cy, r, ang, col) { for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length];
    vline(cx + (a[0] * Math.cos(ang) - a[1] * Math.sin(ang)) * r, cy + (a[0] * Math.sin(ang) + a[1] * Math.cos(ang)) * r,
          cx + (b[0] * Math.cos(ang) - b[1] * Math.sin(ang)) * r, cy + (b[0] * Math.sin(ang) + b[1] * Math.cos(ang)) * r, col); } }
  function glow(fn) { fn('rgba(120,200,255,0.25)', 1); fn('rgba(160,220,255,0.45)', 0.5); fn('#e8f6ff', 0); }   /* trails behind, bright line in front */
  var SHIP = [[0, -1], [0.7, 0.8], [0, 0.4], [-0.7, 0.8]], MINE = [[0, -1], [0.3, -0.3], [1, 0], [0.3, 0.3], [0, 1], [-0.3, 0.3], [-1, 0], [-0.3, -0.3]];
  function vecAd(c, s) {
    x.fillStyle = '#000000'; x.fillRect(0, 0, W, H);
    if (c < 3200) {                                  /* the Vectrex switches on and draws on its own screen */
      x.fillStyle = '#080816'; x.fillRect(0, 0, W, H); stars();
      vxConsole(63, 44, false);
      if (c > 1300) { var on = Math.min(1, (c - 1300) / 300);
        x.fillStyle = 'rgba(0,0,0,' + on * 0.85 + ')'; x.fillRect(75, 53, 12, 18);
        vshape(SHIP, 81, 62, 4, c / 300, 'rgba(200,240,255,' + on + ')'); }
      if (c > 1300 && c < 1600) { x.fillStyle = 'rgba(200,240,255,' + (1 - (c - 1300) / 300) * 0.5 + ')'; x.fillRect(0, 0, W, H); }
      if (c > 1900) ct('NEXTVECTREX', 8, '#ffffff', 2, '#13a9e0');
      if (c > 2400) ct('VECTOR GRAPHICS', 26, '#2fc0ff', 1);
      return;
    }
    c -= 3200;
    if (c < 4400) {                                  /* out now, and what it does */
      x.fillStyle = '#13a9e0'; x.fillRect(0, 0, W, 2); x.fillRect(0, 98, W, 2);
      ct('OUT NOW!', 4, Math.floor(s / 350) % 2 ? '#f6c415' : '#ffffff', 3, '#13a9e0');
      var slide = Math.max(0, 1 - c / 450);
      vxConsole(30 - Math.round(slide * 80), 34, true);
      var tx = 76 + Math.round(slide * 90);
      txt('NEXTVECTREX', tx, 26, '#2fc0ff', 1); txt(VECV, tx, 33, '#ffffff', 2);
      var lines = [['VECTOR PICTURE', '#f6c415'], ['GLOW AND TRAILS', '#f6c415'], ['SCREEN OVERLAYS', '#20ff60'], ['VECVOICE SPEECH', '#20ff60'], ['SAVES AND SCORES', '#20ff60']];
      for (var i = 0; i < lines.length; i++) if (c > 700 + i * 350) txt(lines[i][0], tx, 48 + i * 8, lines[i][1], 1);
      var hop = Math.abs(Math.sin(c / 170)) * 8; banK(10, 76 - hop, 1, false);
      return;
    }
    c -= 4400;
    if (c < 4000) {                                  /* a vector minefield, with glow, trails and an overlay */
      if (c > 1600) { var ov = ['rgba(229,35,27,0.16)', 'rgba(246,196,21,0.14)', 'rgba(32,166,74,0.14)', 'rgba(19,169,224,0.16)'];
        for (var b = 0; b < 4; b++) { x.fillStyle = ov[b]; x.fillRect(0, 14 + b * 15, W, 15); } }
      var mines = [[30, 30, 0.7], [126, 24, 1.1], [44, 60, 0.9], [118, 58, 0.6], [80, 22, 1.3]];
      mines.forEach(function (m, k) { var hit = c > 600 + k * 650 + 300;
        if (hit) { var f = (c - (600 + k * 650 + 300)) / 400; if (f < 1) for (var d = 0; d < 8; d++) { var aa = d * 0.785; x.fillStyle = 'rgba(232,246,255,' + (1 - f) + ')'; x.fillRect(Math.round(m[0] + Math.cos(aa) * f * 8), Math.round(m[1] + Math.sin(aa) * f * 8), 1, 1); } return; }
        glow(function (col, lag) { vshape(MINE, m[0] + Math.sin((c - lag * 120) / 600 + k) * 3, m[1] + Math.cos((c - lag * 120) / 700 + k) * 2, 5, (c - lag * 120) / (400 * m[2]), col); }); });
      var tgt = mines[Math.min(4, Math.floor(c / 650))], sa = Math.atan2(tgt[0] - 80, -(tgt[1] - 44));
      glow(function (col, lag) { vshape(SHIP, 80, 44, 5, sa - lag * 0.25, col); });
      var ph = (c - 600) % 650; if (c > 600 && c < 3900 && ph < 300) { var sf = ph / 300; x.fillStyle = '#e8f6ff'; x.fillRect(Math.round(80 + (tgt[0] - 80) * sf), Math.round(44 + (tgt[1] - 44) * sf), 1, 1); }
      ct('MINE STORM BUILT IN', 3, '#e8f6ff', 1);
      if (c > 900) ct('GLOW AND PHOSPHOR TRAILS', 76, '#2fc0ff', 1);
      if (c > 1600) ct('OVERLAYS MATCHED BY NAME', 84, '#f6c415', 1);
      if (c > 2300) ct('ANALOGUE FROM A D-PAD', 92, '#20ff60', 1);
      return;
    }
    var m2 = c - 4000;                                /* closer */
    x.fillStyle = '#0b0b20'; x.fillRect(0, 0, W, H); stars();
    ct('THE VECTREX', 8, '#ffffff', 2); ct('ON YOUR NEXT', 22, Math.floor(s / 400) % 2 ? '#f6c415' : '#2fc0ff', 2);
    vxConsole(63, 36, false); x.fillStyle = '#000000'; x.fillRect(75, 45, 12, 18); vshape(MINE, 81, 54, 4, m2 / 300, '#e8f6ff');
    banK(30, 58 + Math.round(Math.sin(m2 / 150) * 2), 1, false); banK(114, 58 + Math.round(Math.cos(m2 / 150) * 2), 1, false);
    x.fillStyle = 'rgba(0,0,0,0.7)'; x.fillRect(0, 80, W, 18); ct('KS3 CORE', 82, '#f6c415', 1); ct('WWW.RETROPORTLAB.COM', 90, '#ffffff', 1);
  }

  /* ---- scene 2h: NEXTMSX out now, on CH 88 ---- */
  var MSXV = 'V0.8';
  var mxImg = new Image(); mxImg.src = 'tv/msx.png'; var mxImgS = new Image(); mxImgS.src = 'tv/msx-s.png';
  function mxConsole(px, py, small) { var im = small ? mxImgS : mxImg; if (im.complete && im.naturalWidth) x.drawImage(im, px, py); }
  function msxAd(c, s) {
    x.fillStyle = '#000000'; x.fillRect(0, 0, W, H);
    if (c < 3200) {                                  /* switch on: the MSX2+ start-up screen, then the core's name */
      x.fillStyle = '#10101e'; x.fillRect(0, 0, W, H);
      if (c > 1300) { x.fillStyle = '#5455ed'; x.fillRect(0, 0, W, 50);
        var k = Math.min(1, (c - 1300) / 500); ct('MSX', 6 + Math.round((1 - k) * 30), '#ffffff', 3);
        if (c > 1800) ct('MSX BASIC VER 3.0', 28, '#ffffff', 1);
        if (c > 2200) ct('OK', 38, '#ffffff', 1); if (c > 2200 && Math.floor(s / 300) % 2) { x.fillStyle = '#ffffff'; x.fillRect(89, 38, 3, 5); } }
      mxConsole(26, 54, false);
      if (c > 1300) { x.fillStyle = Math.floor(s / 200) % 2 ? '#ff3030' : '#a01010'; x.fillRect(34, 82, 2, 2); }
      if (c > 2500) { x.fillStyle = 'rgba(0,0,0,0.7)'; x.fillRect(0, 88, W, 12); ct('NEXTMSX', 90, '#f6c415', 1, '#c41a12'); }
      return;
    }
    c -= 3200;
    if (c < 4400) {                                  /* out now, and what it does */
      x.fillStyle = '#5455ed'; x.fillRect(0, 0, W, 2); x.fillRect(0, 98, W, 2);
      ct('OUT NOW!', 4, Math.floor(s / 350) % 2 ? '#f6c415' : '#ffffff', 3, '#5455ed');
      var slide = Math.max(0, 1 - c / 450);
      mxConsole(1 - Math.round(slide * 90), 40, true);
      var tx = 80 + Math.round(slide * 90);
      txt('NEXTMSX', tx, 26, '#2fc0ff', 1); txt(MSXV, tx, 33, '#ffffff', 2);
      var lines = [['MSX2+ AND V9958', '#f6c415'], ['512 KB RAM', '#f6c415'], ['TURBO 10.74 MHZ', '#20ff60'], ['SCC AND FM SOUND', '#20ff60'], ['DISKS AND NEXTOR', '#20ff60']];
      for (var i = 0; i < lines.length; i++) if (c > 700 + i * 350) txt(lines[i][0], tx, 48 + i * 8, lines[i][1], 1);
      var hop = Math.abs(Math.sin(c / 170)) * 8; banK(32, 76 - hop, 1, false);
      return;
    }
    c -= 4400;
    if (c < 4000) {                                  /* turbo: the clock winds up and the banana runs faster */
      x.fillStyle = '#5455ed'; x.fillRect(0, 0, W, H);
      ct('TURBO MODE', 3, '#ffffff', 2, '#1d1d80');
      var f = Math.min(1, c / 2200), mhz = 3.58 + (10.74 - 3.58) * f;
      x.fillStyle = '#1d1d80'; x.fillRect(20, 20, 120, 8); x.fillStyle = f < 1 ? '#f6c415' : '#20ff60'; x.fillRect(21, 21, Math.round(118 * f), 6);
      ct(mhz.toFixed(2) + ' MHZ', 31, '#ffffff', 2, '#1d1d80');
      var sp = 1 + f * 4, gx2 = (c * sp / 20) % W;
      x.fillStyle = '#20a64a'; x.fillRect(0, 62, W, 10);
      for (var lx = 0; lx < W; lx += 16) { x.fillStyle = '#167a36'; x.fillRect(((lx - gx2) % W + W) % W, 64, 6, 2); }
      if (f > 0.3) for (var sl = 0; sl < 4; sl++) { x.fillStyle = 'rgba(255,255,255,0.6)'; x.fillRect(48 - Math.round(f * 20) - sl * 3, 50 + sl * 3, Math.round(f * 14), 1); }
      banK(60, 46 + Math.round(Math.abs(Math.sin(c * sp / 300)) * -3), 1, false);
      if (c > 900) ct('CARTS DISKS AND TAPES', 76, '#ffffff', 1, '#1d1d80');
      if (c > 1600) ct('SCC AND MSX-MUSIC', 84, '#f6c415', 1, '#1d1d80');
      if (c > 2300) ct('C-BIOS OR YOUR OWN ROMS', 92, '#20ff60', 1, '#1d1d80');
      return;
    }
    var m3 = c - 4000;                                /* closer */
    x.fillStyle = '#0b0b20'; x.fillRect(0, 0, W, H); stars();
    ct('THE MSX2+', 8, '#ffffff', 2); ct('ON YOUR NEXT', 22, Math.floor(s / 400) % 2 ? '#f6c415' : '#2fc0ff', 2);
    mxConsole(26, 36, false);
    banK(4, 60 + Math.round(Math.sin(m3 / 150) * 2), 1, false); banK(140, 60 + Math.round(Math.cos(m3 / 150) * 2), 1, false);
    x.fillStyle = 'rgba(0,0,0,0.7)'; x.fillRect(0, 80, W, 18); ct('KS3 CORE', 82, '#f6c415', 1); ct('WWW.RETROPORTLAB.COM', 90, '#ffffff', 1);
  }

  /* ---- scene 2i: NEXTC64 out now, on CH 64 ---- */
  var C64V = 'V0.15';
  var c6Img = new Image(); c6Img.src = 'tv/c64.png'; var c6ImgS = new Image(); c6ImgS.src = 'tv/c64-s.png';
  function c6Console(px, py, small) { var im = small ? c6ImgS : c6Img; if (im.complete && im.naturalWidth) x.drawImage(im, px, py); }
  var C6PAL = ['#000000', '#ffffff', '#883932', '#67b6bd', '#8b3f96', '#55a049', '#40318d', '#bfce72', '#8b5429', '#574200', '#b86962', '#505050', '#787878', '#94e089', '#7869c4', '#9f9f9f'];
  function c6Screen(bord) {                         /* the light blue border and dark blue screen */
    x.fillStyle = bord || '#7869c4'; x.fillRect(0, 0, W, H); x.fillStyle = '#40318d'; x.fillRect(6, 6, W - 12, H - 12); }
  function c6Ad(c, s) {
    x.fillStyle = '#000000'; x.fillRect(0, 0, W, H);
    if (c < 3200) {                                  /* switch on, type LOAD, and the loading stripes */
      if (c < 300) return;
      var loading = c > 1900 && c < 2900;
      c6Screen();
      if (loading) for (var yb = 0; yb < H; yb += 2) {          /* the border stripes of a loader */
        var col = C6PAL[(Math.floor(yb / 2) * 7 + Math.floor(s / 40)) % 16]; x.fillStyle = col;
        x.fillRect(0, yb, 6, 2); x.fillRect(W - 6, yb, 6, 2); if (yb < 6 || yb >= H - 6) x.fillRect(0, yb, W, 2); }
      var L = '#7869c4';
      txt('**** COMMODORE 64 ****', 8, 9, L, 1); txt('38911 BASIC BYTES FREE', 8, 16, L, 1); txt('READY.', 8, 25, L, 1);
      var cmd = 'LOAD"NEXTC64",8,1', n = Math.max(0, Math.min(cmd.length, Math.floor((c - 700) / 55)));
      if (c > 700) txt(cmd.slice(0, n), 8, 31, L, 1);
      if (c > 1700) txt('SEARCHING FOR NEXTC64', 8, 39, L, 1);
      if (c > 1900) txt('LOADING', 8, 45, L, 1);
      if (c > 2900) { txt('READY.', 8, 51, L, 1); txt('RUN', 8, 57, L, 1); }
      if (Math.floor(s / 300) % 2) { x.fillStyle = L; x.fillRect(c > 2900 ? 8 : (c > 700 && c < 1700 ? 8 + n * 4 : 8), c > 2900 ? 63 : (c > 700 && c < 1700 ? 31 : 51), 3, 5); }
      if (c > 2500) { x.fillStyle = 'rgba(64,49,141,0.85)'; x.fillRect(6, 70, W - 12, 20); ct('NEXTC64', 72, '#ffffff', 2, '#8b3f96'); }
      return;
    }
    c -= 3200;
    if (c < 4400) {                                  /* out now, and what it does */
      x.fillStyle = '#7869c4'; x.fillRect(0, 0, W, 2); x.fillRect(0, 98, W, 2);
      ct('OUT NOW!', 4, Math.floor(s / 350) % 2 ? '#f6c415' : '#ffffff', 3, '#7869c4');
      var slide = Math.max(0, 1 - c / 450);
      c6Console(2 - Math.round(slide * 90), 38, true);
      var tx = 76 + Math.round(slide * 90);
      txt('NEXTC64', tx, 26, '#9a8ef0', 1); txt(C64V, tx, 33, '#ffffff', 2);
      var lines = [['DISKS CARTS TAPES', '#f6c415'], ['SID 6581 AND 8580', '#f6c415'], ['REU AND GEORAM', '#20ff60'], ['SOUND EXPANDER', '#20ff60'], ['MOUSE AND PADDLES', '#20ff60']];
      for (var i = 0; i < lines.length; i++) if (c > 700 + i * 350) txt(lines[i][0], tx, 48 + i * 8, lines[i][1], 1);
      var hop = Math.abs(Math.sin(c / 170)) * 8; banK(28, 76 - hop, 1, false);
      return;
    }
    c -= 4400;
    if (c < 4000) {                                  /* a demo: raster bars, a sine scroller and a dancing banana */
      x.fillStyle = '#000000'; x.fillRect(0, 0, W, H);
      var bars = [[2, 10, 7, 1, 7, 10, 2], [6, 14, 3, 1, 3, 14, 6], [9, 8, 7, 1, 7, 8, 9]];
      for (var bi = 0; bi < 3; bi++) { var by = 30 + Math.round(Math.sin(c / 380 + bi * 2.1) * 20);
        for (var bl = 0; bl < 7; bl++) { x.fillStyle = C6PAL[bars[bi][bl]]; x.fillRect(0, by + bl, W, 1); } }
      var msg = '    MERRY CHRISTMAS FROM RETRO PORT LAB ... NEXTC64 OUT NOW ... GREETINGS TO ALL CAFFEINE SUPPORTERS ...    ';
      var off = Math.floor(c / 14); for (var k = 0; k < 44; k++) { var gx = k * 4 - (off % 4), ch = msg[(Math.floor(off / 4) + k) % msg.length];
        txt(ch, gx, 62 + Math.round(Math.sin((gx + c / 6) / 14) * 4), C6PAL[[1, 7, 13, 3, 14, 13, 7][(k + Math.floor(off / 4)) % 7]], 1); }
      banK(68, 8 + Math.round(Math.abs(Math.sin(c / 230)) * -4), 1, Math.floor(c / 460) % 2 === 1);
      x.fillStyle = 'rgba(0,0,0,0.75)'; x.fillRect(0, 74, W, 26);
      if (c > 500) ct('DISKS AND CARTRIDGES', 76, '#ffffff', 1);
      if (c > 1300) ct('TAPES WITH A COUNTER', 84, '#f6c415', 1);
      if (c > 2100) ct('TWO SIDS AND AN OPL2', 92, '#20ff60', 1);
      return;
    }
    var m4 = c - 4000;                                /* closer */
    x.fillStyle = '#0b0b20'; x.fillRect(0, 0, W, H); stars();
    ct('THE C64', 8, '#ffffff', 2); ct('ON YOUR NEXT', 22, Math.floor(s / 400) % 2 ? '#f6c415' : '#9a8ef0', 2);
    c6Console(32, 34, false);
    if (Math.floor(s / 250) % 2) { x.fillStyle = '#ff3030'; x.fillRect(118, 51, 1, 1); }
    banK(6, 58 + Math.round(Math.sin(m4 / 150) * 2), 1, false); banK(138, 58 + Math.round(Math.cos(m4 / 150) * 2), 1, false);
    x.fillStyle = 'rgba(0,0,0,0.7)'; x.fillRect(0, 80, W, 18); ct('KS3 CORE', 82, '#f6c415', 1); ct('WWW.RETROPORTLAB.COM', 90, '#ffffff', 1);
  }
  /* ---- scene 3: also coming soon, Philips CDi and PC-Engine ---- */
  function disc(cx, cy, r, ang) {
    for (var y = -r; y <= r; y++) for (var xx = -r; xx <= r; xx++) { var d = Math.sqrt(xx * xx + y * y); if (d > r + 0.3) continue;
      var col = '#c9ccd6';
      if (d < 3) col = '#0b0b20'; else if (d < 6) col = '#8a8d99'; else if (d > r - 0.9) col = '#8a8d99';
      else { var a = (Math.atan2(y, xx) - ang + 12.566) % 6.283; if (a < 0.5) col = RAIN[0]; else if (a < 1) col = RAIN[1]; else if (a < 1.5) col = RAIN[2]; else if (a < 2) col = RAIN[3]; else if (a > 3.14 && a < 3.5) col = '#ffffff'; }
      x.fillStyle = col; x.fillRect(cx + xx, cy + y, 1, 1); } }
  function coming(c, s) { x.fillStyle = '#0b0b20'; x.fillRect(0, 0, W, H); stars();
    if (c < 3500) { ct('ALSO', 14, '#ffffff', 3); ct('COMING SOON', 32, Math.floor(s / 400) % 2 ? '#f6c415' : '#ffffff', 3); banK(60, 56 + Math.round(Math.sin(c / 150) * 2), 1, false); banK(84, 56 + Math.round(Math.sin(c / 150 + 1.5) * 2), 1, true); ct('TO A NEXT NEAR YOU', 78, '#13a9e0', 1); return; }
    ct('ALSO COMING SOON', 4, Math.floor(s / 500) % 2 ? '#f6c415' : '#ffffff', 2);
    RAIN.forEach(function (rc, i) { x.fillStyle = rc; x.fillRect(20, 17 + i, 120, 1); });
    if (c < 7000) { var k = c - 3500, slide = Math.max(0, 1 - k / 500);
      disc(42 - Math.round(slide * 80), 56, 20, k / 180);
      var tx1 = 76 + Math.round(slide * 90); txt('PHILIPS', tx1, 32, '#ffffff', 2); txt('CDI', tx1, 46, '#ffffff', 4); txt('WITH VIDEO CD', tx1, 70, '#2fc0ff', 1); }
    else if (c >= 7000) {                           /* PC Engine, one core with CHD */
      var kp = c - 7000, sl = Math.max(0, 1 - kp / 500), ox = -Math.round(sl * 80);
      x.fillStyle = '#e8e6e0'; x.fillRect(14 + ox, 46, 34, 22); x.fillStyle = '#b9b6ad'; x.fillRect(14 + ox, 64, 34, 4);
      x.fillStyle = '#2a2a30'; x.fillRect(18 + ox, 50, 26, 3); x.fillStyle = '#c41a12'; x.fillRect(40 + ox, 58, 4, 2);
      var cardY = Math.min(36, 20 + Math.max(0, kp - 600) / 40); x.fillStyle = '#f4f4f4'; x.fillRect(22 + ox, cardY, 18, 14); x.fillStyle = '#13a9e0'; x.fillRect(24 + ox, cardY + 2, 14, 6);
      disc(48 + ox, 70, 11, kp / 160); txt('CHD', 41 + ox, 84, '#f6c415', 1);
      var tx2 = 74 + Math.round(sl * 90);
      txt('PC-ENGINE', tx2, 34, '#ffffff', 2); txt('ONE CORE FOR', tx2, 49, '#ffffff', 1); txt('HU-CARDS', tx2, 57, '#2fc0ff', 1); txt('SUPERGRAFX', tx2, 64, '#2fc0ff', 1); txt('AND SUPER CDS', tx2, 71, '#f6c415', 1); }
  }

  var HQ = 6000, STORM = 27000, RACE = 21000 + 3600, CAFE = 6000, ORIC = 7000, DOSV = 15500, A78 = 14000, GX = 14000, VEC = 14000, MSX = 14000, C64 = 14000, SOON = 11000;
  var SEGS = [[HQ, null], [STORM, null], [RACE, null], [CAFE, 'CH 7'], [ORIC, 'CH 6'], [DOSV, 'CH 9'], [A78, 'CH 78'], [GX, 'CH 40'], [VEC, 'CH 82'], [MSX, 'CH 88'], [C64, 'CH 64'], [SOON, 'CH 4']];
  var LOOP = SEGS.reduce(function (a, g) { return a + g[0]; }, 0);
  var DRAW = [hq, storm, race, coffee, oricAd, dosAd, a78Ad, gxAd, vecAd, msxAd, c6Ad, coming];
  function draw() { var s = t % LOOP;
    if (s < 30) { smoke = []; dust = []; puffs = []; splash = []; }
    var st = 0, k = 0; while (k < SEGS.length - 1 && s >= st + SEGS[k][0]) { st += SEGS[k][0]; k++; }
    var c = s - st;
    if (k < 3) [hq, storm, race][k](c); else DRAW[k](c, s);
    /* channel changes into each ad */
    if (s < 450 || (k >= 3 && c < 450)) staticNoise();
    else if (s < 1800) osd('CH 2');
    else if (k >= 3 && c < 1800) osd(SEGS[k][1]); }
  return {
    W: W, H: H, LENGTH: LOOP,
    start: function (canvas) { cv = canvas; cv.width = W; cv.height = H; x = cv.getContext('2d'); t = 0; draw(); },
    step: function (dt) { if (!x) return; dt = Math.min(dt, 100); t += dt; draw(); },
    stop: function () { x = null; },
    seek: function (ms) { t = ms; smoke = []; dust = []; puffs = []; splash = []; if (x) draw(); },
    /* nothing to play: these keep the old game's interface */
    playing: function () { return false; }, finished: function () { return false; },
    takeControl: function () {}, input: function () {}, touch: function () {}
  };
})();
