/* ---------- personalization: yahan naam aur date badlo ---------- */
const CONFIG = {
  her: 'Meri Jaan',
  him: 'Tumhara Insaan',
  metDate: '2024-11-27T00:00:00',
  typeLines: [
    'Kuch kehna hai tumhe…',
    'Dil ki baat, seedhe dil se.',
    'Bas thoda sa scroll karo na? 🥺'
  ],
  noTaunts: [
    'Arre… try again 😅',
    'Button thoda sharmaya hai 🙈',
    'Nahi likha hai, matlab nahi hai 😌',
    'Yeh button kaam nahi karta 😝',
    'Pakka? Ek baar phir socho 🥺',
    'Bas Yes dabao na 🥹',
    'Dil toh tumhara bhi yahi kehta hai ♥',
    'Chalo… ab toh maan jao na 💍'
  ]
};

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- names + date ---------- */
document.querySelectorAll('[data-name="her"]').forEach(el => el.textContent = CONFIG.her);
document.querySelectorAll('[data-name="him"]').forEach(el => el.textContent = CONFIG.him);
{
  const d = new Date();
  const fmt = `${d.getDate()} · ${String(d.getMonth() + 1).padStart(2, '0')} · ${d.getFullYear()}`;
  document.querySelectorAll('[data-date]').forEach(el => el.textContent = fmt);
}

/* ---------- typewriter ---------- */
{
  const el = document.getElementById('typeText');
  const lines = CONFIG.typeLines.map(l => Array.from(l));
  let li = 0, ci = 0, deleting = false;

  const step = () => {
    const chars = lines[li];
    if (!deleting) {
      ci++;
      el.textContent = chars.slice(0, ci).join('');
      if (ci >= chars.length) { deleting = true; setTimeout(step, 2300); return; }
      setTimeout(step, 55 + Math.random() * 45);
    } else {
      ci--;
      el.textContent = chars.slice(0, ci).join('');
      if (ci <= 0) { deleting = false; li = (li + 1) % lines.length; setTimeout(step, 480); return; }
      setTimeout(step, 26);
    }
  };
  step();
}

/* ---------- reveal on scroll ---------- */
const revealIO = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
  }
}, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.reveal').forEach(el => revealIO.observe(el));

/* ---------- section dots + progress ---------- */
const sections = Array.from(document.querySelectorAll('main .scene'));
{
  const nav = document.querySelector('.dots');
  sections.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dot';
    b.setAttribute('aria-label', `Section ${i + 1}`);
    b.addEventListener('click', () => s.scrollIntoView({ behavior: 'smooth' }));
    nav.appendChild(b);
  });
  const dots = Array.from(nav.children);
  const dotsIO = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const i = sections.indexOf(e.target);
      dots.forEach((d, j) => d.classList.toggle('on', j === i));
    });
  }, { threshold: 0.5 });
  sections.forEach(s => dotsIO.observe(s));
}

{
  const bar = document.querySelector('.progress i');
  const onScroll = () => {
    const el = document.documentElement;
    const max = el.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (el.scrollTop / max) * 100 : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- counter ---------- */
{
  const t0 = new Date(CONFIG.metDate).getTime();
  const days = document.getElementById('cDays');
  const hrs = document.getElementById('cHours');
  const mins = document.getElementById('cMins');
  const secs = document.getElementById('cSecs');
  if (!Number.isNaN(t0) && days) {
    const tick = () => {
      const diff = Math.max(0, Date.now() - t0);
      days.textContent = Math.floor(diff / 864e5);
      hrs.textContent = String(Math.floor(diff / 36e5) % 24).padStart(2, '0');
      mins.textContent = String(Math.floor(diff / 6e4) % 60).padStart(2, '0');
      secs.textContent = String(Math.floor(diff / 1e3) % 60).padStart(2, '0');
    };
    tick();
    setInterval(tick, 1000);
  }
}

/* ---------- aurora parallax ---------- */
{
  const au = document.querySelector('.aurora');
  let raf = null, mx = 0, my = 0;
  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
    if (!raf) raf = requestAnimationFrame(() => {
      au.style.transform = `translate(${(-mx * 32).toFixed(1)}px, ${(-my * 24).toFixed(1)}px)`;
      raf = null;
    });
  }, { passive: true });
}

