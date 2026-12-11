/* stars.js - night sky background: many stars, soft nebula, shooting stars and Saturn in the middle.
   Self-contained: it creates its own <canvas> and styles, so no other file is needed.
   Add it at the end of index.html, just before </body>:   <script src="stars.js"></script> */

function NightSky(cv, size, CFG) {
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
  let W = 0, H = 0, DPR = 1, bg = null, pl = null, plS = 0, stars = [], shoot = null, nextShoot = 3, last = 0, t = 0;

  // offscreen canvas helper (drawn once, reused every frame)
  const off = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR);
    const x = c.getContext('2d'); x.scale(DPR, DPR);
    return [c, x];
  };

  function makeBg() {
    const [c, x] = off(W, H), M = Math.max(W, H);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#01020a'); g.addColorStop(.55, '#070d26'); g.addColorStop(1, '#120f35');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    [[.2, .25, .5, 'rgba(70,60,180,.22)'], [.85, .8, .55, 'rgba(30,110,170,.18)'], [.6, .1, .35, 'rgba(150,60,150,.10)']]
      .forEach(([a, b, r, col]) => {
        const n = x.createRadialGradient(W * a, H * b, 0, W * a, H * b, M * r);
        n.addColorStop(0, col); n.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = n; x.fillRect(0, 0, W, H);
      });
    bg = c;
  }

  function makeStars() {
    const n = Math.min(1400, Math.round(W * H / 1800 * CFG.density));
    const cols = ['#ffffff', '#ffffff', '#ffffff', '#cfe0ff', '#ffe8c8'];
    stars = Array.from({ length: n }, () => {
      const big = Math.random() < .08, r = big ? rnd(1.1, 1.8) : rnd(.35, 1);
      return { x: rnd(0, W), y: rnd(0, H), r, a: big ? rnd(.8, 1) : rnd(.3, .85), c: cols[Math.random() * cols.length | 0],
               vx: rnd(1, 4) * r, tw: rnd(.2, .7), sp: rnd(.6, 2.2), ph: rnd(0, TAU), glow: big };
    });
  }

  function makeSaturn() {
    pl = null; if (!CFG.saturn) return;
    const R = Math.max(46, Math.min(W, H) * CFG.saturnSize), S = Math.ceil(R * 5.4), a = CFG.saturnTilt, k = .28;
    const [c, x] = off(S, S); plS = S;
    x.translate(S / 2, S / 2);
    // soft golden glow around the planet
    const gl = x.createRadialGradient(0, 0, R * .9, 0, 0, R * 2.7);
    gl.addColorStop(0, 'rgba(255,214,140,.16)'); gl.addColorStop(1, 'rgba(255,214,140,0)');
    x.fillStyle = gl; x.fillRect(-S / 2, -S / 2, S, S);
    x.rotate(a);
    // rings: [inner radius, outer radius, opacity] (in planet radii); the gap between 1.95 and 2.03 is the Cassini division
    const bands = [[1.22, 1.5, .16], [1.52, 1.95, .6], [2.03, 2.28, .4], [2.31, 2.37, .15]];
    const ring = front => bands.forEach(([r0, r1, al], i) => {
      for (let r = r0 * R; r < r1 * R; r += 1.2) {
        const f = (r - r0 * R) / ((r1 - r0) * R);
        x.strokeStyle = `rgba(${220 - f * 30 | 0},${196 - f * 25 | 0},${150 - f * 20 | 0},${(al * (.75 + .25 * Math.sin(f * 17 + i * 2))).toFixed(3)})`;
        x.lineWidth = 1.4; x.beginPath();
        x.ellipse(0, 0, r, r * k, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); x.stroke();
      }
    });
    ring(false);                                   // far half of the rings, behind the planet
    x.save(); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.clip();
    const g = x.createLinearGradient(0, -R, 0, R);  // cloud bands
    ['#f3e1b4', '#d8bb84', '#ead6a6', '#c7a268', '#efdcae', '#bd985f', '#dec594', '#cbac76', '#e8d4a3']
      .forEach((col, i, A) => g.addColorStop(i / (A.length - 1), col));
    x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R);
    const lx = -.45 * R, ly = -.5 * R;              // light comes from the upper left
    const u = lx * Math.cos(a) + ly * Math.sin(a), v = -lx * Math.sin(a) + ly * Math.cos(a);
    const sh = x.createRadialGradient(u, v, R * .15, u * .3, v * .3, R * 1.25);
    sh.addColorStop(0, 'rgba(255,248,225,.3)'); sh.addColorStop(.45, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(2,4,16,.85)');
    x.fillStyle = sh; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore();
    ring(true);                                    // near half of the rings, in front of the planet
    pl = c;
  }

  function draw(dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1;
    ctx.drawImage(bg, 0, 0, W, H);
    for (const s of stars) {
      if (!reduce) { s.x += s.vx * dt; if (s.x > W + 3) s.x = -3; }
      const a = s.a * (1 - s.tw + s.tw * (.5 + .5 * Math.sin(t * s.sp + s.ph)));
      ctx.globalAlpha = a; ctx.fillStyle = s.c;
      if (s.r < .9) ctx.fillRect(s.x, s.y, s.r * 1.5, s.r * 1.5);
      else { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); }
      if (s.glow) { ctx.globalAlpha = a * .22; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 3.4, 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if (pl) ctx.drawImage(pl, W / 2 - plS / 2, H / 2 - plS / 2 + (reduce ? 0 : Math.sin(t * .4) * 3), plS, plS);
    if (shoot) {
      shoot.life += dt; shoot.x += shoot.vx * dt; shoot.y += shoot.vy * dt;
      const al = Math.max(0, 1 - shoot.life / 1.1), x2 = shoot.x - shoot.vx * .12, y2 = shoot.y - shoot.vy * .12;
      const g = ctx.createLinearGradient(shoot.x, shoot.y, x2, y2);
      g.addColorStop(0, `rgba(255,255,255,${al})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(x2, y2); ctx.stroke();
      if (shoot.life > 1.1) shoot = null;
    }
  }

  function loop(ts) {
    requestAnimationFrame(loop);
    if (ts - last < 33) return;                    // about 30 frames per second, easy on phone batteries
    const dt = Math.min((ts - last) / 1000, .1); last = ts; t = ts / 1000;
    if (CFG.shootingStars && !shoot && t > nextShoot) {
      shoot = { x: rnd(W * .1, W * .9), y: rnd(0, H * .4), vx: rnd(500, 800) * (Math.random() < .5 ? 1 : -1), vy: rnd(200, 320), life: 0 };
      nextShoot = t + rnd(6, 14);
    }
    draw(dt);
  }

  function layout() {
    [W, H] = size(); DPR = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    makeBg(); makeStars(); makeSaturn(); draw(0);
  }

  layout();
  if (!reduce && CFG.animate) requestAnimationFrame(loop);   // with "reduce motion" on, the sky stays still
  return { resize: layout };
}

(function () {
  const CFG = {
    glassUI: true,        // make cards and fields translucent so the sky shows through (false if your CSS already does it)
    density: 1,           // 1 = normal, 2 = twice as many stars
    shootingStars: true,
    saturn: true,         // the planet in the middle of the background
    saturnSize: 0.14,     // planet radius as a fraction of the smaller screen side
    saturnTilt: -0.38,    // ring tilt in radians
    animate: true
  };
  const BASE = `
    html{background:#02030a!important}
    body{background:transparent!important}
    #night-sky{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block}
    @media print{html{background:#fff!important}#night-sky{display:none}}`;
  const GLASS = `
    :root:not(#n){--bg:rgba(7,11,28,.45);--sf:rgba(14,22,50,.55);--ink:#e9eeff;--mut:#a3b2da;--ln:rgba(150,170,255,.24);--ac:#7fdcff;--acx:#03121c;--wn:#ff9d73;color-scheme:dark}
    .card,.dv,.col,.tile,.tag,#st{-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
    .bx{background:#0b1230!important}
    option{background:#0b1230;color:#e9eeff}`;

  function init() {
    const st = document.createElement('style');
    st.id = 'night-sky-style'; st.textContent = BASE + (CFG.glassUI ? GLASS : '');
    document.head.appendChild(st);
    const cv = document.createElement('canvas');
    cv.id = 'night-sky'; cv.setAttribute('aria-hidden', 'true');
    document.body.prepend(cv);
    const sky = NightSky(cv, () => [window.innerWidth, window.innerHeight], CFG);
    let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(sky.resize, 150); });
  }
  document.body ? init() : addEventListener('DOMContentLoaded', init);
})();
