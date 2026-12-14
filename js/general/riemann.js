/* js/general/riemann.js
   Intellecta: Riemann sum figure (home page now, Calculus I lessons later).
   Draws f(x) = x^2 on [0, 2], with left or right rectangles and a width slider.
   At the thinnest setting the rectangles melt into the exact area. */
(function () {
  'use strict';

  var rc = document.getElementById('riem');
  if (!rc || !rc.getContext) return;

  var rx = rc.getContext('2d');
  var slider = document.getElementById('nsl');
  var rout = document.getElementById('rout');
  var wv = document.getElementById('wv');
  var nct = document.getElementById('nct');
  var buttons = document.querySelectorAll('#sides button');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var RA = 0, RB = 2, RY = 4, EXACT = 8 / 3, MAXN = 100;
  var side = 'left', ach = false, t0 = 0, prog = 0, raf = 0;

  function fx(x) { return x * x; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function tick(now) {
    prog = reduce ? 1 : Math.min(1, Math.max(0, (now - t0) / 1800));
    draw();
    if (ach && prog < 1) raf = requestAnimationFrame(tick);
  }

  function draw() {
    var r = rc.getBoundingClientRect();
    if (!r.width || !r.height) return;

    var dpr = window.devicePixelRatio || 1;
    var pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr);
    if (rc.width !== pw || rc.height !== ph) { rc.width = pw; rc.height = ph; }
    rx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var W = r.width, H = r.height, L = 46, R = 18, T = 16, B = 36;
    function X(x) { return L + (x - RA) / (RB - RA) * (W - L - R); }
    function Y(y) { return H - B - y / RY * (H - T - B); }

    rx.clearRect(0, 0, W, H);

    var n = +slider.value, dx = (RB - RA) / n, sum = 0, i, x, h;

    /* reaching the thinnest setting starts the animation; leaving it resets */
    if (n === MAXN) {
      if (!ach) {
        ach = true;
        prog = reduce ? 1 : 0;
        t0 = performance.now();
        if (!reduce) raf = requestAnimationFrame(tick);
      }
    } else {
      if (ach) cancelAnimationFrame(raf);
      ach = false;
      prog = 0;
    }
    var sweep = RA + (RB - RA) * (ach ? ease(prog) : 0);

    /* rectangles (only the part the sweep has not reached yet) */
    rx.save();
    rx.beginPath(); rx.rect(X(sweep), 0, W, H); rx.clip();
    rx.fillStyle = 'rgba(37,99,235,.6)';
    rx.strokeStyle = 'rgba(255,255,255,.75)';
    rx.lineWidth = 1;
    for (i = 0; i < n; i++) {
      x = RA + i * dx;
      h = fx(side === 'left' ? x : x + dx);
      sum += h * dx;
      rx.fillRect(X(x), Y(h), X(x + dx) - X(x), Y(0) - Y(h));
      if (n <= 50) rx.strokeRect(X(x), Y(h), X(x + dx) - X(x), Y(0) - Y(h));
    }
    rx.restore();

    /* smooth area (the part the sweep has covered) */
    if (ach) {
      rx.save();
      rx.beginPath(); rx.rect(0, 0, X(sweep), H); rx.clip();
      rx.fillStyle = 'rgba(255,215,0,.3)';
      rx.beginPath(); rx.moveTo(X(0), Y(0));
      for (i = 0; i <= 200; i++) { x = RA + (RB - RA) * i / 200; rx.lineTo(X(x), Y(fx(x))); }
      rx.lineTo(X(2), Y(0)); rx.closePath(); rx.fill();
      rx.restore();
    }

    /* axes and ticks */
    rx.strokeStyle = 'rgba(255,255,255,.5)'; rx.fillStyle = '#cbd5e1'; rx.lineWidth = 1.5;
    rx.font = '13px Inter, Arial, sans-serif';
    rx.beginPath(); rx.moveTo(X(0), Y(0)); rx.lineTo(X(2), Y(0)); rx.moveTo(X(0), Y(0)); rx.lineTo(X(0), Y(RY)); rx.stroke();
    rx.textAlign = 'center'; rx.textBaseline = 'top';
    [0, 0.5, 1, 1.5, 2].forEach(function (t) {
      rx.beginPath(); rx.moveTo(X(t), Y(0)); rx.lineTo(X(t), Y(0) + 5); rx.stroke();
      rx.fillText(String(t), X(t), Y(0) + 8);
    });
    rx.textAlign = 'right'; rx.textBaseline = 'middle';
    [0, 1, 2, 3, 4].forEach(function (t) {
      rx.beginPath(); rx.moveTo(X(0), Y(t)); rx.lineTo(X(0) - 5, Y(t)); rx.stroke();
      rx.fillText(String(t), X(0) - 9, Y(t));
    });

    /* the curve */
    rx.strokeStyle = 'gold'; rx.lineWidth = 3; rx.beginPath();
    for (i = 0; i <= 200; i++) {
      x = RA + (RB - RA) * i / 200;
      if (i) rx.lineTo(X(x), Y(fx(x))); else rx.moveTo(X(x), Y(fx(x)));
    }
    rx.stroke();
    rx.fillStyle = 'gold'; rx.textAlign = 'left'; rx.textBaseline = 'middle';
    rx.font = '600 15px Inter, Arial, sans-serif';
    rx.fillText('f(x) = x\u00B2', X(0.12), Y(3.7));

    /* banner once the sweep is nearly done */
    if (ach && prog > 0.85) {
      var fs = Math.max(14, Math.min(24, W / 42));
      rx.save();
      rx.globalAlpha = Math.min(1, (prog - 0.85) / 0.15);
      rx.fillStyle = 'gold'; rx.textAlign = 'left'; rx.textBaseline = 'middle';
      rx.font = '700 ' + fs + 'px Lato, Arial, sans-serif';
      rx.fillText('Integral achieved!', X(0.12), Y(3.15));
      rx.fillStyle = '#f8fafc';
      rx.font = '600 ' + (fs * 0.85) + 'px Inter, Arial, sans-serif';
      rx.fillText('\u222B\u2080\u00B2 x\u00B2 dx = 8/3', X(0.12), Y(3.15) + fs * 1.4);
      rx.restore();
    }

    /* readout */
    var diff = sum - EXACT, name = side === 'left' ? 'Left' : 'Right', txt;
    if (ach) {
      txt = name + ' sum: ' + sum.toFixed(4) + '. Integral achieved! As the width shrinks toward zero, the sums close in on the exact area, the integral of x\u00B2 from 0 to 2, which is 8/3 = ' + EXACT.toFixed(4) + '.';
    } else {
      txt = name + ' sum: ' + sum.toFixed(4) + '. Exact area: ' + EXACT.toFixed(4) + '. ' +
        (Math.abs(diff) < 0.00005 ? 'Matches to four decimals.' : (diff < 0 ? 'Too low by ' : 'Too high by ') + Math.abs(diff).toFixed(4) + '.');
    }
    if (rout.textContent !== txt) rout.textContent = txt;
    rout.style.color = ach ? 'gold' : '';
    wv.textContent = String(+dx.toFixed(3));
    nct.textContent = '(' + n + ' rectangle' + (n === 1 ? '' : 's') + ')';
    slider.setAttribute('aria-valuetext', 'width ' + (+dx.toFixed(3)) + ', ' + n + ' rectangles');
    rc.setAttribute('aria-label', 'Graph of f(x) = x squared from 0 to 2 with ' + n + ' ' + side + ' rectangles' + (ach ? ' blending into the exact area under the curve' : ' estimating the area under the curve'));
  }

  Array.prototype.forEach.call(buttons, function (b) {
    b.addEventListener('click', function () {
      side = b.getAttribute('data-side');
      Array.prototype.forEach.call(buttons, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      draw();
    });
  });
  slider.addEventListener('input', draw);
  if (window.ResizeObserver) new ResizeObserver(draw).observe(rc); else window.addEventListener('resize', draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
})();