/* ---------- tilt ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      if (!el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = 'transform .12s linear, box-shadow .35s ease';
      el.style.transform = `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform .5s ease';
      el.style.transform = '';
    });
  });
}

/* ================= canvas magic ================= */
const canvas = document.getElementById('fx');
const ctx = canvas.getContext('2d');
const heartPath = new Path2D('M23.6,0c-3.4,0-6.3,2.7-7.6,5.6C14.7,2.7,11.8,0,8.4,0C3.8,0,0,3.8,0,8.4c0,9.4,9.5,11.9,16,21.2c6.1-9.3,16-12.1,16-21.2C32,3.8,28.2,0,23.6,0z');

let W = 0, H = 0;
const stars = [];
const petals = [];
const floaters = [];
const bursts = [];
const PETAL_COLORS = ['rgba(255,143,171,.5)', 'rgba(255,77,125,.42)', 'rgba(255,194,209,.45)', 'rgba(255,214,165,.38)'];
const PARTY = ['#ff4d7d', '#ff8fab', '#ffc2d1', '#ffd6a5', '#8b5cf6', '#ffffff'];
const SPARKS = ['#ffd6a5', '#ffffff', '#ff8fab', '#ffc2d1'];

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function resize() {
  W = innerWidth;
  H = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  seed();
}

function seed() {
  stars.length = 0; petals.length = 0; floaters.length = 0;
  const starCount = RM ? 40 : Math.min(170, Math.round((W * H) / 14000));
  for (let i = 0; i < starCount; i++) {
    stars.push({ x: Math.random() * W, y: Math.random() * H, r: rnd(0.4, 1.6), ph: rnd(0, 6.28), sp: rnd(0.4, 1.6) });
  }
  const petalCount = RM ? 5 : (W < 640 ? 13 : 22);
  for (let i = 0; i < petalCount; i++) petals.push(newPetal(true));
  const heartCount = RM ? 0 : (W < 640 ? 4 : 6);
  for (let i = 0; i < heartCount; i++) floaters.push(newFloater(true));
}

function newPetal(anywhere) {
  return {
    x: Math.random() * W,
    y: anywhere ? Math.random() * H : -30,
    s: rnd(3.5, 9),
    vy: rnd(18, 42) / 60,
    rot: rnd(0, 6.28),
    spin: rnd(-2, 2) / 60,
    ph: rnd(0, 6.28),
    sway: rnd(0.4, 1.4),
    alpha: rnd(0.4, 1),
    color: pick(PETAL_COLORS)
  };
}
function newFloater(anywhere) {
  return {
    x: Math.random() * W,
    y: anywhere ? Math.random() * H : H + 40,
    s: rnd(0.5, 1.2),
    vy: rnd(14, 30) / 60,
    ph: rnd(0, 6.28),
    sway: rnd(0.5, 1.5),
    alpha: rnd(0.15, 0.4)
  };
}

function drawPetal(p, k) {
  ctx.save();
  ctx.globalAlpha = p.alpha * 0.85;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.beginPath();
  ctx.moveTo(0, -p.s);
  ctx.bezierCurveTo(p.s * 0.95, -p.s * 0.45, p.s * 0.7, p.s * 0.65, 0, p.s);
  ctx.bezierCurveTo(-p.s * 0.7, p.s * 0.65, -p.s * 0.95, -p.s * 0.45, 0, -p.s);
  ctx.fillStyle = p.color;
  ctx.fill();
  ctx.restore();
}

function drawHeart(x, y, size, color, rot, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(rot || 0);
  const s = size / 32;
  ctx.scale(s, s);
  ctx.translate(-16, -14.8);
  ctx.fillStyle = color;
  ctx.fill(heartPath);
  ctx.restore();
}

function spawnBurst(x, y, count, type) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = rnd(40, 300);
    const t = type === 'mixed' ? (Math.random() < 0.55 ? 'heart' : Math.random() < 0.6 ? 'confetti' : 'spark') : type;
    const life = t === 'confetti' ? rnd(1.8, 3.2) : rnd(1.2, 2.6);
    bursts.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 60,
      g: t === 'spark' ? 60 : 240,
      drag: t === 'spark' ? 1.8 : 0.9,
      life, max: life,
      size: t === 'heart' ? rnd(7, 20) : t === 'confetti' ? rnd(4, 9) : rnd(1.5, 4),
      color: t === 'spark' ? pick(SPARKS) : pick(PARTY),
      rot: rnd(0, 6.28),
      spin: rnd(-8, 8),
      type: t
    });
  }
  if (bursts.length > 1100) bursts.splice(0, bursts.length - 1100);
}

