/* Christmas snow (and a few falling pixel bananas) for Retro Port Lab. To turn it off, remove the <script src="snow.js"> line from each page. */
(function () {
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Pixel snow lying on the cards and screens */
  var cap = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="10" shape-rendering="crispEdges">' +
    '<path fill="#fff" d="M0 0h48v4H0z"/>' +
    '<path fill="#fff" d="M2 4h6v2H2zM12 4h10v3H12zM14 7h6v2h-6zM26 4h4v2h-4zM34 4h10v2H34zM36 6h6v2h-6z"/>' +
    '<path fill="#dfe9f5" d="M0 3h48v1H0zM13 6h8v1h-8zM35 5h8v1h-8z"/>' +
    '</svg>');
  var css = document.createElement('style');
  css.textContent =
    '.core::after,.tv::after,.tape::after{content:"";position:absolute;left:0;right:0;top:0;height:10px;' +
    'background:url("' + cap + '") repeat-x;background-size:48px 10px;pointer-events:none;z-index:2}' +
    '#snow{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:40}';
  document.head.appendChild(css);

  /* Santa hat on the logo */
  var logoSvg = document.querySelector('.logo svg');
  if (logoSvg) {
    var hat = document.createElement('span');
    hat.className = 'hat';
    hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML = '<svg viewBox="0 0 13 10" width="26" height="20" shape-rendering="crispEdges">' +
      '<path fill="#c41a12" d="M1 6h11v1H1zM2 5h9v1H2zM3 4h7v1H3zM4 3h6v1H4zM6 2h4v1H6zM8 1h3v1H8zM10 0h2v1h-2z"/>' +
      '<path fill="#8f120c" d="M7 5h4v1H7zM8 4h2v1H8z"/>' +
      '<path fill="#fff" d="M0 7h13v2H0zM11 0h2v2h-2z"/>' +
      '<path fill="#dfe9f5" d="M0 9h13v1H0z"/>' +
      '</svg>';
    var lw = document.createElement('span');
    lw.className = 'logowrap';
    logoSvg.parentNode.insertBefore(lw, logoSvg);
    lw.appendChild(logoSvg);
    lw.appendChild(hat);
    css.textContent += '.logowrap{position:relative;display:inline-flex;flex:none}' +
      '.logowrap .hat{position:absolute;left:11px;top:-15px;line-height:0;transform:rotate(12deg)}';
  }

  /* Falling pixel snow */
  var cv = document.createElement('canvas');
  cv.id = 'snow';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, d = 1, flakes = [], bananas = [];

  /* 8-bit banana sprite */
  var BAN = ["...........KK", "..........YK.", ".........YYY.", "........YYYO.", "......YYYYO..", "K..YYYYYYO...", ".YYYYYYOO....", "..OOOOO......"];
  var PAL = { Y: '#f6c415', O: '#c9950c', K: '#5a3d0a' };
  var spr = document.createElement('canvas'); spr.width = 13; spr.height = 8;
  (function () { var c = spr.getContext('2d'); BAN.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (PAL[row[x]]) { c.fillStyle = PAL[row[x]]; c.fillRect(x, y, 1, 1); } }); })();
  function banana(anyY) {
    var k = Math.random() < 0.5 ? 3 : 4;
    return { x: Math.random() * W, y: anyY ? Math.random() * H : -40, k: k, v: 0.5 + Math.random() * 0.5,
             a: Math.random() * 6.28, va: (Math.random() < 0.5 ? -1 : 1) * (0.01 + Math.random() * 0.02), ph: Math.random() * 6.3 };
  }

  function make(anyY) {
    var s = [2, 3, 3, 4, 4, 5][Math.floor(Math.random() * 6)];
    return { x: Math.random() * W, y: anyY ? Math.random() * H : -s * 2, s: s,
             v: 0.35 + s * 0.12 + Math.random() * 0.3, ph: Math.random() * 6.3, w: 0.4 + Math.random() * 0.8 };
  }
  function size() {
    d = window.devicePixelRatio || 1;
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    var want = Math.round(Math.min(160, W * H / 9000));
    while (flakes.length < want) flakes.push(make(true));
    flakes.length = want;
    var bw = Math.max(3, Math.min(9, Math.round(W * H / 140000)));
    while (bananas.length < bw) bananas.push(banana(true));
    bananas.length = bw;
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i], x = Math.round(f.x), y = Math.round(f.y), s = f.s;
      ctx.fillStyle = '#8ea4bd';
      ctx.fillRect(x - 1, y - 1, s + 2, s + 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, s, s);
    }
    ctx.imageSmoothingEnabled = false;
    for (var j = 0; j < bananas.length; j++) {
      var b = bananas[j];
      ctx.save(); ctx.translate(Math.round(b.x), Math.round(b.y)); ctx.rotate(Math.round(b.a / (Math.PI / 8)) * (Math.PI / 8));
      ctx.drawImage(spr, -6.5 * b.k, -4 * b.k, 13 * b.k, 8 * b.k); ctx.restore();
    }
  }
  var last = 0;
  function tick(t) {
    var dt = last ? Math.min(50, t - last) / 16.7 : 1; last = t;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt;
      f.ph += 0.02 * dt;
      f.x += Math.sin(f.ph) * f.w * 0.5 * dt;
      if (f.y > H + 6) flakes[i] = make(false);
      if (f.x < -6) f.x = W + 4; else if (f.x > W + 6) f.x = -4;
    }
    for (var j = 0; j < bananas.length; j++) {
      var b = bananas[j];
      b.y += b.v * dt; b.a += b.va * dt; b.ph += 0.015 * dt; b.x += Math.sin(b.ph) * 0.4 * dt;
      if (b.y > H + 40) bananas[j] = banana(false);
    }
    draw();
    requestAnimationFrame(tick);
  }
  size();
  window.addEventListener('resize', size);
  if (still) { draw(); } else { requestAnimationFrame(tick); }
})();
