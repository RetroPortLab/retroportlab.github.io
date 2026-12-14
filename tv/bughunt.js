/* BUG HUNT: Tyke the SD card eats hearts and squashes bugs. Plays itself on the homepage TV. */
window.BugHunt = (function () {
  var api;
  function snd(n) { if (api && api.onSound) api.onSound(n, player); }
  var MAP = [
    "#############################",
    "#o........#.......#........o#",
    "#.###.###.#.#.#.#.#.###.###.#",
    "#...#...#...#.#.#...#...#...#",
    "#.#.###.#.###.#.###.#.###.#.#",
    "#.#.#...#...#...#...#...#.#.#",
    "#.#.#.###...........###.#.#.#",
    "#...#......###=###......#...#",
    "#.###.####.#.....#.####.###.#",
    "......#....#######....#......",
    "#.#####.#...........#.#####.#",
    "#.#.....#.....#.....#.....#.#",
    "#.#.#.#######.#.#######.#.#.#",
    "#...#.#...#.......#...#.#...#",
    "#.#.#.#.#.#.#####.#.#.#.#.#.#",
    "#o....#...............#....o#",
    "#############################"
  ];
  var T = 8, COLS = 29, ROWS = 17, HUD = 8, W = COLS * T, H = ROWS * T + HUD;
  var DIRS = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }, OPP = { L: 'R', R: 'L', U: 'D', D: 'U' };
  var BUGCOL = ['#e5231b', '#f6c415', '#20a64a', '#13a9e0'];
  var FONT = {
    '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
    '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111',
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
    G: '011100101101011', H: '101101111101101', I: '111010010010111', K: '101101110101101', M: '101111111101101',
    N: '110101101101101', O: '111101101101111', P: '110101110100100', R: '110101110101101', S: '011100010001110',
    T: '111010010010010', U: '101101101101111', V: '101101101101010', Y: '101101010010010', '!': '010010010000010', Q: '010101101110011', L: '100100100100111', ' ': '000000000000000'
  };
  var HERO = {
    shut: ["WWWWW..", "WRYGCW.", "WWWWWWW", "WWWWKWW", "WWWWWWW", "WWWWWWW", "WWWWWWW"],
    open: ["WWWWW..", "WRYGCW.", "WWWWWWW", "WWWWKWW", "WWWW...", "WWWWW..", "WWWWWWW"]
  };
  var BUG = [
    [".A...A.", "..BBB..", ".BEBEB.", "BBBBBBB", ".BBBBB.", "B.BBB.B", ".B...B."],
    [".A...A.", "..BBB..", ".BEBEB.", "BBBBBBB", ".BBBBB.", ".BBBBB.", "B.....B"]
  ];
  var HEART = [".X.X.", "XXXXX", ".XXX.", "..X.."];
  var CUP = ["..X.X..", ".X.X...", "XXXXX..", "XXXXXXX", "XXXXX.X", "XXXXXXX", ".XXX..."];

  var player = false, want = null, finished = false, touchUI = false;
  var cv, ctx, pills, score, hi = 0, lives, hero, bugs, fright, eatChain, pops, state, stateT, clock, level;

  function wc(c) { return ((c % COLS) + COLS) % COLS; }
  function tile(c, r) { return r < 0 || r >= ROWS ? '#' : MAP[r][wc(c)]; }
  function wall(c, r) { var t = tile(c, r); return t === '#' || t === '='; }
  function inNest(c, r) { return r === 8 && c >= 12 && c <= 16; }
  function bugWall(b, c, r) { var t = tile(c, r); return t === '#' || (t === '=' && b.out) || (b.out && inNest(wc(c), r)); }
  /* Power-up time by level, in seconds, and how many times the bugs flash before it runs out (classic arcade timings) */
  var FRIGHT = [6, 5, 4, 3, 2, 5, 2, 2, 1, 5, 2, 1, 1, 3, 1, 1, 0, 1], FLASH = [5, 5, 5, 5, 5, 5, 5, 5, 3, 5, 5, 3, 3, 5, 3, 3, 0, 3], FLASH_MS = 233, flashes = 5;
  function frightTime() { var i = Math.min(level - 1, FRIGHT.length - 1); return FRIGHT[i] * 1000; }
  function frightFlashes() { var i = Math.min(level - 1, FLASH.length - 1); return FLASH[i]; }
  function key(c, r) { return r * COLS + wc(c); }
  function ent(c, r, speed) { return { c: c, r: r, tc: c, tr: r, p: 0, dir: null, face: 'R', speed: speed }; }
  function pos(e) { return [(e.c + (e.tc - e.c) * e.p) * T, (e.r + (e.tr - e.r) * e.p) * T + HUD]; }
  function opts(e, isBug) { var o = []; for (var d in DIRS) { var nc = e.c + DIRS[d][0], nr = e.r + DIRS[d][1]; if (!(isBug ? bugWall(e, nc, nr) : wall(nc, nr))) o.push(d); } return o; }
  function man(a, b, c, d) { return Math.abs(a - c) + Math.abs(b - d); }

  function bfs(sc, sr, blocked, wallFn) {
    wallFn = wallFn || wall;
    var dist = {}, first = {}, q = [[sc, sr]]; dist[key(sc, sr)] = 0;
    while (q.length) {
      var cur = q.shift(), k0 = key(cur[0], cur[1]);
      for (var d in DIRS) {
        var nc = wc(cur[0] + DIRS[d][0]), nr = cur[1] + DIRS[d][1], k = key(nc, nr);
        if (wallFn(nc, nr) || k in dist || (blocked && blocked[k])) continue;
        dist[k] = dist[k0] + 1; first[k] = k0 === key(sc, sr) ? d : first[k0]; q.push([nc, nr]);
      }
    }
    return { dist: dist, first: first };
  }

  function resetPills() {
    pills = {};
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      var ch = MAP[r][c];
      if (ch === '.' && !inNest(c, r) && c > 0 && c < COLS - 1 && !(r >= 6 && r <= 10 && c >= 10 && c <= 18)) pills[key(c, r)] = 1;
      if (ch === 'o') pills[key(c, r)] = 2;
    }
  }
  function placeActors() {
    var sp = 1 + (level - 1) * 0.08;
    hero = ent(14, 10, 46 * sp);
    bugs = [12, 13, 15, 16].map(function (c, i) {
      var b = ent(c, 8, 38 * sp); b.i = i; b.wait = 600 + i * 1800; b.scared = false; b.out = false; return b;
    });
    fright = 0;
  }
  function newGame() { score = 0; lives = 3; level = 1; resetPills(); placeActors(); pops = []; state = 'ready'; stateT = 2200; }

  function heroChoose() {
    var e = hero, danger = {};
    bugs.forEach(function (b) {
      if (b.scared || b.wait > 0) return;
      [[b.c, b.r], [b.tc, b.tr]].forEach(function (t) {
        danger[key(t[0], t[1])] = 1;
        for (var d in DIRS) danger[key(t[0] + DIRS[d][0], t[1] + DIRS[d][1])] = 1;
      });
    });
    delete danger[key(e.c, e.r)];
    var res = bfs(e.c, e.r, danger), best = null, bestScore = 1e9;
    var near = bugs.some(function (b) { return !b.scared && b.wait <= 0 && man(b.c, b.r, e.c, e.r) < 5; });
    if (fright > 1500) {
      bugs.forEach(function (b) {
        var k = key(b.tc, b.tr);
        if (b.scared && b.wait <= 0 && k in res.dist && res.dist[k] < bestScore) { bestScore = res.dist[k]; best = res.first[k]; }
      });
    }
    if (!best) {
      for (var k in pills) {
        if (!(k in res.dist) || res.dist[k] === 0) continue;
        var s = res.dist[k] - (pills[k] === 2 && near ? 8 : 0) + (pills[k] === 2 && !near ? 6 : 0);
        if (s < bestScore) { bestScore = s; best = res.first[k]; }
      }
    }
    if (!best) {
      var o = opts(e), far = -1;
      o.forEach(function (d) {
        var nc = e.c + DIRS[d][0], nr = e.r + DIRS[d][1], m = 99;
        bugs.forEach(function (b) { if (!b.scared && b.wait <= 0) m = Math.min(m, man(nc, nr, b.c, b.r)); });
        if (m > far) { far = m; best = d; }
      });
    }
    return best;
  }

  function bugChoose(b) {
    if (!b.out) {
      if (b.r <= 6) { b.out = true; }
      else {
        var ex = bfs(b.c, b.r, null, function (c, r) { return bugWall(b, c, r); }), k6 = key(14, 6);
        return ex.first[k6] || null;
      }
    }
    var o = opts(b, true);
    if (o.length > 1 && b.dir) o = o.filter(function (d) { return d !== OPP[b.dir]; });
    var tx = hero.c, ty = hero.r;
    if (b.i === 1 && hero.dir) { tx += DIRS[hero.dir][0] * 4; ty += DIRS[hero.dir][1] * 4; }
    if (b.i === 3 && man(b.c, b.r, hero.c, hero.r) < 6) { tx = 1; ty = 11; }
    if (!b.scared && Math.random() < (b.i === 2 ? 0.5 : 0.2)) return o[Math.floor(Math.random() * o.length)];
    var best = o[0], bs = b.scared ? -1 : 1e9;
    o.forEach(function (d) {
      var m = man(b.c + DIRS[d][0], b.r + DIRS[d][1], tx, ty);
      if (b.scared ? m > bs : m < bs) { bs = m; best = d; }
    });
    return best;
  }

  function arrive(e, isHero) {
    e.c = wc(e.tc); e.r = e.tr; e.tc = e.c; e.p = 0;
    if (isHero) {
      var k = key(e.c, e.r);
      if (pills[k] === 1) { score += 10; delete pills[k]; snd('dot'); }
      else if (pills[k] === 2) {
        score += 50; delete pills[k]; fright = frightTime(); flashes = frightFlashes(); eatChain = 0; snd('power');
        bugs.forEach(function (b) { if (b.wait <= 0) { b.scared = true; if (b.dir && b.p > 0) { var c = b.c, r = b.r; b.c = b.tc; b.r = b.tr; b.tc = c; b.tr = r; b.p = 1 - b.p; b.dir = OPP[b.dir]; } } });
      }
      if (score > hi) hi = score;
    }
    var d;
    if (isHero && player) {
      var open = function (x) { return x && !wall(e.c + DIRS[x][0], e.r + DIRS[x][1]); };
      d = open(want) ? want : open(e.dir) ? e.dir : null;
    } else d = isHero ? heroChoose() : bugChoose(e);
    var blocked = d ? (isHero ? wall(e.c + DIRS[d][0], e.r + DIRS[d][1]) : bugWall(e, e.c + DIRS[d][0], e.r + DIRS[d][1])) : true;
    if (!blocked) {
      e.dir = d; e.tc = e.c + DIRS[d][0]; e.tr = e.r + DIRS[d][1];
      if (d === 'L' || d === 'R') e.face = d;
    } else { e.dir = null; }
  }

  function move(e, dt, isHero, speed) {
    if (!e.dir) { arrive(e, isHero); if (!e.dir) return; }
    e.p += speed * dt / 1000 / T;
    if (e.p >= 1) arrive(e, isHero);
  }

  function update(dt) {
    clock += dt;
    if (state !== 'play') {
      stateT -= dt;
      if (stateT > 0) return;
      if (state === 'ready') { state = 'play'; snd('go'); return; }
      if (state === 'dead') { lives--; if (lives <= 0) { state = 'over'; stateT = 2500; return; } placeActors(); state = 'ready'; stateT = 1400; return; }
      if (state === 'over') { if (player) { finished = true; player = false; stateT = 1e9; return; } newGame(); return; }
      if (state === 'clear') { level++; resetPills(); placeActors(); state = 'ready'; stateT = 1600; return; }
    }
    if (fright > 0) { fright -= dt; if (fright <= 0) bugs.forEach(function (b) { b.scared = false; }); }
    move(hero, dt, true, hero.speed);
    bugs.forEach(function (b) {
      if (b.wait > 0) { b.wait -= dt; return; }
      move(b, dt, false, b.scared ? b.speed * 0.6 : b.speed);
    });
    var hp = pos(hero);
    for (var i = 0; i < bugs.length; i++) {
      var b = bugs[i]; if (b.wait > 0) continue;
      var bp = pos(b);
      if (Math.abs(bp[0] - hp[0]) < 5 && Math.abs(bp[1] - hp[1]) < 5) {
        if (b.scared) {
          var pts = 200 * Math.pow(2, eatChain++); score += pts; if (score > hi) hi = score;
          pops.push({ x: bp[0], y: bp[1], t: 900, txt: String(pts) }); snd('eat');
          var nb = ent([12, 13, 15, 16][b.i], 8, b.speed); nb.i = b.i; nb.wait = 2500; nb.scared = false; nb.out = false; bugs[i] = nb;
        } else { state = 'dead'; stateT = 1500; snd('die'); return; }
      }
    }
    pops.forEach(function (p) { p.t -= dt; }); pops = pops.filter(function (p) { return p.t > 0; });
    if (!Object.keys(pills).length) { state = 'clear'; stateT = 1800; snd('clear'); }
  }

  function sprite(rows, x, y, pal, flip) {
    for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[r].length; c++) {
      var ch = rows[r][flip ? rows[r].length - 1 - c : c], col = pal[ch];
      if (col) { ctx.fillStyle = col; ctx.fillRect(x + c, y + r, 1, 1); }
    }
  }
  function text(s, x, y, col, k) {
    k = k || 1; ctx.fillStyle = col;
    for (var i = 0; i < s.length; i++) {
      var g = FONT[s[i]] || FONT[' '];
      for (var j = 0; j < 15; j++) if (g[j] === '1') ctx.fillRect(x + (i * 4 + j % 3) * k, y + Math.floor(j / 3) * k, k, k);
    }
  }
  function centreText(s, y, col, k) { k = k || 1; var w = (s.length * 4 - 1) * k; ctx.fillStyle = '#000'; ctx.fillRect((W - w) / 2 - 2, y - 2, w + 4, 5 * k + 4); text(s, Math.round((W - w) / 2), y, col, k); }
  function pad(n) { var s = String(n); while (s.length < 6) s = '0' + s; return s; }

  function draw() {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    var flashMaze = state === 'clear' && Math.floor(stateT / 200) % 2;
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      if (MAP[r][c] === '=') { ctx.fillStyle = '#f6c415'; ctx.fillRect(c * T, r * T + HUD + 3, T, 2); continue; }
      if (MAP[r][c] !== '#') continue;
      var x = c * T, y = r * T + HUD, col = flashMaze ? '#ffffff' : '#2f52ff';
      ctx.fillStyle = col; ctx.fillRect(x + 2, y + 2, 4, 4);
      if (MAP[r] && c + 1 < COLS && MAP[r][c + 1] === '#') ctx.fillRect(x + 6, y + 2, 2, 4);
      if (c > 0 && MAP[r][c - 1] === '#') ctx.fillRect(x, y + 2, 2, 4);
      if (r + 1 < ROWS && MAP[r + 1][c] === '#') ctx.fillRect(x + 2, y + 6, 4, 2);
      if (r > 0 && MAP[r - 1][c] === '#') ctx.fillRect(x + 2, y, 4, 2);
    }
    var blink = Math.floor(clock / 250) % 2;
    for (var k in pills) {
      var pc = k % COLS, pr = Math.floor(k / COLS), px = pc * T, py = pr * T + HUD;
      if (pills[k] === 1) sprite(HEART, px + 2, py + 2, { X: '#e5231b' });
      else if (blink || state !== 'play') sprite(CUP, px, py, { X: '#ffffff' });
    }
    bugs.forEach(function (b) {
      var p = pos(b), legs = Math.floor(clock / 160) % 2, pal;
      if (b.scared) {
        var late = fright < flashes * 2 * FLASH_MS && Math.floor(fright / FLASH_MS) % 2 === 0;
        pal = late ? { B: '#ffffff', A: '#ffffff', E: '#e5231b' } : { B: '#2f52ff', A: '#2f52ff', E: '#ffffff' };
      } else pal = { B: BUGCOL[b.i], A: BUGCOL[b.i], E: '#ffffff' };
      sprite(BUG[legs], Math.round(p[0]), Math.round(p[1]), pal);
    });
    if (state !== 'over' && !(state === 'dead' && Math.floor(stateT / 150) % 2)) {
      var hp = pos(hero), open = state === 'play' && hero.dir && Math.floor(clock / 120) % 2;
      sprite(open ? HERO.open : HERO.shut, Math.round(hp[0]), Math.round(hp[1]),
        { W: '#ffffff', R: '#e5231b', Y: '#f6c415', G: '#20a64a', C: '#13a9e0', K: '#000000' }, hero.face === 'L');
    }
    pops.forEach(function (p) { text(p.txt, Math.round(p.x - 2), Math.round(p.y + 1), '#13a9e0'); });
    text('SCORE ' + pad(score), 2, 1, '#ffffff');
    if (!player && Math.floor(clock / 1600) % 2) text(touchUI ? 'TAP TO PLAY' : 'QAOP TO PLAY', 92, 1, '#20a64a');
    else text('HI ' + pad(hi), 96, 1, '#f6c415');
    for (var i = 0; i < lives; i++) sprite(HEART, W - 8 - i * 7, 1, { X: '#e5231b' });
    if (state === 'ready') { centreText('BUG HUNT', HUD + 4 * T - 2, '#ffffff', 2); centreText(player ? 'PLAYER 1  READY!' : 'READY!', HUD + 11 * T + 1, '#f6c415'); }
    if (state === 'over') centreText('GAME OVER', HUD + 4 * T - 2, '#e5231b', 2);
    if (state === 'clear') centreText('LEVEL ' + (level + 1), HUD + 11 * T + 1, '#20a64a');
  }

  api = {
    W: W, H: H,
    start: function (canvas) { cv = canvas; cv.width = W; cv.height = H; ctx = cv.getContext('2d'); clock = 0; player = false; finished = false; want = null; newGame(); draw(); },
    takeControl: function () { player = true; finished = false; want = null; newGame(); state = 'ready'; stateT = 1500; },
    input: function (d) {
      if (!player || !hero) return;
      want = d;
      if (hero.dir && d === OPP[hero.dir] && hero.p > 0) {
        var c = hero.c, r = hero.r; hero.c = hero.tc; hero.r = hero.tr; hero.tc = c; hero.tr = r;
        hero.p = 1 - hero.p; hero.dir = d; if (d === 'L' || d === 'R') hero.face = d;
      }
    },
    playing: function () { return player; },
    finished: function () { return finished; },
    touch: function (on) { touchUI = on; },
    step: function (dt) { if (!ctx) return; dt = Math.min(dt, 100); while (dt > 0) { var s = Math.min(dt, 16); update(s); dt -= s; } draw(); },
    stop: function () { ctx = null; },
    debug: function () { return { score: score, lives: lives, level: level, pills: Object.keys(pills).length, state: state }; }
  };
  return api;
})();