function rainHeart() {
  const life = rnd(3.4, 5);
  bursts.push({
    x: Math.random() * W, y: -30,
    vx: rnd(-30, 30), vy: rnd(120, 260),
    g: 90, drag: 0.2,
    life, max: life,
    size: rnd(11, 30),
    color: pick(['#ff4d7d', '#ff8fab', '#ffc2d1', '#ffd6a5']),
    rot: rnd(0, 6.28), spin: rnd(-3, 3),
    type: 'heart'
  });
}

let last = performance.now(), t = 0;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  t += dt;
  const k = dt * 60;

  ctx.clearRect(0, 0, W, H);

  for (const s of stars) {
    const a = RM ? 0.5 : 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6ef';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.2832);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const f of floaters) {
    f.y -= f.vy * k;
    if (f.y < -40) Object.assign(f, newFloater(false));
    const x = f.x + Math.sin(t * f.sway + f.ph) * 22;
    drawHeart(x, f.y, f.s * 30, '#ff8fab', Math.sin(t * f.sway + f.ph) * 0.25, f.alpha);
  }

  for (const p of petals) {
    p.y += p.vy * k;
    p.rot += p.spin * k;
    p.x += Math.sin(t * p.sway + p.ph) * 0.25 * k;
    if (p.y > H + 40) Object.assign(p, newPetal(false));
    drawPetal(p, k);
  }

  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.life -= dt;
    if (b.life <= 0) { bursts.splice(i, 1); continue; }
    b.vy += b.g * dt;
    b.vx *= Math.max(0, 1 - b.drag * dt);
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += b.spin * dt;
    const a = Math.min(1, b.life / b.max * 1.6);
    if (b.type === 'heart') drawHeart(b.x, b.y, b.size, b.color, b.rot * 0.4, a);
    else if (b.type === 'spark') {
      ctx.globalAlpha = a;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size * (0.5 + a * 0.8), 0, 6.2832);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size * 0.6);
      ctx.restore();
    }
  }

  requestAnimationFrame(frame);
}

resize();
addEventListener('resize', () => { resize(); });
requestAnimationFrame(frame);

/* ---------- music (procedural, no files needed) ---------- */
const music = (() => {
  let ac = null, master = null, delay = null, playing = false, barTimer = null, bar = 0;
  const CHORDS = [
    [220.00, 261.63, 329.63],
    [174.61, 220.00, 261.63],
    [196.00, 246.94, 293.66],
    [164.81, 207.65, 246.94]
  ];

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0.0001;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 5400;
    lp.Q.value = 0.4;
    master.connect(lp);
    lp.connect(ac.destination);

    delay = ac.createDelay(1);
    delay.delayTime.value = 0.42;
    const fb = ac.createGain();
    fb.gain.value = 0.3;
    const wet = ac.createGain();
    wet.gain.value = 0.22;
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    wet.connect(master);
    return true;
  }

  function playBar() {
    if (!ac || !playing) return;
    const now = ac.currentTime + 0.06;
    const chord = CHORDS[bar % CHORDS.length];

    chord.forEach((f, i) => {
      const o = ac.createOscillator();
      o.type = 'triangle';
      o.frequency.value = f / 2;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.045 : 0.03, now + 1.4);
      g.gain.linearRampToValueAtTime(0.0001, now + 4.3);
      o.connect(g);
      g.connect(master);
      o.start(now);
      o.stop(now + 4.5);
    });

    [0, 1, 2, 1, 0, 2, 1, 2].forEach((idx, i) => {
      const at = now + i * 0.5;
      const f = chord[idx] * 2 * ((i === 3 || i === 7) ? 1.5 : 1);
      const o = ac.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.055, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.95);
      o.connect(g);
      g.connect(master);
      g.connect(delay);
      o.start(at);
      o.stop(at + 1.05);
    });

    bar++;
    barTimer = setTimeout(playBar, 4000);
  }

  const btn = document.getElementById('musicBtn');
  const label = btn.querySelector('.music-state');
  function ui() {
    btn.classList.toggle('playing', playing);
    btn.setAttribute('aria-pressed', String(playing));
    label.textContent = playing ? 'sound on' : 'sound off';
    btn.setAttribute('aria-label', playing ? 'Music band karo' : 'Music on karo');
  }

  function start() {
    try {
      if (!ac && !build()) return false;
      if (ac.state === 'suspended') ac.resume();
      if (playing) return true;
      playing = true;
      bar = 0;
      master.gain.cancelScheduledValues(ac.currentTime);
      master.gain.setTargetAtTime(0.5, ac.currentTime, 0.7);
      playBar();
      ui();
      return true;
    } catch (err) {
      return false;
    }
  }

  function stop() {
    if (!ac || !playing) return;
    playing = false;
    clearTimeout(barTimer);
    barTimer = null;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.25);
    ui();
  }

  btn.addEventListener('click', () => { playing ? stop() : start(); });
  return { start, stop, isPlaying: () => playing };
})();

