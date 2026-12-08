/* Radius easter egg: "Meet Up"
 * Trigger: draw a circle anywhere on the page (mouse drag or finger).
 * Backup trigger: Konami code (↑ ↑ ↓ ↓ ← → ← → B A).
 * Add <script src="/easter-egg.js" defer></script> before </body>.
 */
(function () {
  const KONAMI = [38,38,40,40,37,39,37,39,66,65];
  const W = 480, H = 360, RING = 64, HOLD = 0.9;
  const GAIN = 18;        // connection gained per person met
  const LEAVE_COST = 8;   // connection lost when a stranger leaves unmet
  const LIVES = 3;        // phones that reach your ring cost a life
  // Paste your App Store link here to show a "Get Radius" button on the end screen.
  const APP_STORE_URL = '';
  // Stops the browser from scrolling while a finger draws. Set to false if you
  // include this script on pages that need to scroll on mobile.
  const LOCK_TOUCH_SCROLL = true;
  const TRAIL_COLOR = '#ff8c42';

  let open = false, keys = [];

  // ---- trigger 1: Konami code ----
  addEventListener('keydown', e => {
    keys.push(e.keyCode); keys = keys.slice(-KONAMI.length);
    if (keys.join() === KONAMI.join()) launch();
    if (e.key === 'Escape' && open) close();
  });

  // ---- trigger 2: draw a circle ----
  if (LOCK_TOUCH_SCROLL) document.documentElement.style.touchAction = 'none';

  let pts = null, trail = null, tctx = null;

  addEventListener('pointerdown', e => {
    if (open) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('a,button,input,textarea,select,label')) return;
    pts = [{ x: e.clientX, y: e.clientY }];
  });

  addEventListener('pointermove', e => {
    if (!pts) return;
    const last = pts[pts.length - 1];
    if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < 4) return;
    pts.push({ x: e.clientX, y: e.clientY });
    if (pts.length === 8) { // only show a trail once it's clearly a drag
      trail = document.createElement('canvas');
      trail.width = innerWidth; trail.height = innerHeight;
      trail.style.cssText = 'position:fixed;inset:0;z-index:99998;pointer-events:none;transition:opacity .4s';
      document.body.appendChild(trail);
      tctx = trail.getContext('2d');
      tctx.strokeStyle = TRAIL_COLOR; tctx.lineWidth = 4; tctx.lineCap = 'round'; tctx.lineJoin = 'round';
      tctx.beginPath(); tctx.moveTo(pts[0].x, pts[0].y);
      for (const p of pts) tctx.lineTo(p.x, p.y);
      tctx.stroke();
    } else if (tctx) {
      tctx.beginPath(); tctx.moveTo(last.x, last.y); tctx.lineTo(e.clientX, e.clientY); tctx.stroke();
    }
  });

  function endStroke() {
    if (!pts) return;
    const hit = isCircle(pts);
    pts = null;
    if (trail) {
      const t = trail; trail = null; tctx = null;
      t.style.opacity = '0';
      setTimeout(() => t.remove(), 450);
    }
    if (hit) launch();
  }
  addEventListener('pointerup', endStroke);
  addEventListener('pointercancel', endStroke);

  // Roughly round, roughly closed, big enough, and goes (nearly) all the way around.
  function isCircle(p) {
    if (p.length < 12) return false;
    let cx = 0, cy = 0;
    for (const q of p) { cx += q.x; cy += q.y; }
    cx /= p.length; cy /= p.length;
    const radii = p.map(q => Math.hypot(q.x - cx, q.y - cy));
    const mean = radii.reduce((a, b) => a + b, 0) / radii.length;
    if (mean < 40) return false;
    const sd = Math.sqrt(radii.reduce((a, r) => a + (r - mean) ** 2, 0) / radii.length);
    if (sd / mean > 0.28) return false;
    const a = p[0], b = p[p.length - 1];
    if (Math.hypot(a.x - b.x, a.y - b.y) > mean * 0.7) return false;
    let sweep = 0, prev = Math.atan2(p[0].y - cy, p[0].x - cx);
    for (let i = 1; i < p.length; i++) {
      const ang = Math.atan2(p[i].y - cy, p[i].x - cx);
      let d = ang - prev;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      sweep += d; prev = ang;
    }
    return Math.abs(sweep) >= Math.PI * 2 * 0.85;
  }

  // ---- overlay ----
  let overlay, canvas, ctx, raf, cta;
  function launch() {
    if (open) return; open = true;
    overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(8,12,24,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-family:system-ui,sans-serif;color:#e8ecf8';
    overlay.innerHTML = '<div style="font-size:15px;text-align:center;padding:0 12px">Stay close to people to meet them. Dodge the phones. Esc to leave.</div>';
    canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    canvas.style.cssText = 'max-width:92vw;max-height:66vh;border-radius:12px;background:#0f1730;touch-action:none;cursor:none';
    overlay.appendChild(canvas);
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px';
    cta = null;
    if (APP_STORE_URL) {
      cta = document.createElement('a');
      cta.href = APP_STORE_URL; cta.target = '_blank'; cta.rel = 'noopener';
      cta.textContent = 'Get Radius';
      cta.style.cssText = 'display:none;padding:8px 18px;border-radius:8px;background:#ff8c42;color:#000;font-size:14px;font-weight:600;text-decoration:none;text-shadow:none';
      row.appendChild(cta);
    }
    const btn = document.createElement('button');
    btn.textContent = 'Close';
    btn.style.cssText = 'padding:8px 18px;border:0;border-radius:8px;background:#e8ecf8;color:#0f1730;font-size:14px;cursor:pointer';
    btn.onclick = close;
    row.appendChild(btn);
    overlay.appendChild(row);
    document.body.appendChild(overlay);
    ctx = canvas.getContext('2d');
    start();
  }
  function close() {
    open = false; cancelAnimationFrame(raf); overlay.remove();
  }

  // ---- game ----
  let me, people, phones, score, meter, lives, hurt, flash, elapsed, last, over, reason, best;
  function start() {
    cancelAnimationFrame(raf);
    me = { x: W / 2, y: H / 2, tx: W / 2, ty: H / 2 };
    people = []; phones = [];
    score = 0; meter = 100; lives = LIVES; hurt = 0; flash = 0; elapsed = 0; over = false; reason = '';
    if (cta) cta.style.display = 'none';
    try { best = +localStorage.getItem('radius-egg-best') || 0; } catch (_) { best = 0; }
    const aim = e => {
      const r = canvas.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
      me.tx = (p.clientX - r.left) * (W / r.width);
      me.ty = (p.clientY - r.top) * (H / r.height);
    };
    canvas.onmousemove = aim; canvas.ontouchmove = aim; canvas.ontouchstart = aim;
    canvas.onclick = () => { if (over) start(); };
    last = performance.now(); raf = requestAnimationFrame(tick);
  }
  function edgePoint() {
    const side = (Math.random() * 4) | 0;
    return side === 0 ? { x: Math.random() * W, y: -12 }
         : side === 1 ? { x: W + 12, y: Math.random() * H }
         : side === 2 ? { x: Math.random() * W, y: H + 12 }
         :              { x: -12, y: Math.random() * H };
  }
  function spawnPerson() { // drifts in from an edge, heading toward the middle area
    const e = edgePoint(), tx = W * (.2 + Math.random() * .6), ty = H * (.2 + Math.random() * .6);
    const s = 18 + Math.random() * 22, d = Math.hypot(tx - e.x, ty - e.y) || 1;
    people.push({ x: e.x, y: e.y, vx: (tx - e.x) / d * s, vy: (ty - e.y) / d * s, hold: 0, met: 0, seen: false, gone: false });
  }
  function spawnPhone() { // aimed loosely at you; gets faster and homes harder as your score grows
    const e = edgePoint(), s = Math.min(90, 32 + score * 1.5);
    const a = Math.atan2(me.y - e.y, me.x - e.x) + (Math.random() - .5) * .8;
    phones.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, hit: 0, age: 0 });
  }
  function end(why) {
    over = true; reason = why;
    if (score > best) { best = score; try { localStorage.setItem('radius-egg-best', best); } catch (_) {} }
    if (cta) cta.style.display = 'inline-block';
  }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!over) {
      elapsed += dt;
      meter -= (5 + Math.min(score, 25) * 0.5) * dt; // drains faster as you go
      if (people.length < 7 && Math.random() < dt * 2) spawnPerson();
      if (phones.length < Math.min(1 + Math.floor(score / 4), 5) && Math.random() < dt * .6) spawnPhone();
    }
    hurt = Math.max(0, hurt - dt); flash = Math.max(0, flash - dt);
    me.x += (me.tx - me.x) * Math.min(1, dt * 10);
    me.y += (me.ty - me.y) * Math.min(1, dt * 10);

    for (const p of people) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      const inside = p.x > 0 && p.x < W && p.y > 0 && p.y < H;
      if (inside) p.seen = true;
      if (p.met) { p.met += dt; continue; }
      if (p.seen && !inside && !p.gone) { // walked away without meeting you
        p.gone = true;
        if (!over) { meter -= LEAVE_COST; flash = .35; }
      }
      const near = !p.gone && Math.hypot(p.x - me.x, p.y - me.y) < RING;
      p.hold = near ? p.hold + dt : Math.max(0, p.hold - dt * 1.5);
      if (p.hold >= HOLD && !over) { p.met = .001; score++; meter = Math.min(100, meter + GAIN); }
    }

    for (const f of phones) {
      f.age += dt;
      if (f.hit) { f.hit += dt; continue; }
      const dx = me.x - f.x, dy = me.y - f.y, d = Math.hypot(dx, dy) || 1, k = Math.min(30, score);
      f.vx += dx / d * k * dt; f.vy += dy / d * k * dt;
      const sp = Math.hypot(f.vx, f.vy), max = Math.min(100, 36 + score * 1.5);
      if (sp > max) { f.vx *= max / sp; f.vy *= max / sp; }
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (!over && hurt <= 0 && d < RING) {
        f.hit = .001; lives--; hurt = 1.2;
        if (lives <= 0) end('feed');
      }
    }

    if (!over && meter <= 0) { meter = 0; end('meter'); }
    people = people.filter(p => p.met < .6 && p.x > -40 && p.x < W + 40 && p.y > -40 && p.y < H + 40);
    phones = phones.filter(f => f.hit < .6 && f.age < 14);
    draw();
    if (open) raf = requestAnimationFrame(tick);
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of people) {
      ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, 7);
      ctx.fillStyle = p.met ? '#ff8c42' : '#8fa3d8'; ctx.fill();
      if (p.hold > 0 && !p.met) {
        ctx.beginPath(); ctx.arc(p.x, p.y, 13, -Math.PI / 2, -Math.PI / 2 + (p.hold / HOLD) * Math.PI * 2);
        ctx.strokeStyle = '#ff8c42'; ctx.lineWidth = 3; ctx.stroke();
      }
      if (p.met) {
        ctx.beginPath(); ctx.arc(p.x, p.y, 7 + p.met * 60, 0, 7);
        ctx.strokeStyle = `rgba(255,140,66,${1 - p.met / .6})`; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    for (const f of phones) { // little phones
      if (f.hit) {
        ctx.beginPath(); ctx.arc(f.x, f.y, 8 + f.hit * 60, 0, 7);
        ctx.strokeStyle = `rgba(229,72,77,${1 - f.hit / .6})`; ctx.lineWidth = 2; ctx.stroke();
        continue;
      }
      ctx.fillStyle = '#4b5563'; ctx.fillRect(f.x - 6, f.y - 9, 12, 18);
      ctx.fillStyle = '#9ca3af'; ctx.fillRect(f.x - 4, f.y - 6, 8, 11);
    }
    const flashing = hurt > 0 && Math.floor(hurt * 10) % 2 === 0;
    ctx.beginPath(); ctx.arc(me.x, me.y, RING, 0, 7);
    ctx.strokeStyle = flashing ? '#e5484d' : 'rgba(232,236,248,.45)';
    ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(me.x, me.y, 9, 0, 7); ctx.fillStyle = '#e8ecf8'; ctx.fill();

    ctx.fillStyle = '#e8ecf8'; ctx.font = '14px system-ui,sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`Met: ${score}`, 14, 24);
    for (let i = 0; i < LIVES; i++) {
      ctx.fillStyle = i < lives ? '#e5484d' : 'rgba(232,236,248,.3)';
      ctx.fillText(i < lives ? '\u2665' : '\u2661', 14 + i * 18, 46);
    }
    const bx = W - 174, bw = 160, low = meter < 25 || flash > 0;
    ctx.fillStyle = 'rgba(232,236,248,.15)'; ctx.fillRect(bx, 12, bw, 12);
    ctx.fillStyle = low ? '#e5484d' : '#ff8c42'; ctx.fillRect(bx, 12, bw * meter / 100, 12);
    ctx.textAlign = 'right'; ctx.fillStyle = '#e8ecf8'; ctx.fillText('Connection', bx - 8, 24);

    if (over) {
      ctx.fillStyle = 'rgba(15,23,48,.85)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#e8ecf8'; ctx.textAlign = 'center';
      ctx.font = '600 26px system-ui,sans-serif';
      ctx.fillText(reason === 'feed' ? 'Lost in the feed' : 'Connection ran out', W / 2, H / 2 - 22);
      ctx.font = '14px system-ui,sans-serif';
      ctx.fillText(`You met ${score} ${score === 1 ? 'person' : 'people'} in ${Math.round(elapsed)}s. Best: ${best}.`, W / 2, H / 2 + 6);
      ctx.fillText('Now try it in real life.', W / 2, H / 2 + 30);
      ctx.fillStyle = 'rgba(232,236,248,.6)';
      ctx.fillText('Click to play again.', W / 2, H / 2 + 54);
    }
  }
})();