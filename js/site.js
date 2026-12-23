/* Atif Aslam: night sky, chain browser, strategy lab, address type and questions. Nothing leaves the page. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = id => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = () => Math.min(devicePixelRatio || 1, 2);
  const C = { gold: '#0f7a6c', gold2: '#0b5f54', red: '#d64534', blue: '#3d5fe0', green: '#178a55', violet: '#7a4fe0', fg: '#0a1520', quiet: '#334252', dim: '#4f5d6c', line: '#d6ddd8', card: '#ffffff' };
  /* run once, the first time an element is on screen */
  const seen = (el, fn, margin = '0px 0px -12% 0px') => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) return fn();
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: margin });
    io.observe(el);
  };
  /* keep a canvas sharp at its CSS size */
  const fit = cv => { const r = cv.getBoundingClientRect(), d = DPR(); cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d); const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g, w: r.width, h: r.height }; };
  /* small seeded random numbers, so a "market" can be rebuilt */
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* =========================================================
     1. The sky: one fixed canvas behind the whole page.
        Three depths that drift with scroll and pointer,
        constellations, shooting stars, a satellite, and
        faint market words rising. Stars can be lent out:
        they fly off to become data, and come back later.
     ========================================================= */
  const hooks = {};
  const cssv = (el, v) => getComputedStyle(el).getPropertyValue(v).trim();
  const Sky = (() => {
    const cv = $('sky');
    if (!cv) return { take: () => [] };
    let g, W, H, stars = [], links = [], meteors = [], sat = null, glyphs = [];
    let mx = 0, my = 0, tx = 0, ty = 0, sy = 0, raf = 0, last = 0, nextMeteor = 2, nextSat = 5, nextGlyph = 0, hidden = false;
    const R = Math.random, rr = (a, b) => a + R() * (b - a);
    const WORDS = ['BTC/USD', 'P2TR', 'P2WPKH', 'SHA-256', 'RIPEMD-160', 'BIP84', 'bc1q…', 'σ 0.42', 'Sharpe 1.12', 'Δ +0.36%', 'β 0.87', '0x3f…a1', 'VaR 95%', 'P2PKH', 'xpub', 'DSR 0.91', '277.95 BTC', '5 sat/vB', 'walk-forward', 'secp256k1', 'p < 0.05', 'block 912,408', '+2.4σ', 'OHLC', 'drawdown −27%'];
    /* a soft glow sprite per colour, drawn with drawImage (cheap) */
    const sprite = (rgb) => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.25, `rgba(${rgb},.45)`); gr.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return c; };
    const GLOW = { w: sprite('40,55,66'), g: sprite('20,130,115') };
    const build = () => {
      ({ g, w: W, h: H } = fit(cv));
      const n = Math.round(W * H / 3600);
      stars = Array.from({ length: n }, (_, i) => {
        const bright = R() < .06;
        return { x: R() * W, y: R() * H, r: bright ? rr(1.1, 1.9) : rr(.3, 1), p: R() * 6.28, s: rr(.4, 1.5), z: bright ? .55 : [.2, .45, .8][i % 3], gold: R() < .08, bright, gone: 0, back: 0 };
      });
      links = [];
      const big = stars.filter(s => s.bright);
      for (const a of big) big.filter(b => b !== a).map(b => [b, Math.hypot(a.x - b.x, a.y - b.y)]).filter(([, d]) => d < 230).sort((p, q) => p[1] - q[1]).slice(0, 2).forEach(([b]) => { if (!links.some(([p, q]) => p === b && q === a)) links.push([a, b]); });
    };
    const pos = s => { let y = (s.y - sy * s.z * .35 + ty * s.z) % H; if (y < 0) y += H; return [s.x + tx * s.z, y]; };
    const frame = now => {
      const t = now / 1000, dt = Math.min(.05, t - (last || t)); last = t;
      tx += (mx - tx) * .05; ty += (my - ty) * .05; sy += (scrollY - sy) * .12;
      g.clearRect(0, 0, W, H);
      /* rising market words */
      if (!still && W > 700 && t > nextGlyph) { glyphs.push({ x: rr(20, W - 140), y: H + 10, vy: rr(9, 20), txt: WORDS[R() * WORDS.length | 0], life: 0, max: rr(10, 16), size: rr(10.5, 13), gold: R() < .3 }); nextGlyph = t + rr(.7, 1.5); }
      glyphs = glyphs.filter(q => (q.life += dt) < q.max);
      for (const q of glyphs) { q.y -= q.vy * dt; const k = Math.sin(Math.PI * q.life / q.max); g.fillStyle = q.gold ? `rgba(15,122,108,${.2 * k})` : `rgba(35,60,66,${.17 * k})`; g.font = `400 ${q.size}px "Geist Mono", ui-monospace, monospace`; g.fillText(q.txt, q.x, q.y); }
      /* constellation lines */
      g.lineWidth = .7;
      for (const [a, b] of links) { if (a.gone > t || b.gone > t) continue; const [ax, ay] = pos(a), [bx, by] = pos(b); if (Math.abs(ay - by) > 260) continue; g.strokeStyle = 'rgba(30,55,60,.13)'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
      /* stars */
      for (const s of stars) {
        if (s.gone > t) continue;
        const back = s.back > t - 1.5 ? Math.max(0, (t - s.back) / 1.5) : 1;
        const tw = (still ? .85 : .55 + .45 * Math.sin(t * s.s + s.p)) * back, [x, y] = pos(s);
        if (s.bright) { const k = 10 + 6 * tw; g.globalAlpha = .2 * tw; g.drawImage(s.gold ? GLOW.g : GLOW.w, x - k, y - k, 2 * k, 2 * k); g.globalAlpha = 1; }
        g.fillStyle = s.gold ? `rgba(15,110,98,${tw})` : `rgba(25,38,46,${tw * .9})`;
        g.beginPath(); g.arc(x, y, s.r, 0, 6.2832); g.fill();
      }
      if (!still) {
        if (t > nextMeteor) { const l = R() < .5; meteors.push({ x: l ? rr(-50, W * .5) : rr(W * .5, W + 50), y: rr(-30, H * .4), vx: (l ? 1 : -1) * rr(560, 880), vy: rr(170, 320), life: 0, max: rr(.7, 1.2), len: rr(110, 200) }); nextMeteor = t + rr(1.8, 4.5); }
        meteors = meteors.filter(m => (m.life += dt) < m.max);
        for (const m of meteors) {
          m.x += m.vx * dt; m.y += m.vy * dt;
          const k = Math.sin(Math.PI * m.life / m.max), sp = Math.hypot(m.vx, m.vy), ux = m.vx / sp, uy = m.vy / sp;
          const grd = g.createLinearGradient(m.x, m.y, m.x - ux * m.len, m.y - uy * m.len);
          grd.addColorStop(0, `rgba(10,95,84,${.95 * k})`); grd.addColorStop(.3, `rgba(15,122,108,${.4 * k})`); grd.addColorStop(1, 'rgba(15,122,108,0)');
          g.strokeStyle = grd; g.lineWidth = 1.7; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(m.x - ux * m.len, m.y - uy * m.len); g.stroke();
          g.globalAlpha = k; g.drawImage(GLOW.g, m.x - 9, m.y - 9, 18, 18); g.globalAlpha = 1;
        }
        if (!sat && t > nextSat) { const l = R() < .5; sat = { x: l ? -20 : W + 20, y: rr(H * .06, H * .45), vx: (l ? 1 : -1) * rr(30, 46), vy: rr(-5, 5), t: 0 }; }
        if (sat) {
          sat.x += sat.vx * dt; sat.y += sat.vy * dt; sat.t += dt;
          g.fillStyle = 'rgba(30,42,54,.9)'; g.beginPath(); g.arc(sat.x, sat.y, 1.5, 0, 6.2832); g.fill();
          g.fillStyle = 'rgba(30,42,54,.5)'; g.fillRect(sat.x - 5, sat.y - .5, 3, 1); g.fillRect(sat.x + 2, sat.y - .5, 3, 1);
          if ((sat.t * 1.3) % 1 < .12) { g.globalAlpha = .9; g.drawImage(sprite.red || (sprite.red = sprite('214,69,52')), sat.x - 7, sat.y - 7, 14, 14); g.globalAlpha = 1; }
          if (sat.x < -40 || sat.x > W + 40) { sat = null; nextSat = t + rr(12, 22); }
        }
      }
      if (!still && !hidden) raf = requestAnimationFrame(frame);
    };
    build(); raf = requestAnimationFrame(frame);
    addEventListener('pointermove', e => { mx = (e.clientX / innerWidth - .5) * -22; my = (e.clientY / innerHeight - .5) * -14; }, { passive: true });
    if (still) addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
    let rw = innerWidth, to;
    addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => { if (Math.abs(innerWidth - rw) < 2 && stars.length) { ({ g, w: W, h: H } = fit(cv)); } else { rw = innerWidth; build(); } if (still) requestAnimationFrame(frame); }, 150); });
    document.addEventListener('visibilitychange', () => { hidden = document.hidden; cancelAnimationFrame(raf); if (!hidden) { last = 0; raf = requestAnimationFrame(frame); } });
    /* lend n stars, those on screen near (cx, cy) first; they come back after a while */
    const take = (n, cx = W / 2, cy = 0) => {
      const now = performance.now() / 1000, out = [];
      const pool = stars.filter(s => s.gone < now).map(s => { const [x, y] = pos(s); return { s, x, y, d: Math.hypot(x - cx, (y - cy) * 1.4) + R() * 260 }; }).sort((a, b) => a.d - b.d);
      for (let i = 0; i < n; i++) {
        const p = pool[i];
        if (p) { p.s.gone = now + rr(5, 9); p.s.back = p.s.gone; out.push({ x: p.x, y: p.y, gold: p.s.gold }); }
        else out.push({ x: R() * W, y: R() * H * .5, gold: false });
      }
      return out;
    };
    return { take };
  })();

  /* =========================================================
     1b. The silk wave: a soft, slowly flowing ribbon behind the
         first screen (only in themes that set --wave colours)
     ========================================================= */
  (() => {
    const cv = $('wave'), root = document.documentElement;
    if (!cv || !cssv(root, '--w1')) return;
    const cols = ['--w1', '--w2', '--w3', '--w4'].map(v => cssv(root, v));
    let g, W, H, on = true, raf = 0, last = 0;
    const size = () => { const r = cv.getBoundingClientRect(); cv.width = Math.round(r.width); cv.height = Math.round(r.height); W = cv.width; H = cv.height; g = cv.getContext('2d'); };
    size();
    const blurOK = 'filter' in g;
    const grad = (a) => { const gr = g.createLinearGradient(0, H, W, 0); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); g.globalAlpha = a; return gr; };
    /* the ribbon's centre line rises from lower left to upper right and breathes */
    const mid = (x, t, j) => H * .78 - (x / W) * H * .62 + Math.sin(x * .0042 + t * .35 + j * .035) * H * .07 + Math.sin(x * .0011 - t * .22 + j * .02) * H * .1;
    const draw = now => {
      const t = now / 1000;
      if (now - last < 33 && !still) { raf = requestAnimationFrame(draw); return; }
      last = now;
      g.clearRect(0, 0, W, H);
      /* 1: a wide soft glow */
      if (blurOK) { g.filter = 'blur(38px)'; g.strokeStyle = grad(.55); g.lineWidth = H * .22; g.beginPath(); for (let x = -60; x <= W + 60; x += 30) { const y = mid(x, t, 20); x < -50 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.filter = 'none'; }
      /* 2: the silk: many fine lines that fan out and twist */
      g.strokeStyle = grad(.22); g.lineWidth = 1;
      for (let j = 0; j < 46; j++) {
        const spread = (j - 23) * (2.2 + 1.6 * Math.sin(t * .3 + j * .05));
        g.beginPath();
        for (let x = -40; x <= W + 40; x += 24) { const y = mid(x, t, j) + spread * (0.6 + 0.4 * Math.sin(x * .003 + t * .4)); x < -30 ? g.moveTo(x, y) : g.lineTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
      if (on && !still && !document.hidden) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(draw); }).observe(cv);
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (on && !document.hidden) raf = requestAnimationFrame(draw); });
    let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => { size(); requestAnimationFrame(draw); }, 150); });
  })();

  /* =========================================================
     2. Flights: a star leaves the sky, curves through the
        page and lands on a figure, which lights up as it lands
     ========================================================= */
  const fly = (() => {
    const cv = $('fly');
    if (!cv || still) return null;
    document.documentElement.classList.add('fly');
    let g, W, H, raf = 0, flights = [], flashes = [];
    const resize = () => ({ g, w: W, h: H } = fit(cv)); resize();
    addEventListener('resize', resize);
    const COL = { red: [214, 69, 52], blue: [61, 95, 224], violet: [122, 79, 224], green: [23, 138, 85], gold: [15, 122, 108], white: [30, 45, 60] };
    const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const at = (f, k, px, py) => { const ex = px + f.ox, ey = py + f.oy, cx = (f.sx + ex) / 2 + f.bx, cy = Math.min(f.sy, ey) - f.by, u = 1 - k; return [u * u * f.sx + 2 * u * k * cx + k * k * ex, u * u * f.sy + 2 * u * k * cy + k * k * ey]; };
    const frame = now => {
      g.clearRect(0, 0, W, H);
      const rects = new Map();
      const rect = el => { let r = rects.get(el); if (!r) { r = el.getBoundingClientRect(); rects.set(el, r); } return r; };
      flights = flights.filter(f => {
        const k = (now - f.t0) / f.dur;
        if (k < 0) return true;
        const r = rect(f.anchor);
        if (k >= 1) { const [x, y] = at(f, 1, r.left, r.top); flashes.push({ x, y, t0: now, c: f.c }); f.land && f.land(); return false; }
        const e = ease(k), [x, y] = at(f, e, r.left, r.top), [c0, c1, c2] = f.c;
        /* the trail: a few earlier points, fading */
        g.lineCap = 'round';
        let [lx, ly] = [x, y];
        for (let j = 1; j <= 6; j++) { const kk = Math.max(0, e - j * .022), [qx, qy] = at(f, kk, r.left, r.top); g.strokeStyle = `rgba(${c0},${c1},${c2},${.5 * (1 - j / 7)})`; g.lineWidth = f.w * (1 - j / 8); g.beginPath(); g.moveTo(lx, ly); g.lineTo(qx, qy); g.stroke(); lx = qx; ly = qy; }
        const gr = g.createRadialGradient(x, y, 0, x, y, 8 * f.w); gr.addColorStop(0, `rgba(255,255,255,.95)`); gr.addColorStop(.3, `rgba(${c0},${c1},${c2},.6)`); gr.addColorStop(1, `rgba(${c0},${c1},${c2},0)`);
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, 8 * f.w, 0, 6.2832); g.fill();
        return true;
      });
      flashes = flashes.filter(fl => {
        const k = (now - fl.t0) / 420; if (k >= 1) return false;
        g.strokeStyle = `rgba(${fl.c.join(',')},${.7 * (1 - k)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(fl.x, fl.y, 3 + 14 * k, 0, 6.2832); g.stroke();
        return true;
      });
      raf = flights.length || flashes.length ? requestAnimationFrame(frame) : 0;
    };
    /* send stars to a list of targets: { el, anchor, x, y (offset in anchor), c, land } */
    return (targets, { spread = 2.2, dur = [900, 1500], w = 1 } = {}) => {
      if (!targets.length) return;
      const a0 = targets[0].anchor.getBoundingClientRect();
      const src = Sky.take(targets.length, a0.left + a0.width / 2, Math.max(0, a0.top - 200));
      const now = performance.now();
      targets.forEach((tg, i) => {
        const s = src[i], d = dur[0] + Math.random() * (dur[1] - dur[0]);
        flights.push({ sx: s.x, sy: s.y, ox: tg.x, oy: tg.y, anchor: tg.anchor, c: COL[tg.c] || COL.white, land: tg.land, w,
          t0: now + (i / targets.length) * spread * 1000 + Math.random() * 120, dur: d, bx: (Math.random() - .5) * 240, by: 40 + Math.random() * 120 });
      });
      if (!raf) raf = requestAnimationFrame(frame);
      /* if frames stop (a hidden tab), do not leave the figure half empty */
      setTimeout(() => targets.forEach(tg => tg.land && tg.land()), spread * 1000 + dur[1] + 1500);
    };
  })();

  /* the headline decodes itself, letter by letter, from hex digits */
  const h1 = document.querySelector('.hero h1');
  if (h1 && !still) {
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    const chars = [], HEXD = '0123456789abcdef', TINT = ['', '', '', 'g', 'r', 'b'];
    const walk = node => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const ch of n.textContent) {
            if (/\s/.test(ch)) { frag.append(ch); continue; }
            const sp = document.createElement('span'); sp.className = 'ch ' + TINT[Math.random() * TINT.length | 0]; sp.textContent = ch; sp.setAttribute('aria-hidden', 'true'); frag.append(sp); chars.push(sp);
          }
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      }
    };
    walk(h1); h1.classList.add('dec');
    const t0 = performance.now(), N = chars.length;
    const due = chars.map((c, i) => 250 + i / N * 2100 + Math.random() * 380);
    let flick = 0;
    const tick = now => {
      const el = now - t0; let left = 0;
      const doFlick = now - flick > 70; if (doFlick) flick = now;
      chars.forEach((c, i) => {
        if (c.classList.contains('ok')) return;
        if (el >= due[i]) { c.classList.add('ok'); c.removeAttribute('data-s'); return; }
        left++; if (doFlick) c.dataset.s = HEXD[Math.random() * 16 | 0];
      });
      if (left) requestAnimationFrame(tick); else setTimeout(() => h1.classList.remove('dec'), 400);
    };
    requestAnimationFrame(tick);
    setTimeout(() => { chars.forEach(c => { c.classList.add('ok'); c.removeAttribute('data-s'); }); h1.classList.remove('dec'); }, 5000);
  }

  /* figures count up */
  document.querySelectorAll('[data-n]').forEach(el => seen(el, () => {
    const end = parseFloat(el.dataset.n), dp = +(el.dataset.d || 0);
    if (still) return;
    const t0 = performance.now(), dur = 1600;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = (end * e).toFixed(dp); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }));

  /* each data panel is built by stars when it comes into view */
  const centre = (el, anchor) => { const a = anchor.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - a.left + r.width / 2, r.top - a.top + r.height / 2]; };
  const lit = el => () => el.classList.add('lit');
  document.querySelectorAll('.out').forEach(o => seen(o, () => {
    o.classList.add('on');
    const T = [];
    o.querySelectorAll('.dots i').forEach(d => { const [x, y] = centre(d, o); T.push({ anchor: o, x, y, c: d.classList.contains('d-ex') ? 'red' : d.classList.contains('d-mv') ? 'blue' : 'violet', land: lit(d) }); });
    o.querySelectorAll('.checks li').forEach(li => { const a = o.getBoundingClientRect(), r = li.getBoundingClientRect(); T.push({ anchor: o, x: r.left - a.left + 5, y: r.top - a.top + r.height / 2, c: 'green', land: lit(li) }); });
    if (fly && T.length) fly(T, { spread: T.length > 100 ? 2.6 : 1.6, w: T.length > 100 ? .7 : 1 });
    else T.forEach(t => t.land());
    const bars = [...o.querySelectorAll('.bar .t i')];
    if (bars.length) {
      const go = () => bars.forEach(b => b.classList.add('lit'));
      if (fly) { const B = bars.map(b => { const a = o.getBoundingClientRect(), r = b.parentNode.getBoundingClientRect(); return { anchor: o, x: r.left - a.left + 4, y: r.top - a.top + r.height / 2, c: b.classList.contains('bg-red') ? 'red' : b.classList.contains('bg-blue') ? 'blue' : 'violet', land: lit(b) }; }); setTimeout(() => fly(B, { spread: .5, w: 1.2 }), 2600); }
      else go();
    }
    const lis = o.querySelectorAll('.pipe li');
    if (lis.length && !o.querySelector('.pipe[data-flow]')) {
      if (fly) { const P = [...lis].map(li => { const a = o.getBoundingClientRect(), r = li.getBoundingClientRect(); return { anchor: o, x: r.left - a.left + 11, y: r.top - a.top + r.height / 2, c: 'gold', land: lit(li) }; }); fly(P, { spread: 1.4, w: 1.2 }); }
      let i = 0; const go = () => { lis.forEach((l, j) => l.classList.toggle('lit', still || j === i % lis.length)); i++; };
      setTimeout(() => { go(); if (!still) setInterval(go, 650); }, fly ? 3200 : 0);
    }
  }, '0px 0px -25% 0px'));

  /* stars fall into the chain browser's mempool as new transactions */
  const cvc = $('chainCv');
  if (cvc && fly) {
    let vis = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(cvc);
    setInterval(() => {
      if (!vis || document.hidden || !hooks.pool) return;
      const r = cvc.getBoundingClientRect(), x = Math.random() * r.width, y = 26 + Math.random() * (r.height * .32 - 52);
      fly([{ anchor: cvc, x, y, c: Math.random() < .5 ? 'blue' : 'white', land: () => hooks.pool(x, y) }], { spread: 0, dur: [1100, 1700], w: .8 });
    }, 420);
  }

  /* =========================================================
     3. Chain browser: blocks, falling transactions, and the
        moment a public key becomes visible
     ========================================================= */
  const ccv = $('chainCv');
  if (ccv) {
    const PUB = '0330d54fd0dd420a6e5f8d3624f5f3482cae350f79d5f0753bf5beef9c2d91af3c';
    const HEX = '0123456789abcdef', B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    let g, W, H, pool = [], blocks = [], drops = [], height = 1, step = 0, mine = null, raf = 0, on = false, last = 0, spawn = 0, sinceBlock = 0;
    const R = Math.random;
    const BW = 118, GAP = 34;
    const newBlock = x => ({ x, h: height++, txs: [], hash: Array.from({ length: 6 }, () => HEX[R() * 16 | 0]).join(''), mine: false, spend: false });
    hooks.pool = (x, y) => { pool.push({ x, y: y, v: 6 + R() * 14, p: R() * 6.28, c: R() < .5 }); if (pool.length > W / 9) pool.shift(); };
    const layout = () => { ({ g, w: W, h: H } = fit(ccv)); pool = Array.from({ length: Math.round(W / 14) }, () => ({ x: R() * W, y: 26 + R() * (H * .32 - 52), v: 6 + R() * 14, p: R() * 6.28, c: R() < .5 }));  if (!blocks.length) { let x = W - BW - 40; while (x > -BW) { const b = newBlock(0); b.x = x; for (let i = 0; i < 14 + (R() * 10 | 0); i++) b.txs.push({ u: R(), v: R(), c: R() < .5 ? 0 : 1 }); blocks.unshift(b); x -= BW + GAP; } blocks.forEach((b, i) => b.h = i + 1); height = blocks.length + 1; } };
    const pending = () => blocks[blocks.length - 1];
    const tip = () => ({ x: W - BW - 40, y: H * .32 });
    const drop = (kind) => { const tp = tip(); drops.push({ x: tp.x - 60 + R() * (BW + 60), y: 20 + R() * 30, tx: tp.x + 10 + R() * (BW - 20), ty: tp.y + 14 + R() * (H * .5 - 24), v: 0, kind }); };
    const frame = now => {
      const t = now / 1000, dt = Math.min(.05, t - (last || t)); last = t;
      g.clearRect(0, 0, W, H);
      const top = H * .32, bh = H * .5;
      /* mempool haze along the top */
      g.fillStyle = 'rgba(61,95,224,.05)'; g.fillRect(0, 0, W, top - 18);
      g.font = '500 10.5px "Geist Mono", ui-monospace, monospace'; g.fillStyle = C.dim; g.fillText('MEMPOOL', 14, 18); g.fillText('BLOCKCHAIN →', 14, top - 6);
      for (const q of pool) { if (!still) q.x += q.v * dt; if (q.x > W + 4) q.x = -4; const y = q.y + Math.sin(t * 1.3 + q.p) * 3; g.fillStyle = q.c ? 'rgba(61,95,224,.5)' : 'rgba(30,42,54,.35)'; g.beginPath(); g.arc(q.x, y, 1.8, 0, 6.2832); g.fill(); }
      /* new transactions fall in */
      if (!still && t > spawn) { drop(0); spawn = t + .16 + R() * .25; }
      sinceBlock += dt;
      const tp = tip();
      /* every few seconds the pending block is sealed and the chain shifts left */
      if (!still && sinceBlock > 4.2) {
        sinceBlock = 0;
        blocks.push(newBlock(tp.x + BW + GAP));
      }
      const target = tp.x;
      const lastB = pending();
      const shift = lastB.x - target;
      if (shift > .5) { const d = Math.min(shift, shift * 4 * dt + .5); blocks.forEach(b => b.x -= d); }
      blocks = blocks.filter(b => b.x > -BW - 10);
      /* links between blocks */
      g.strokeStyle = 'rgba(15,122,108,.35)'; g.lineWidth = 1.2;
      for (let i = 1; i < blocks.length; i++) { const a = blocks[i - 1], b = blocks[i]; g.beginPath(); g.moveTo(a.x + BW, top + bh / 2); g.lineTo(b.x, top + bh / 2); g.stroke(); }
      /* blocks */
      for (const b of blocks) {
        const isPending = b === pending();
        g.fillStyle = isPending ? 'rgba(15,122,108,.06)' : 'rgba(0,0,0,.025)';
        g.strokeStyle = b.spend ? C.red : b.mine ? C.gold : isPending ? 'rgba(15,122,108,.55)' : C.line;
        g.lineWidth = b.mine || b.spend ? 1.8 : 1;
        if (isPending) g.setLineDash([4, 4]);
        g.beginPath(); g.roundRect ? g.roundRect(b.x, top, BW, bh, 8) : g.rect(b.x, top, BW, bh); g.fill(); g.stroke(); g.setLineDash([]);
        g.fillStyle = isPending ? C.gold : C.dim; g.font = '500 10.5px "Geist Mono", ui-monospace, monospace';
        g.fillText(isPending ? 'next block' : '#' + String(b.h).padStart(5, '0'), b.x + 8, top + 16);
        g.fillStyle = 'rgba(118,129,143,.7)'; g.fillText('000000…' + b.hash, b.x + 8, top + bh - 8);
        for (const x of b.txs) { g.fillStyle = x.c ? 'rgba(61,95,224,.55)' : 'rgba(30,42,54,.45)'; g.beginPath(); g.arc(b.x + 10 + x.u * (BW - 20), top + 26 + x.v * (bh - 46), 2.1, 0, 6.2832); g.fill(); }
        if (b.mine) { g.fillStyle = C.gold; g.beginPath(); g.arc(b.x + BW / 2, top + bh / 2, 6, 0, 6.2832); g.fill(); g.font = '500 10px "Geist Mono", ui-monospace, monospace'; g.fillText('your coins in', b.x + 18, top + bh + 16); }
        if (b.spend) { g.fillStyle = C.red; g.beginPath(); g.arc(b.x + BW / 2, top + bh / 2, 6, 0, 6.2832); g.fill(); g.fillText('key revealed', b.x + 22, top + bh + 16); g.strokeStyle = 'rgba(214,69,52,.5)'; g.beginPath(); g.arc(b.x + BW / 2, top + bh / 2, 11 + 3 * Math.sin(t * 4), 0, 6.2832); g.stroke(); }
      }
      /* falling dots */
      drops = drops.filter(d => {
        d.v += 900 * dt; d.y += d.v * dt; d.x += (d.tx - d.x) * Math.min(1, 6 * dt);
        if (d.y >= d.ty) {
          const p = pending();
          if (d.kind === 1) p.mine = true; else if (d.kind === 2) p.spend = true;
          else p.txs.push({ u: (d.x - p.x - 10) / (BW - 20), v: (d.ty - top - 26) / (bh - 46), c: R() < .5 ? 0 : 1 });
          return false;
        }
        const col = d.kind === 1 ? C.gold : d.kind === 2 ? C.red : 'rgba(30,42,54,.8)';
        g.fillStyle = col; g.beginPath(); g.arc(d.x, d.y, d.kind ? 5 : 2.1, 0, 6.2832); g.fill();
        if (d.kind) { g.strokeStyle = col; g.globalAlpha = .35; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x, d.y - 28); g.stroke(); g.globalAlpha = 1; }
        return true;
      });
      if (on && !still) raf = requestAnimationFrame(frame);
    };
    /* text that decodes itself, character by character */
    const decode = (el, text, alphabet, ms = 1100, done) => {
      if (still) { el.textContent = text; done && done(); return; }
      const t0 = performance.now();
      const tick = now => { const k = Math.min(1, (now - t0) / ms), n = Math.floor(k * text.length); el.textContent = text.slice(0, n) + Array.from({ length: text.length - n }, () => alphabet[Math.random() * alphabet.length | 0]).join(''); if (k < 1) requestAnimationFrame(tick); else done && done(); };
      requestAnimationFrame(tick);
    };
    const state = $('cbState'), pub = $('kPub'), priv = $('kPriv'), note = $('cbNote'), btns = [...document.querySelectorAll('.steps button')];
    const NOTE = note.textContent;
    const setState = (txt, cls) => { state.textContent = txt; state.className = 'state ' + (cls || ''); };
    const enable = n => btns.forEach(b => { const s = +b.dataset.step; if (s) { b.disabled = s !== n; b.classList.toggle('done', s < n || (n === 4 && s <= 3)); } });
    const reset = () => {
      step = 0; blocks.forEach(b => { b.mine = b.spend = false; });
      pub.textContent = 'hidden · only its hash is public'; priv.textContent = 'never on the blockchain · only the owner has it';
      pub.parentNode.parentNode.classList.remove('shown'); priv.parentNode.parentNode.classList.remove('shown', 'warn');
      note.textContent = NOTE; note.classList.remove('alert'); setState('no coins yet'); enable(1);
    };
    btns.forEach(b => b.addEventListener('click', () => {
      const s = +b.dataset.step;
      if (s === 0) return reset();
      if (s === 1) { drop(1); setState('exposed while spent', 's-mv'); note.textContent = 'Coins arrive. The blockchain records only the address, a hash of the public key, so the key itself is still hidden.'; enable(2); }
      if (s === 2) { drop(2); setTimeout(() => { pub.parentNode.parentNode.classList.add('shown'); decode(pub, PUB, HEX, 1200); setState('exposed now', 's-ex'); }, 500); note.textContent = 'Spending needs a signature, and the signature carries the public key. From now on anyone can read it, for good.'; enable(3); }
      if (s === 3) {
        const row = priv.parentNode.parentNode; row.classList.add('shown', 'warn');
        decode(priv, 'KyZpNDKnfs94vbrwhJneDi77V6jF64PWPF8x5cdJb8ifgg2DUc9d'.slice(0, 18) + '…', B58, 1800, () => { priv.textContent = 'could be worked out from the public key · test vector, shortened'; });
        setState('key could be derived', 's-q'); note.textContent = 'A large enough quantum computer could work back from a visible public key to the private key. None can today. That is why Keyreckon values this balance first.'; note.classList.add('alert'); enable(4);
      }
    }));
    layout(); reset();
    seen(ccv, () => { on = true; raf = requestAnimationFrame(frame); }, '0px');
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) { last = 0; raf = requestAnimationFrame(frame); } }).observe(ccv);
    if (still) requestAnimationFrame(frame);
    let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => { blocks = []; drops = []; layout(); if (still) requestAnimationFrame(frame); }, 150); });
  }

  /* =========================================================
     4. Strategy lab: price, averages, equity, heatmap, luck test
     ========================================================= */
  const pxCv = $('pxCv');
  if (pxCv) {
    const N = 1000, COST = .001, FASTS = [5, 10, 15, 20, 25, 30, 40, 50], SLOWS = [50, 75, 100, 125, 150, 200, 250];
    let seed = 7, px = [], ret = [], fast = 20, slow = 100, drawK = still ? 1 : 0, shown = false, grid = null, luck = null;
    const market = () => {
      const r = rng(seed); px = [100]; ret = [];
      let mu = .0003, vol = .012;
      for (let i = 1; i < N; i++) {
        if (i % 120 === 0) { mu = (r() - .45) * .0024; vol = .008 + r() * .014; }
        const z = Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.2832 * r());
        const x = mu + vol * z; ret.push(x); px.push(px[i - 1] * Math.exp(x));
      }
    };
    const sma = n => { const out = new Array(N).fill(null); let s = 0; for (let i = 0; i < N; i++) { s += px[i]; if (i >= n) s -= px[i - n]; if (i >= n - 1) out[i] = s / n; } return out; };
    const positions = (f, s) => { const a = sma(f), b = sma(s), pos = new Array(N).fill(0); for (let i = 1; i < N; i++) pos[i] = a[i - 1] != null && b[i - 1] != null && a[i - 1] > b[i - 1] ? 1 : 0; return { pos, a, b }; };
    const stats = pos => {
      const r = []; let eq = 100, peak = 100, dd = 0, trades = 0; const curve = [100];
      for (let i = 1; i < N; i++) { const ch = pos[i] !== pos[i - 1]; if (ch) trades++; const x = pos[i] * (Math.exp(ret[i - 1]) - 1) - (ch ? COST : 0); r.push(x); eq *= 1 + x; curve.push(eq); peak = Math.max(peak, eq); dd = Math.min(dd, eq / peak - 1); }
      const m = r.reduce((a, b) => a + b, 0) / r.length, sd = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / r.length) || 1e-9;
      return { sharpe: m / sd * Math.sqrt(252), dd, trades, end: eq, curve };
    };
    const hold = () => stats(new Array(N).fill(1).map((v, i) => i ? 1 : 0));
    const els = { fast: $('fast'), slow: $('slow'), fV: $('fV'), sV: $('sV'), mS: $('mS'), mSb: $('mSb'), mD: $('mD'), mT: $('mT'), mE: $('mE'), verdict: $('verdict') };
    const yScale = (arr, h, pad = 10) => { let lo = Infinity, hi = -Infinity; for (const v of arr) if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const sp = hi - lo || 1; return v => pad + (h - 2 * pad) * (1 - (v - lo) / sp); };
    const line = (g, arr, xs, ys, upto, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); let started = false; for (let i = 0; i < upto; i++) { if (arr[i] == null) continue; const x = xs(i), y = ys(arr[i]); if (!started) { g.moveTo(x, y); started = true; } else g.lineTo(x, y); } g.stroke(); };
    const gridLines = (g, w, h) => { g.strokeStyle = 'rgba(0,0,0,.06)'; g.lineWidth = 1; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, h * i / 4); g.lineTo(w, h * i / 4); g.stroke(); } };
    let cur = null, base = null;
    const drawPrice = () => {
      const { g, w, h } = fit(pxCv), upto = Math.max(2, Math.floor(N * drawK)), xs = i => i / (N - 1) * w, ys = yScale(px, h, 14);
      gridLines(g, w, h);
      /* shade the days in the market */
      g.fillStyle = 'rgba(23,138,85,.06)';
      for (let i = 1; i < upto; i++) if (cur.pos[i]) g.fillRect(xs(i - 1), 0, xs(1) + .6, h);
      line(g, px, xs, ys, upto, 'rgba(30,42,54,.85)', 1.1);
      line(g, cur.a, xs, ys, upto, C.gold, 1.6);
      line(g, cur.b, xs, ys, upto, C.blue, 1.6);
      for (let i = 1; i < upto; i++) if (cur.pos[i] !== cur.pos[i - 1]) {
        const x = xs(i), y = ys(px[i]), up = cur.pos[i] === 1;
        g.fillStyle = up ? C.green : C.red; g.beginPath();
        if (up) { g.moveTo(x, y + 6); g.lineTo(x - 5, y + 14); g.lineTo(x + 5, y + 14); } else { g.moveTo(x, y - 6); g.lineTo(x - 5, y - 14); g.lineTo(x + 5, y - 14); }
        g.fill();
      }
      if (drawK < 1) { const x = xs(upto - 1), y = ys(px[upto - 1]); g.fillStyle = C.gold2; g.beginPath(); g.arc(x, y, 3.2, 0, 6.2832); g.fill(); g.strokeStyle = 'rgba(255,210,122,.25)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    };
    const drawEquity = () => {
      const { g, w, h } = fit($('eqCv')), upto = Math.max(2, Math.floor(N * drawK)), xs = i => i / (N - 1) * w;
      const ys = yScale(cur.s.curve.concat(base.curve), h, 10);
      gridLines(g, w, h);
      g.strokeStyle = 'rgba(0,0,0,.2)'; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(0, ys(100)); g.lineTo(w, ys(100)); g.stroke(); g.setLineDash([]);
      line(g, base.curve, xs, ys, upto, '#9aa3a0', 1.3);
      /* fill under the strategy line */
      g.beginPath(); g.moveTo(0, h); for (let i = 0; i < upto; i++) g.lineTo(xs(i), ys(cur.s.curve[i])); g.lineTo(xs(upto - 1), h); g.closePath();
      const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, 'rgba(23,138,85,.25)'); grd.addColorStop(1, 'rgba(23,138,85,0)'); g.fillStyle = grd; g.fill();
      line(g, cur.s.curve, xs, ys, upto, C.green, 1.7);
    };
    const colour = v => { const k = Math.max(-1, Math.min(1, v / 1.2)); return k >= 0 ? `rgba(23,138,85,${.15 + .75 * k})` : `rgba(214,69,52,${.15 + .75 * -k})`; };
    const drawHeat = () => {
      const { g, w, h } = fit($('hmCv')), cw = (w - 34) / FASTS.length, ch = (h - 18) / SLOWS.length;
      g.font = '400 10px "Geist Mono", ui-monospace, monospace'; g.fillStyle = C.dim; g.textAlign = 'center';
      FASTS.forEach((f, i) => g.fillText(f, 34 + cw * i + cw / 2, h - 4));
      g.textAlign = 'right'; SLOWS.forEach((s, j) => g.fillText(s, 28, ch * j + ch / 2 + 3)); g.textAlign = 'left';
      SLOWS.forEach((s, j) => FASTS.forEach((f, i) => {
        const v = grid[j][i], x = 34 + cw * i, y = ch * j;
        g.fillStyle = v == null ? 'rgba(0,0,0,.04)' : colour(v); g.fillRect(x + 1.5, y + 1.5, cw - 3, ch - 3);
        if (f === fast && s === slow) { g.strokeStyle = C.gold2; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, cw - 2, ch - 2); }
      }));
    };
    const drawLuck = () => {
      const { g, w, h } = fit($('lkCv')), lo = -1.5, hi = 2, bins = 34, counts = new Array(bins).fill(0);
      for (const v of luck.sims) counts[Math.max(0, Math.min(bins - 1, Math.floor((v - lo) / (hi - lo) * bins)))]++;
      const mx = Math.max(...counts), bw = w / bins;
      counts.forEach((c, i) => { const bh = (h - 22) * c / mx, x = i * bw, v = lo + (i + .5) / bins * (hi - lo); g.fillStyle = v < luck.real ? 'rgba(61,95,224,.55)' : 'rgba(61,95,224,.22)'; g.fillRect(x + 1, h - 16 - bh, bw - 2, bh); });
      const xr = (luck.real - lo) / (hi - lo) * w;
      g.strokeStyle = C.gold2; g.lineWidth = 2; g.beginPath(); g.moveTo(xr, 4); g.lineTo(xr, h - 16); g.stroke();
      g.fillStyle = C.gold2; g.font = '500 10.5px "Geist Mono", ui-monospace, monospace'; g.textAlign = xr > w - 90 ? 'right' : 'left'; g.fillText(' your strategy', xr + (xr > w - 90 ? -4 : 4), 12); g.textAlign = 'left';
      g.fillStyle = C.dim; g.font = '400 10px "Geist Mono", ui-monospace, monospace'; [-1, 0, 1].forEach(v => g.fillText(v, (v - lo) / (hi - lo) * w - 3, h - 3));
    };
    const fmt = (v, d = 2) => (v >= 0 ? '' : '−') + Math.abs(v).toFixed(d);
    const compute = () => {
      cur = positions(fast, slow); cur.s = stats(cur.pos); base = hold();
      /* luck test: the same trades, shifted to 500 random start points */
      const r = rng(seed * 31 + fast * 7 + slow), sims = [];
      for (let k = 0; k < 500; k++) { const off = 1 + Math.floor(r() * (N - 2)), p = new Array(N); for (let i = 0; i < N; i++) p[i] = cur.pos[(i + off) % N]; p[0] = 0; sims.push(stats(p).sharpe); }
      luck = { sims, real: cur.s.sharpe, pct: sims.filter(v => v < cur.s.sharpe).length / sims.length };
      els.fV.textContent = fast; els.sV.textContent = slow;
      els.mS.textContent = fmt(cur.s.sharpe); els.mS.style.color = cur.s.sharpe > base.sharpe ? C.green : C.red;
      els.mSb.textContent = 'buy and hold ' + fmt(base.sharpe);
      els.mD.textContent = fmt(cur.s.dd * 100, 1) + '%'; els.mT.textContent = cur.s.trades; els.mE.textContent = cur.s.end.toFixed(0);
      const p = Math.round(luck.pct * 100);
      els.verdict.className = 'verdict ' + (p >= 95 ? 'good' : p < 70 ? 'bad' : '');
      els.verdict.innerHTML = '';
      const b = document.createElement('b'); b.textContent = `Beats ${p}% of random timings. `;
      els.verdict.append(b, p >= 95 ? 'Unusual enough to deserve a closer look, on real data and out of sample.' : p >= 70 ? 'Better than most, but not rare. Could easily be luck.' : 'Random timing does as well or better. Probably luck.');
    };
    const buildGrid = () => { grid = SLOWS.map(s => FASTS.map(f => f >= s ? null : stats(positions(f, s).pos).sharpe)); };
    const drawAll = () => { drawPrice(); drawEquity(); drawHeat(); drawLuck(); };
    const animate = () => { if (still) { drawK = 1; drawAll(); return; } drawK = 0; const t0 = performance.now(); const tick = now => { drawK = Math.min(1, (now - t0) / 2600); drawPrice(); drawEquity(); if (drawK < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
    const update = (anim) => { compute(); drawHeat(); drawLuck(); if (anim) animate(); else { drawPrice(); drawEquity(); } };
    els.fast.addEventListener('input', () => { fast = +els.fast.value; if (fast >= slow) { slow = SLOWS.find(s => s > fast); els.slow.value = slow; } update(false); });
    els.slow.addEventListener('input', () => { slow = +els.slow.value; if (fast >= slow) { fast = [...FASTS].reverse().find(f => f < slow); els.fast.value = fast; } update(false); });
    $('hmCv').addEventListener('click', e => {
      const r = e.currentTarget.getBoundingClientRect(), cw = (r.width - 34) / FASTS.length, ch = (r.height - 18) / SLOWS.length;
      const i = Math.floor((e.clientX - r.left - 34) / cw), j = Math.floor((e.clientY - r.top) / ch);
      if (i < 0 || j < 0 || i >= FASTS.length || j >= SLOWS.length || FASTS[i] >= SLOWS[j]) return;
      fast = FASTS[i]; slow = SLOWS[j]; els.fast.value = fast; els.slow.value = slow; update(false);
    });
    $('newMkt').addEventListener('click', () => { seed = (seed * 48271 + 11) % 2147483647; market(); buildGrid(); update(true); });
    market(); buildGrid(); compute(); drawK = still ? 1 : 0; drawHeat(); drawLuck(); drawPrice(); drawEquity();
    seen(pxCv, () => { shown = true; animate(); });
    let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => { if (shown || still) drawK = 1; drawAll(); }, 150); });
  }

  /* =========================================================
     4b. Living panels: the treasury, the luck machine, the desk
     ========================================================= */
  const rgbOf = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const easeIO = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  /* run a canvas loop only while its element is on screen and the tab is visible */
  const loopWhileSeen = (el, frame) => {
    let on = false, raf = 0;
    const go = () => { cancelAnimationFrame(raf); if (on && !document.hidden) raf = requestAnimationFrame(function f(t) { frame(t); raf = requestAnimationFrame(f); }); };
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { on = e.isIntersecting; go(); }, { rootMargin: '80px' }).observe(el); else { on = true; go(); }
    document.addEventListener('visibilitychange', go);
  };

  /* ---- Out 1: the treasury. A quantum scan sweeps the coins; "Move it early" sends the exposed ones to fresh addresses ---- */
  const treasury = o => {
    const box = o.querySelector('.dots.btc'), ctl = o.querySelector('.tctl');
    if (!box || !ctl || box.dataset.art) return; box.dataset.art = 1;
    const ds = [...box.children], cv = document.createElement('canvas'); cv.className = 'tcv'; cv.setAttribute('aria-hidden', 'true');
    let g, W, H, slots = [], P = [], mode = 0, k = 0, kFrom = 0, kTo = 0, kT0 = 0, scanT0 = performance.now(), auto = true, ripples = [];
    const PAD = 14;
    const layout = () => {
      ({ g, w: W, h: H } = fit(cv));
      const b = box.getBoundingClientRect();
      slots = ds.map(d => { const r = d.getBoundingClientRect(); return [r.left - b.left + r.width / 2 + PAD, r.top - b.top + r.height / 2 + PAD, r.width / 2]; });
    };
    box.append(cv); box.classList.add('art'); layout();
    const ex = ds.map((d, i) => d.classList.contains('d-ex') ? i : -1).filter(i => i >= 0), mv = ds.map((d, i) => d.classList.contains('d-mv') ? i : -1).filter(i => i >= 0), ck = ds.findIndex(d => d.classList.contains('d-ck'));
    /* where each coin sits today (a) and after moving (b): spent-type coins slide up, exposed coins fly to the end */
    P = ds.map((d, i) => ({ i, t: d.classList.contains('d-ex') ? 'ex' : d.classList.contains('d-mv') ? 'mv' : 'ck', a: i, b: i, delay: Math.random() * .45, lift: 30 + Math.random() * 70, ph: Math.random() * 6.28, scan: 0 }));
    mv.forEach((idx, j) => P[idx].b = j); ex.forEach((idx, j) => P[idx].b = mv.length + j); if (ck >= 0) P[ck].b = mv.length + ex.length;
    const bars = [...o.querySelectorAll('.bar')], redBar = bars[0], blueBar = bars[1];
    const stat = ctl.querySelector('.tstat'), btns = [...ctl.querySelectorAll('button')];
    const countTo = (el, from, to, dp) => { if (still) { el.textContent = to.toFixed(dp); return; } const t0 = performance.now(); const st = now => { const q = clamp01((now - t0) / 1400), e = easeIO(q); el.textContent = (from + (to - from) * e).toFixed(dp); if (q < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); };
    const setMode = (m, user) => {
      if (user) auto = false;
      if (m === mode) return; mode = m;
      kFrom = k; kTo = m; kT0 = performance.now();
      btns.forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === m));
      stat.classList.toggle('safe', !!m);
      stat.innerHTML = '';
      const b = document.createElement('b'); b.textContent = m ? '0 BTC' : '112.1 BTC';
      stat.append(b, m ? ' exposed now · fee about 0.00019 BTC' : ' exposed now');
      if (redBar) { redBar.querySelector('.t i').style.transform = m ? 'scaleX(0)' : ''; countTo(redBar.querySelector('b'), m ? 112.1 : 0, m ? 0 : 112.1, 1); }
      if (blueBar) { blueBar.querySelector('.t i').style.width = m ? '99.7%' : ''; const v = blueBar.querySelector('b'); countTo(v, m ? 165 : 277.1, m ? 277.1 : 165, m ? 1 : 0); }
      if (still) k = m;
    };
    btns.forEach(b => b.addEventListener('click', () => setMode(+b.dataset.m, true)));
    /* left alone, it tells the story on its own: today, then moved, then back */
    let lastSwitch = performance.now();
    const C = () => ({ red: rgbOf(cssv(o, '--red')), blue: rgbOf(cssv(o, '--blue')), violet: rgbOf(cssv(o, '--violet')), gold: rgbOf(cssv(o, '--gold')), green: rgbOf(cssv(o, '--green')) });
    let col = C();
    const frame = now => {
      const t = now / 1000;
      if (auto && !still && now - lastSwitch > (mode ? 6500 : 9000)) { lastSwitch = now; setMode(mode ? 0 : 1); }
      if (kFrom !== kTo) { const q = clamp01((now - kT0) / 2600); k = kFrom + (kTo - kFrom) * q; if (q >= 1) { k = kTo; kFrom = kTo; } }
      g.clearRect(0, 0, W, H);
      /* the quantum scan: a soft beam that sweeps the grid while coins are exposed */
      const settledToday = k < .02;
      let bx = -999;
      if (settledToday && !still) {
        const cyc = 4600, q = ((now - scanT0) % cyc) / 2600;
        if (q <= 1) {
          bx = -40 + q * (W + 80);
          const gr = g.createLinearGradient(bx - 46, 0, bx + 10, 0);
          gr.addColorStop(0, rgba(col.violet, 0)); gr.addColorStop(.75, rgba(col.violet, .16)); gr.addColorStop(1, rgba(col.gold, .55));
          g.fillStyle = gr; g.fillRect(bx - 46, 4, 56, H - 8);
          g.fillStyle = rgba(col.gold, .8); g.fillRect(bx + 9, 4, 1.2, H - 8);
          g.font = '500 9.5px "Geist Mono", ui-monospace, monospace'; g.fillStyle = rgba(col.gold, .9); g.fillText('QUANTUM SCAN', Math.min(W - 80, Math.max(4, bx - 70)), 11);
        }
      }
      for (const p of P) {
        const e = easeIO(clamp01((k * 1.45) - p.delay * (kTo ? 1 : .6)));
        const [ax, ay, r] = slots[p.a], [bx2, by] = slots[p.b];
        let x = ax + (bx2 - ax) * e, y = ay + (by - ay) * e;
        if (p.t === 'ex') y -= Math.sin(Math.PI * e) * p.lift;
        let rad = r;
        if (p.t === 'ex') {
          const c = mixc(col.red, col.blue, e);
          rad = r * (1 + (1 - e) * .07 * Math.sin(t * 2.2 + p.ph));
          if (bx > -999 && Math.abs(x - bx) < 22) { if (p.scan < now - 2000) { p.scan = now; ripples.push({ x, y, t0: now, c: col.red }); } }
          const hot = p.scan && now - p.scan < 600 ? 1 - (now - p.scan) / 600 : 0;
          if (hot) { g.fillStyle = rgba(col.red, .25 * hot); g.beginPath(); g.arc(x, y, rad * 2.4, 0, 6.2832); g.fill(); }
          if (e > 0 && e < 1) { g.strokeStyle = rgba(c, .35); g.lineWidth = rad * .45; g.beginPath(); g.moveTo(x, y); const pe = Math.max(0, e - .06); g.lineTo(ax + (bx2 - ax) * pe, ay + (by - ay) * pe - Math.sin(Math.PI * pe) * p.lift); g.stroke(); }
          g.fillStyle = rgba(c, 1 - e * .92); g.beginPath(); g.arc(x, y, rad * (1 + hot * .35), 0, 6.2832); g.fill();
          if (e > .3) { g.strokeStyle = rgba(c, e); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, rad - .9, 0, 6.2832); g.stroke(); }
        } else if (p.t === 'mv') {
          const wave = k > .98 ? .5 + .5 * Math.sin(t * 2 - (x + y) * .03) : 0;
          g.strokeStyle = rgba(mixc(col.blue, col.green, wave * .55), .85 + .15 * wave); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r - .9, 0, 6.2832); g.stroke();
        } else {
          g.setLineDash([2.5, 2.5]); g.strokeStyle = rgba(col.violet, .95); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r - .9, t, t + 6.2832); g.stroke(); g.setLineDash([]);
        }
      }
      ripples = ripples.filter(rp => { const q = (now - rp.t0) / 700; if (q >= 1) return false; g.strokeStyle = rgba(rp.c, .6 * (1 - q)); g.lineWidth = 1.2; g.beginPath(); g.arc(rp.x, rp.y, 6 + 16 * q, 0, 6.2832); g.stroke(); return true; });
    };
    if (still) { const draw = () => frame(performance.now()); btns.forEach(b => b.addEventListener('click', () => requestAnimationFrame(draw))); requestAnimationFrame(draw); }
    else loopWhileSeen(o, frame);
    let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => { layout(); col = C(); if (still) frame(performance.now()); }, 150); });
  };

  /* ---- Out 3: the luck machine. Each ball is the strategy with a random start; the gold line is the real start ---- */
  const galton = o => {
    const cv = o.querySelector('.galton'), verd = o.querySelector('.gverd');
    if (!cv) return;
    const ROWS = 11, BINS = ROWS + 1, REAL = 7; let TOTAL = 200;
    let g, W, H, balls = [], bins = [], spawned = 0, nextSpawn = 0, phase = 0, phaseT = 0, col;
    const layout = () => { ({ g, w: W, h: H } = fit(cv)); TOTAL = W < 520 ? 120 : 200; col = { blue: rgbOf(cssv(o, '--blue')), gold: rgbOf(cssv(o, '--gold')), red: rgbOf(cssv(o, '--red')), dim: rgbOf(cssv(o, '--dim')), fg: rgbOf(cssv(o, '--fg')) }; };
    layout();
    const reset = () => { balls = []; bins = new Array(BINS).fill(0); spawned = 0; phase = 0; verd.innerHTML = ''; const b = document.createElement('b'); b.textContent = 'Rerunning from random starts…'; verd.append(b); };
    reset();
    const geo = () => { const sx = W / (BINS + .6), top = 16, sy = (H * .52) / ROWS, binTop = top + ROWS * sy + 8; return { sx, top, sy, binTop, cx: W / 2, r: Math.min(3.4, sx / 9) }; };
    const pegX = (G, row, k) => G.cx + (k - row / 2) * G.sx;
    const binX = (G, b) => G.cx + (b - ROWS / 2) * G.sx;
    const stackPos = (G, b, n) => { const per = Math.max(1, Math.floor((G.sx - 4) / (G.r * 2 + 1.2))), c = n % per, rr = Math.floor(n / per); return [binX(G, b) + (c - (per - 1) / 2) * (G.r * 2 + 1.2), H - 6 - G.r - rr * (G.r * 2 + 1.1)]; };
    const pct = () => { const n = bins.reduce((a, b) => a + b, 0) || 1; let below = 0; for (let i = 0; i < REAL; i++) below += bins[i]; return Math.round((below + bins[REAL] / 2) / n * 100); };
    const frame = now => {
      const G = geo();
      g.clearRect(0, 0, W, H);
      /* pegs */
      for (let row = 0; row < ROWS; row++) for (let k2 = 0; k2 <= row; k2++) { g.fillStyle = rgba(col.dim, .55); g.beginPath(); g.arc(pegX(G, row, k2), G.top + row * G.sy, 1.6, 0, 6.2832); g.fill(); }
      /* bin walls */
      g.strokeStyle = rgba(col.dim, .25); g.lineWidth = 1;
      for (let b = 0; b <= BINS; b++) { const x = binX(G, b) - G.sx / 2; g.beginPath(); g.moveTo(x, G.binTop + 6); g.lineTo(x, H - 2); g.stroke(); }
      if (phase === 0) {
        if (now > nextSpawn && spawned < TOTAL) { balls.push({ path: Array.from({ length: ROWS }, () => Math.random() < .5 ? 0 : 1), t0: now, step: 95 + Math.random() * 30 }); spawned++; nextSpawn = now + 55; }
        if (spawned >= TOTAL && !balls.length) { phase = 1; phaseT = now; }
      }
      /* settled balls */
      const fade = phase === 3 ? 1 - clamp01((now - phaseT) / 900) : 1;
      for (let b = 0; b < BINS; b++) for (let n = 0; n < bins[b]; n++) { const [x, y] = stackPos(G, b, n); g.fillStyle = rgba(b < REAL ? col.blue : b === REAL ? col.gold : col.blue, (b > REAL ? .45 : .85) * fade); g.beginPath(); g.arc(x, y, G.r, 0, 6.2832); g.fill(); }
      /* falling balls */
      balls = balls.filter(bl => {
        const f = (now - bl.t0) / bl.step, i = Math.floor(f), fr = f - i;
        let k2 = 0; for (let j = 0; j < Math.min(i, ROWS); j++) k2 += bl.path[j];
        if (i >= ROWS) {
          const bin = k2, [sx2, sy2] = stackPos(G, bin, bins[bin]), x0 = pegX(G, ROWS - 1, k2 - bl.path[ROWS - 1]) + (bl.path[ROWS - 1] - .5) * G.sx;
          const ft = (now - bl.t0 - ROWS * bl.step) / 260;
          if (ft >= 1) { bins[bin]++; return false; }
          const y0 = G.top + ROWS * G.sy, x = x0 + (sx2 - x0) * ft, y = y0 + (sy2 - y0) * ft * ft;
          g.fillStyle = rgba(col.fg, .9); g.beginPath(); g.arc(x, y, G.r, 0, 6.2832); g.fill(); return true;
        }
        const x0 = pegX(G, i, k2), x1 = pegX(G, i + 1, k2 + bl.path[i]), y0 = G.top + i * G.sy - G.sy * .5;
        const x = x0 + (x1 - x0) * fr, y = y0 + G.sy * fr - Math.sin(Math.PI * fr) * G.sy * .45;
        g.fillStyle = rgba(col.fg, .9); g.beginPath(); g.arc(x, y, G.r, 0, 6.2832); g.fill();
        return true;
      });
      /* the real start drops in as a gold line, and the verdict follows */
      if (phase >= 1) {
        const q = phase === 1 ? clamp01((now - phaseT) / 700) : 1, x = binX(G, REAL);
        g.strokeStyle = rgba(col.gold, fade); g.lineWidth = 2; g.beginPath(); g.moveTo(x, G.binTop - 4); g.lineTo(x, G.binTop - 4 + (H - G.binTop) * easeIO(q)); g.stroke();
        g.fillStyle = rgba(col.gold, fade); g.font = '600 10.5px "Geist Mono", ui-monospace, monospace'; g.textAlign = 'center'; g.fillText('REAL START', x, G.binTop - 9); g.textAlign = 'left';
        if (phase === 1 && q >= 1) { phase = 2; phaseT = now; verd.innerHTML = ''; const b = document.createElement('b'); b.textContent = `Real timing beats ${pct()}%`; verd.append(b, ' of random timings. Under 95%, luck could explain it: not robust.'); }
      }
      if (phase === 2 && now - phaseT > 4200) { phase = 3; phaseT = now; }
      if (phase === 3 && now - phaseT > 900) reset();
      g.fillStyle = rgba(col.dim, .9); g.font = '400 10px "Geist Mono", ui-monospace, monospace';
      g.fillText('worse', 4, H - 2 - 0); g.textAlign = 'right'; g.fillText('better', W - 4, H - 2); g.textAlign = 'left';
    };
    if (still) {
      for (let n = 0; n < TOTAL; n++) { let b = 0; for (let j = 0; j < ROWS; j++) b += Math.random() < .5 ? 0 : 1; bins[b]++; }
      phase = 2; phaseT = Infinity; const draw = () => frame(performance.now()); requestAnimationFrame(draw);
      verd.innerHTML = ''; const b = document.createElement('b'); b.textContent = `Real timing beats ${pct()}%`; verd.append(b, ' of random timings. Under 95%, luck could explain it: not robust.');
    } else loopWhileSeen(cv, frame);
    let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => { layout(); if (still) frame(performance.now()); }, 150); });
  };

  /* ---- Out 4: the research desk. Quotes stream down through the seven modules and change on the way ---- */
  const desk = o => {
    const pipe = o.querySelector('.pipe[data-flow]');
    if (!pipe || pipe.dataset.on) return; pipe.dataset.on = 1;
    const lis = [...pipe.children];
    lis.forEach(li => { const s = li.querySelector('span'), stat = { 'F3': 'filters luck', 'F6': 'trims risk', 'F7': 'out of sample' }[s.textContent]; if (stat) { const b = document.createElement('b'); b.textContent = stat; s.prepend(b); } });
    pipe.classList.add('flow');
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); pipe.prepend(cv);
    let g, W, H, nodes = [], parts = [], last = 0, nextP = 0, col, lit = new Array(lis.length).fill(0);
    const layout = () => { ({ g, w: W, h: H } = fit(cv)); const c = cv.getBoundingClientRect(); nodes = lis.map(li => { const r = li.getBoundingClientRect(); return r.top - c.top + r.height / 2; }); col = { dim: rgbOf(cssv(o, '--dim')), blue: rgbOf(cssv(o, '--blue')), gold: rgbOf(cssv(o, '--gold')), red: rgbOf(cssv(o, '--red')), violet: rgbOf(cssv(o, '--violet')), green: rgbOf(cssv(o, '--green')), card: rgbOf(cssv(document.documentElement, '--bg')) }; };
    layout();
    const CX = 30;
    /* colour after passing each module: raw, data, signal, kept, combined, screened, sized, forecast */
    const stageCol = s => [col.dim, col.blue, col.gold, col.gold, col.violet, col.violet, col.green, col.green][Math.min(s, 7)];
    const frame = now => {
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      g.clearRect(0, 0, W, H);
      /* the rail */
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, rgba(col.dim, 0)); gr.addColorStop(.1, rgba(col.gold, .35)); gr.addColorStop(.9, rgba(col.green, .35)); gr.addColorStop(1, rgba(col.green, 0));
      g.strokeStyle = gr; g.lineWidth = 1; g.beginPath(); g.moveTo(CX, 0); g.lineTo(CX, H); g.stroke();
      if (now > nextP) { parts.push({ y: -4, v: 55 + Math.random() * 30, lane: (Math.random() - .5) * 2, ph: Math.random() * 6.28, s: 0, out: 0, vx: 0, x: CX, a: 1, r: 1.6 + Math.random() * .9 }); nextP = now + 60; }
      parts = parts.filter(p => {
        p.y += p.v * dt;
        while (p.s < nodes.length && p.y >= nodes[p.s]) {
          lit[p.s] = now;
          if (p.s === 2 && Math.random() < .38) { p.out = 1; p.vx = -(40 + Math.random() * 60); }
          if (p.s === 5 && Math.random() < .15) { p.out = 2; }
          p.s++;
        }
        const amp = p.s >= 4 ? 5 : 17;
        if (p.out === 1) { p.x += p.vx * dt; p.v *= .97; p.a -= dt * 1.1; }
        else if (p.out === 2) { p.a -= dt * 1.4; p.r *= .985; p.x = CX + p.lane * amp * Math.sin(now / 900 + p.ph); }
        else p.x = CX + p.lane * amp * Math.sin(now / 900 + p.ph) * (p.s >= 4 ? .6 : 1);
        if (p.a <= 0 || p.y > H + 6 || p.x < -6) return false;
        const c = p.out === 1 ? col.red : stageCol(p.s);
        g.fillStyle = rgba(c, .9 * p.a); g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.2832); g.fill();
        if (p.s >= 6 && !p.out) { g.fillStyle = rgba(c, .18 * p.a); g.beginPath(); g.arc(p.x, p.y, p.r * 3, 0, 6.2832); g.fill(); }
        return true;
      });
      /* the seven module nodes, lit as data passes */
      nodes.forEach((y, i) => {
        const hot = clamp01(1 - (now - lit[i]) / 500), c = stageCol(i + 1);
        g.fillStyle = rgba(col.card, 1); g.beginPath(); g.arc(CX, y, 7, 0, 6.2832); g.fill();
        g.strokeStyle = rgba(c, .7 + .3 * hot); g.lineWidth = 2; g.beginPath(); g.arc(CX, y, 6, 0, 6.2832); g.stroke();
        if (hot > 0) { g.fillStyle = rgba(c, .35 * hot); g.beginPath(); g.arc(CX, y, 11, 0, 6.2832); g.fill(); }
        lis[i].classList.toggle('lit', hot > .2);
      });
    };
    if (still) { const draw = () => { last = 0; for (let n = 0; n < 40; n++) frame(performance.now() + n * 16); }; requestAnimationFrame(draw); lis.forEach(l => l.classList.add('lit')); }
    else loopWhileSeen(pipe, frame);
    let to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(layout, 150); });
  };

  document.querySelectorAll('.galton').forEach(cv => galton(cv.closest('.out')));
  document.querySelectorAll('.pipe[data-flow]').forEach(p => seen(p, () => setTimeout(() => desk(p.closest('.out')), fly ? 1800 : 0)));
  document.querySelectorAll('.dots.btc').forEach(b => {
    const o = b.closest('.out');
    seen(o, () => {
      const wait = () => { if (b.querySelectorAll('i.lit').length >= b.children.length || !fly) setTimeout(() => treasury(o), fly ? 500 : 0); else setTimeout(wait, 250); };
      wait();
    }, '0px 0px -25% 0px');
  });

  /* =========================================================
     5. Address type, from the format only
     ========================================================= */
  const inp = $('addr');
  if (inp) {
    const B58 = /^[13][1-9A-HJ-NP-Za-km-z]{25,34}$/, B32 = /^bc1[02-9ac-hj-np-z]{8,87}$/;
    const show = (type, cls, stat, why) => {
      $('rType').textContent = type; $('rStat').innerHTML = '';
      const s = document.createElement('span'); s.className = 'tag ' + cls; s.append(document.createElement('i'), stat); $('rStat').append(s);
      $('rWhy').textContent = why;
    };
    const read = () => {
      const a = inp.value.trim(), l = a.toLowerCase();
      if (!a) return show('Waiting for an address', '', '—', 'Type or paste an address, or pick an example.');
      if (/^5[HJK][1-9A-HJ-NP-Za-km-z]{49}$|^[KLc][1-9A-HJ-NP-Za-km-z]{51}$|^[0-9a-fA-F]{64}$/.test(a) || /^[xyztuv]prv/i.test(a) || a.split(/\s+/).length >= 12) {
        inp.value = '';
        return show('That looks like a private key', 's-ex', 'Never share it', 'Cleared. A private key or seed phrase gives control of the coins. Nobody, including Keyreckon, ever needs it; treat it as compromised.');
      }
      if (/^(02|03)[0-9a-f]{64}$|^04[0-9a-f]{128}$/.test(l)) return show('Raw public key (P2PK)', 's-ex', 'Exposed now', 'The public key itself is on the blockchain, so a large enough quantum computer could work back to the private key.');
      if (a[0] === '1' && B58.test(a)) return show('Legacy (P2PKH)', 's-mv', 'Exposed once it has spent', 'The address shows only a hash of the public key. Spending from it reveals the key for good.');
      if (a[0] === '3' && B58.test(a)) return show('Script hash (P2SH)', 's-mv', 'Exposed once it has spent', 'Often wrapped SegWit or multisig. The script and keys stay hidden until the first spend.');
      if (B32.test(l) && l.startsWith('bc1q')) return l.length === 42
        ? show('Native SegWit (P2WPKH)', 's-mv', 'Exposed once it has spent', 'A hash of one public key. Hidden while unspent; the key appears when coins are sent.')
        : l.length === 62 ? show('SegWit script (P2WSH)', 's-mv', 'Exposed once it has spent', 'Usually multisig. The keys stay hidden until the script is used to spend.')
        : show('Not a valid SegWit length', 's-no', 'Check the address', 'Version 0 SegWit addresses are 42 or 62 characters long.');
      if (B32.test(l) && l.startsWith('bc1p') && l.length === 62) return show('Taproot (P2TR)', 's-ex', 'Exposed now', 'The address contains the public key itself, so it is visible from the moment coins arrive.');
      return show('Not recognised', 's-no', 'Check the address', 'This reads mainnet Bitcoin addresses: 1…, 3…, bc1q… and bc1p….');
    };
    inp.addEventListener('input', read);
    document.querySelectorAll('.ex button').forEach(b => b.addEventListener('click', () => { inp.value = b.dataset.a; read(); }));
  }

  /* =========================================================
     6. Question tabs
     ========================================================= */
  const tabs = [...document.querySelectorAll('.qs [role=tab]')];
  const pick = (t, focus) => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $(x.getAttribute('aria-controls')).hidden = !on; });
    $('askCount').textContent = `showing ${tabs.indexOf(t) + 1} of ${tabs.length}`;
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); pick(tabs[(i + k + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); pick(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); pick(tabs[tabs.length - 1], true); }
    });
  });
})();