/* ---------- start + interactions ---------- */
document.getElementById('startBtn').addEventListener('click', () => {
  music.start();
  document.getElementById('letter').scrollIntoView({ behavior: 'smooth' });
});

addEventListener('pointerdown', e => {
  if (e.target.closest('button, a, input, textarea, select')) return;
  spawnBurst(e.clientX, e.clientY, 5, 'heart');
}, { passive: true });

/* ---------- No button dodge ---------- */
{
  const noBtn = document.getElementById('noBtn');
  const yesBtn = document.getElementById('yesBtn');
  const tease = document.getElementById('tease');
  let dodges = 0;

  const dodge = () => {
    dodges++;
    const maxX = Math.min(150, innerWidth * 0.2);
    const maxY = Math.min(96, innerHeight * 0.1);
    const dx = (Math.random() * 2 - 1) * maxX;
    const dy = (Math.random() * 2 - 1) * maxY;
    noBtn.style.transform = `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) scale(${Math.max(0.35, 1 - dodges * 0.09)})`;
    noBtn.style.opacity = String(Math.max(0.25, 1 - dodges * 0.08));
    yesBtn.style.transform = `scale(${Math.min(1.28, 1 + dodges * 0.045)})`;
    tease.textContent = CONFIG.noTaunts[Math.min(dodges - 1, CONFIG.noTaunts.length - 1)];
    if (dodges === 7) noBtn.textContent = 'Nahi…? 🙈';
  };

  noBtn.addEventListener('pointerenter', dodge);
  noBtn.addEventListener('pointerdown', e => { e.preventDefault(); dodge(); });
  noBtn.addEventListener('click', e => { e.preventDefault(); dodge(); });
  noBtn.addEventListener('focus', dodge);
}

/* ---------- yes ---------- */
let celebrated = false;

function celebrate() {
  if (celebrated) return;
  celebrated = true;

  music.start();

  const bloom = document.getElementById('bloom');
  bloom.classList.add('on');
  setTimeout(() => bloom.classList.remove('on'), 1200);

  const noBtn = document.getElementById('noBtn');
  noBtn.style.transition = 'opacity .4s ease';
  noBtn.style.opacity = '0';
  noBtn.style.pointerEvents = 'none';
  document.getElementById('tease').textContent = 'Tumne haan bol di… 🥹♥';

  const yesBtn = document.getElementById('yesBtn');
  yesBtn.textContent = 'Hamesha ke liye, haan ♥';
  yesBtn.style.transform = 'scale(1.05)';

  const rect = yesBtn.getBoundingClientRect();
  spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 70, 'mixed');

  for (let i = 0; i < 7; i++) {
    setTimeout(() => {
      const x = W * 0.12 + Math.random() * W * 0.76;
      const y = H * 0.12 + Math.random() * H * 0.4;
      spawnBurst(x, y, 44, 'mixed');
      spawnBurst(x, y, 14, 'spark');
    }, i * 280);
  }

  for (let i = 0; i < 60; i++) setTimeout(rainHeart, i * 70);

  document.title = 'She said YES ♥';

  setTimeout(() => {
    const finale = document.getElementById('finale');
    finale.hidden = false;
    finale.scrollIntoView({ behavior: 'smooth' });
  }, 1250);
}

document.getElementById('yesBtn').addEventListener('click', celebrate);

document.getElementById('replayBtn').addEventListener('click', () => {
  location.reload();
});
