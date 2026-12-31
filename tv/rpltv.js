/* RPL TV: an old wooden TV with channels, sound, Bug Hunt and full screen.
   Needs tv/ludicrous.js, tv/bananas.js, tv/bughunt.js and tv/ludaudio.js loaded first.
   Put <div class="rpltv" data-size="compact|full"></div> in a page and load this file. */
(function () {
  var host = document.querySelector('.rpltv');
  if (!host || !window.LudicrousShow || !window.LudAudio) return;
  var compact = host.getAttribute('data-size') !== 'full';

  var css = document.createElement('style');
  css.textContent = [
    '.rpltv{display:flex;flex-direction:column;align-items:center;width:100%;color:#ddd;font:14px system-ui,sans-serif}',
    '.rpltv .set{width:100%;display:flex;flex-direction:column;align-items:center;position:relative}',
    '.rpltv .tv{position:relative;width:min(100%,860px);background:linear-gradient(#6b4423,#4a2d16);border-radius:clamp(14px,3vw,26px);padding:clamp(10px,3vw,26px);box-sizing:border-box;display:flex;gap:clamp(10px,2.4vw,22px);box-shadow:inset 0 2px 0 #8a5a30,inset 0 -3px 0 #2e1b0c,0 18px 30px rgba(0,0,0,.6)}',
    '.rpltv .tv:before{content:"";position:absolute;inset:8px;border-radius:inherit;border:2px solid rgba(255,220,170,.08);pointer-events:none}',
    '.rpltv .bezel{flex:1;min-width:0;background:#191919;border-radius:clamp(10px,2.4vw,22px);padding:clamp(8px,2vw,18px);box-shadow:inset 0 0 0 3px #2c2c2c,inset 0 6px 14px #000}',
    '.rpltv .screen{position:relative;border-radius:14%/18%;overflow:hidden;aspect-ratio:16/10;background:#000;box-shadow:0 0 0 3px #0a0a0a;touch-action:none}',
    '.rpltv .screen canvas{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated;filter:saturate(1.15) contrast(1.05) blur(.35px)}',
    '.rpltv .screen .ov{z-index:1;filter:none}',
    '.rpltv .screen:after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;z-index:2;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55) 100%)}',
    '.rpltv .screen:before{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;border-radius:inherit;background:radial-gradient(ellipse at 28% 18%,rgba(255,255,255,.13),transparent 40%)}',
    '.rpltv .side{width:clamp(48px,11%,96px);display:flex;flex-direction:column;align-items:center;gap:clamp(8px,1.8vw,16px);padding-top:6px}',
    '.rpltv .knob{width:clamp(30px,6.5vw,54px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 40% 35%,#d9d2c4,#8d867a 60%,#4b463f);box-shadow:0 3px 6px rgba(0,0,0,.6);position:relative;cursor:pointer;border:none;padding:0}',
    '.rpltv .knob:after{content:"";position:absolute;left:50%;top:10%;width:8%;height:30%;margin-left:-4%;background:#2a2520;border-radius:2px;transform-origin:50% 133%;transform:rotate(var(--r,0deg));transition:transform .25s}',
    '.rpltv .knob:focus-visible{outline:3px solid #13a9e0;outline-offset:3px}',
    '.rpltv .lab{font:600 clamp(8px,1.2vw,10px) system-ui;letter-spacing:.12em;color:#e9d3b0;text-transform:uppercase;margin-top:clamp(-10px,-1vw,-4px)}',
    '.rpltv .grille{width:80%;flex:1;min-height:40px;border-radius:8px;background:repeating-linear-gradient(0deg,#2b1a0c 0 3px,#5a3a1d 3px 6px);box-shadow:inset 0 2px 6px #000}',
    '.rpltv .badge{font:700 clamp(8px,1.3vw,11px) system-ui;color:#f6c415;background:#111;border-radius:4px;padding:3px 6px;letter-spacing:.08em}',
    '.rpltv .led{width:8px;height:8px;border-radius:50%;background:#ff3b2f;box-shadow:0 0 8px #ff3b2f}',
    '.rpltv .feet{display:flex;justify-content:space-between;width:min(82%,700px)}.rpltv .feet i{display:block;width:clamp(24px,5vw,40px);height:clamp(10px,2vw,16px);background:#2e1b0c;border-radius:0 0 8px 8px}',
    '.rpltv .ctl,.rpltv .chans{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px;max-width:860px}',
    '.rpltv button.c,.rpltv a.c{background:#2a2a30;color:#fff;border:1px solid #555;border-radius:8px;padding:6px 12px;cursor:pointer;font:13px system-ui;text-decoration:none}',
    '.rpltv button.c.on{background:#13a9e0;border-color:#13a9e0}',
    '.rpltv button.c:focus-visible,.rpltv a.c:focus-visible{outline:3px solid #13a9e0;outline-offset:2px}',
    '.rpltv .hint{margin-top:8px;color:#bba;font-size:13px;min-height:1.2em;text-align:center}',
    '.rpltv .set:fullscreen,.rpltv .set.fake{justify-content:center;background:radial-gradient(ellipse at center,#2a2219,#0e0b08 75%)}',
    '.rpltv .set.fake{position:fixed;inset:0;z-index:999}',
    '.rpltv .set:fullscreen .tv,.rpltv .set.fake .tv{width:var(--fw,860px);max-width:none}',
    '.rpltv .set:fullscreen .feet,.rpltv .set.fake .feet{width:calc(var(--fw,860px)*.82)}',
    '.rpltv .xfs{display:none;position:absolute;top:14px;right:14px;z-index:5;background:rgba(0,0,0,.55);color:#fff;border:1px solid #666;border-radius:8px;padding:6px 12px;cursor:pointer;font:13px system-ui}',
    '.rpltv .set.fake .xfs,.rpltv .set:fullscreen .xfs{display:block;opacity:.3}.rpltv .xfs:hover,.rpltv .xfs:focus-visible{opacity:1}'
  ].join('\n');
  document.head.appendChild(css);

  host.innerHTML =
    '<div class="set"><button class="xfs" type="button">Exit full screen</button>' +
    '<div class="tv"><div class="bezel"><div class="screen"><canvas class="pic"></canvas><canvas class="ov" width="160" height="100"></canvas></div></div>' +
    '<div class="side"><span class="badge">RPL</span>' +
    '<button class="knob kch" type="button" aria-label="Channel: change to the next channel" style="--r:-40deg"></button><span class="lab">Channel</span>' +
    '<button class="knob kvol" type="button" aria-label="Volume: sound on or off" style="--r:60deg"></button><span class="lab">Volume</span>' +
    '<div class="grille"></div><span class="led" aria-hidden="true"></span></div></div>' +
    '<div class="feet" aria-hidden="true"><i></i><i></i></div></div>' +
    (compact ? '' : '<div class="chans"></div>') +
    '<div class="ctl"><button class="c snd" type="button">Sound off</button><button class="c fs" type="button">Full screen</button>' +
    '<button class="c play" type="button" hidden>Play Bug Hunt</button>' + (compact ? '<a class="c" href="tv.html">All channels</a>' : '') + '</div>' +
    '<div class="hint" aria-live="polite"></div>';

  function q(s) { return host.querySelector(s); }
  var cv = q('.pic'), ov = q('.ov'), ox = ov.getContext('2d'), hint = q('.hint'), playBtn = q('.play'), set = q('.set'), scr = q('.screen');
  var L = window.LudicrousShow, B = window.BananasShow, G = window.BugHunt, A = window.LudAudio, NS = window.NewShows;
  function hush() { A.stop(); if (NS) NS.stopAudio(); }
  var END = A.LENGTH;
  var CH = [
    { n: 68, name: 'CAFFEINE', label: 'Caffeine in testing', mod: NS.Caffeine, r: [0, NS.Caffeine.LENGTH], aud: 1 },
    { n: 64, name: 'C64', label: 'C64 out now', mod: L, r: [142100, 156100], own: 1 },
    { n: 82, name: 'VECTREX', label: 'Vectrex out now', mod: L, r: [114100, 128100], own: 1 },
    { n: 88, name: 'MSX2+', label: 'MSX2+ out now', mod: L, r: [128100, 142100], own: 1 },
    { n: 6, name: 'ORIC', label: 'Oric out now', mod: L, r: [63600, 70600], own: 1 },
    { n: 9, name: 'DOSVAULT', label: 'DOSVault 1.02 out now', mod: L, r: [70600, 86100], own: 1 },
    { n: 78, name: 'ATARI 7800', label: 'Atari 7800 out now', mod: L, r: [86100, 100100], own: 1 },
    { n: 40, name: 'GX4000', label: 'GX4000 out now', mod: L, r: [100100, 114100], own: 1 },
    { n: 2, name: 'LUDICROUS', label: 'Ludicrous', mod: L, r: [0, END], own: 1 },
    { n: 3, name: 'BANANAS', label: 'Bananas', mod: B, r: [0, B.LENGTH], ban: 1 },
    { n: 4, name: 'COMING SOON', label: 'Coming soon', mod: L, r: [156100, END], own: 1 },
    { n: 5, name: 'RPL RACE', label: 'RPL Race', mod: L, r: [36600, 57600], own: 1 },
    { n: 7, name: 'COFFEE', label: 'Coffee', mod: L, r: [57600, 63600], own: 1 },
    { n: 8, name: 'BUG HUNT', label: 'Bug Hunt', mod: G, game: 1 }
  ];
  /* Happy New Year goes on air at 23:59:50 UK time on 31 December 2026, so its countdown meets midnight; on New Year's Day
     the TV switches on there (at the fireworks), and after that it is an ordinary channel */
  var NY_AT = Date.UTC(2026, 11, 31, 23, 59, 50), NY_DAY_END = Date.UTC(2027, 0, 2, 0, 0, 0);
  var NYC = { n: 27, name: 'HAPPY 2027', label: 'Happy New Year', mod: NS.NewYear, r: [0, NS.NewYear.LENGTH], aud: 1, ny: 1 };
  function nyOn() { return Date.now() >= NY_AT; }
  function nyFrom() { var since = Date.now() - NY_AT; return since < NS.NewYear.LENGTH - 500 ? Math.max(0, since) : 10000; }
  if (nyOn()) CH.unshift(NYC);
  var cur = 0, pos = 0, last = 0, sound = true, flip = 0, osdT = 0, knob = -40;
  var F = { A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'111101101101111',P:'110101110100100',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001001001','8':'111101111101111','9':'111101111001111',' ':'000000000000000' };
  function otext(s, x, y, c, k) { k = k || 1; for (var i = 0; i < s.length; i++) { var g = F[s[i]] || F[' '];
    for (var j = 0; j < 15; j++) if (g[j] === '1') { var px = x + (i * 4 + j % 3) * k, py = y + Math.floor(j / 3) * k; ox.fillStyle = '#000'; ox.fillRect(px + 1, py + 1, k, k); ox.fillStyle = c; ox.fillRect(px, py, k, k); } } }

  function music() { return window.RPLMusic; }
  function audioFor(c, from) { if (!sound || document.hidden) return; if (music()) music().quiet();
    if (c.game) { hush(); return; } if (c.aud) { A.stop(); c.mod.play(from); return; } if (c.ban) A.playBananas(from); else A.play(from); }

  function tune(i, from) {
    cur = (i + CH.length) % CH.length; var c = CH[cur]; flip = 420; osdT = 2600;
    if (from === undefined && c.ny) from = nyFrom();
    if (c.game) { cv.style.inset = 'auto'; cv.style.left = '6%'; cv.style.top = '6.25%'; cv.style.width = '88%'; cv.style.height = '87.4%'; }
    else { cv.style.inset = '0'; cv.style.width = '100%'; cv.style.height = '100%'; }
    c.mod.start(cv); if (c.r) { pos = from !== undefined ? from : c.r[0]; c.mod.seek(pos); }
    if (sound) { hush(); A.sfx('dot', false); }
    audioFor(c, c.r ? pos : 0);
    host.querySelectorAll('.chans button').forEach(function (b, k) { b.classList.toggle('on', k === cur); b.setAttribute('aria-pressed', String(k === cur)); });
    playBtn.hidden = !c.game;
    hint.textContent = c.game ? 'Press Play, or Q A O P or the arrow keys, to take control. On a phone, swipe on the screen.' : '';
    knob = (knob + 45) % 360; q('.kch').style.setProperty('--r', knob + 'deg');
  }
  function buttons() { if (compact) return; q('.chans').innerHTML = ''; CH.forEach(function (c, k) { var b = document.createElement('button'); b.type = 'button'; b.className = 'c'; b.textContent = 'CH ' + c.n + ' ' + c.label; b.onclick = function () { tune(k); }; q('.chans').appendChild(b); }); host.querySelectorAll('.chans button').forEach(function (b, k) { b.classList.toggle('on', k === cur); b.setAttribute('aria-pressed', String(k === cur)); }); }
  buttons();
  q('.kch').onclick = function () { tune(cur + 1); };

  function setSound(on) {
    sound = on; q('.snd').textContent = on ? 'Sound off' : 'Sound on';
    q('.kvol').style.setProperty('--r', on ? '60deg' : '-120deg');
    if (on) { var c = CH[cur]; audioFor(c, c.r ? pos : 0); } else hush();
  }
  q('.snd').onclick = function () { setSound(!sound); };
  q('.kvol').onclick = function () { setSound(!sound); };
  /* if the site music is switched on, the TV goes quiet */
  window.addEventListener('rplmusic-on', function () { if (sound) setSound(false); });

  G.onSound = function (n, player) { if (sound && CH[cur].game) A.sfx(n, player); };
  var woke = false;
  function wake(e) { if (woke) return; if (e && e.target && e.target.closest && e.target.closest('.tune, .trk')) return; woke = true; A.resume(); if (sound) { var c = CH[cur]; audioFor(c, c.r ? pos : 0); } }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, wake, { capture: true }); });

  playBtn.onclick = function () { if (CH[cur].game) G.takeControl(); };
  var KEYS = { q: 'U', a: 'D', o: 'L', p: 'R', ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' };
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.target.closest && e.target.closest('input,textarea,select')) return;
    var d = KEYS[e.key] || KEYS[(e.key || '').toLowerCase()];
    if (d && CH[cur].game) { e.preventDefault(); if (!G.playing()) G.takeControl(); G.input(d); return; }
    if ((e.key === 'f' || e.key === 'F') && !CH[cur].game && set.contains(document.activeElement)) { isFull() ? exitFull() : enterFull(); }
    if (e.key === 'Escape' && set.classList.contains('fake')) exitFull();
  });
  var tx = 0, ty = 0;
  scr.addEventListener('touchstart', function (e) { var t = e.touches[0]; tx = t.clientX; ty = t.clientY; if (CH[cur].game && !G.playing()) G.takeControl(); }, { passive: true });
  scr.addEventListener('touchend', function (e) { if (!CH[cur].game) return; var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; G.input(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }, { passive: true });
  scr.addEventListener('click', function () { if (CH[cur].game && !G.playing()) G.takeControl(); });

  /* full screen keeps the whole TV */
  function isFull() { return document.fullscreenElement === set || set.classList.contains('fake'); }
  function fit() { var tv = q('.tv'); set.style.removeProperty('--fw'); if (!isFull()) return;
    var r = tv.getBoundingClientRect(), ratio = (r.height + 24) / r.width, w = Math.min(window.innerWidth * 0.94, (window.innerHeight * 0.9) / ratio);
    set.style.setProperty('--fw', Math.round(w) + 'px'); }
  function sync() { q('.fs').textContent = isFull() ? 'Exit full screen' : 'Full screen'; setTimeout(fit, 30); }
  function enterFull() { var p = set.requestFullscreen ? set.requestFullscreen() : null;
    if (p && p.catch) p.catch(function () { set.classList.add('fake'); sync(); }); else if (!p) set.classList.add('fake'); sync(); }
  function exitFull() { if (document.fullscreenElement) document.exitFullscreen(); set.classList.remove('fake'); sync(); }
  q('.fs').onclick = function () { isFull() ? exitFull() : enterFull(); };
  q('.xfs').onclick = exitFull;
  scr.addEventListener('dblclick', function () { isFull() ? exitFull() : enterFull(); });
  document.addEventListener('fullscreenchange', sync);
  window.addEventListener('resize', function () { if (isFull()) fit(); });

  /* pause the sound while the tab is hidden, and pick up in time when it comes back */
  document.addEventListener('visibilitychange', function () { if (document.hidden) hush(); else if (sound) { var c = CH[cur]; audioFor(c, c.r ? pos : 0); } });

  function overlay(dt) { ox.clearRect(0, 0, 160, 100);
    if (flip > 0) { flip -= dt; for (var y = 0; y < 100; y += 2) for (var x = 0; x < 160; x += 2) { var v = Math.random() * 255 | 0; ox.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; ox.fillRect(x, y, 2, 2); } }
    if (osdT > 0 && !CH[cur].own) { osdT -= dt; otext('CH ' + CH[cur].n, 14, 82, '#20ff60', 2); } }

  /* switch on at Happy New Year from 23:59:50 on New Year's Eve to the end of New Year's Day, otherwise at Caffeine in testing */
  tune(Math.max(0, CH.findIndex(function (c) { return c.n === (nyOn() && Date.now() < NY_DAY_END ? 27 : 68); })));
  /* the TV changes channel by itself when a show ends; Bug Hunt gets a while in demo mode, and stays while someone plays */
  var onFor = 0, DEMO = 40000;
  var _tune = tune; tune = function (i, from) { onFor = 0; _tune(i, from); };
  function frame(n) { var dt = last ? Math.min(n - last, 100) : 16; last = n;
    if (CH[0] !== NYC && nyOn()) { CH.unshift(NYC); cur++; buttons(); if (Date.now() - NY_AT < 20000) tune(0); }
    var c = CH[cur];
    if (c.game) { G.step(dt); onFor += dt;
      if (G.playing()) onFor = 0;
      if (G.finished()) { G.start(cv); }
      if (onFor > DEMO) tune(cur + 1); }
    else { pos += dt; if (pos >= c.r[1]) { tune(cur + 1); } else c.mod.step(dt); }
    overlay(dt); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
})();
