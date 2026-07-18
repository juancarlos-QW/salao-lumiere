/* ============================================================
   LUMIÈRE · Motor 3D
   Campo de partículas com projeção em perspectiva real,
   rotação em 3 eixos e constelações — canvas puro, zero libs.
   ============================================================ */

(function () {
  'use strict';

  const canvas = document.getElementById('scene');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- configuração ---------- */
  const CONF = {
    count:      window.innerWidth < 768 ? 90 : 170,
    orbs:       window.innerWidth < 768 ? 3 : 5,
    radius:     540,          // raio da nuvem esférica
    focal:      760,          // distância focal da câmera
    camZ:       1000,         // afastamento da câmera
    linkDist:   150,          // distância máxima para conectar (em 3D)
    linkNodes:  70,           // quantas partículas participam das constelações
    autoSpin:   0.0014,       // rotação automática em Y
    tiltSpin:   0.00055,      // rotação automática em X
    mouseEase:  0.055,
    palette: [
      [217, 179, 130],   // dourado
      [240, 216, 180],   // champagne
      [217, 158, 158],   // rosé
      [244, 236, 225]    // creme
    ]
  };

  /* ---------- estado ---------- */
  let W = 0, H = 0, DPR = 1;
  let cx = 0, cy = 0;
  let rotY = 0, rotX = 0;
  let targetRotY = 0, targetRotX = 0;
  let scrollShift = 0, targetScrollShift = 0;
  let raf = null, visible = true, running = false;

  const particles = [];
  const orbs = [];
  const proj = [];   // buffer de projeção reaproveitado a cada frame

  /* ---------- utilidades ---------- */
  const rand = (min, max) => min + Math.random() * (max - min);

  /** Ponto aleatório uniformemente distribuído no volume de uma esfera. */
  function pointInSphere(radius) {
    const u = Math.random();
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = radius * Math.cbrt(u);
    return {
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta) * 0.72, // achatado: nuvem mais larga que alta
      z: r * Math.cos(phi)
    };
  }

  /* ---------- construção da cena ---------- */
  function build() {
    particles.length = 0;
    orbs.length = 0;
    proj.length = 0;

    for (let i = 0; i < CONF.count; i++) {
      const p = pointInSphere(CONF.radius);
      particles.push({
        x: p.x, y: p.y, z: p.z,
        size: rand(0.8, 2.6),
        color: CONF.palette[(Math.random() * CONF.palette.length) | 0],
        // deriva própria, para a nuvem nunca parecer congelada
        dx: rand(-0.12, 0.12),
        dy: rand(-0.12, 0.12),
        dz: rand(-0.12, 0.12),
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: rand(0.008, 0.026)
      });
      proj.push({ x: 0, y: 0, scale: 0, z: 0 });
    }

    for (let i = 0; i < CONF.orbs; i++) {
      const p = pointInSphere(CONF.radius * 0.85);
      orbs.push({
        x: p.x, y: p.y, z: p.z,
        size: rand(26, 64),
        color: CONF.palette[(Math.random() * 3) | 0],
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: rand(0.006, 0.014)
      });
    }
  }

  /* ---------- redimensionamento ---------- */
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cx = W / 2;
    cy = H / 2;

    // em telas estreitas a nuvem some nas bordas — encolhe o raio
    const wanted = window.innerWidth < 768 ? 90 : 170;
    if (wanted !== CONF.count) {
      CONF.count = wanted;
      CONF.orbs = window.innerWidth < 768 ? 3 : 5;
      build();
    }
  }

  /* ---------- rotação em 3 eixos + projeção ---------- */
  function project(p, cosY, sinY, cosX, sinX) {
    // rotação em torno de Y
    const x1 = p.x * cosY - p.z * sinY;
    const z1 = p.x * sinY + p.z * cosY;
    // rotação em torno de X
    const y1 = p.y * cosX - z1 * sinX;
    const z2 = p.y * sinX + z1 * cosX;

    const depth = z2 + CONF.camZ;
    if (depth <= 1) return null;               // atrás da câmera

    const scale = CONF.focal / depth;
    return {
      x: cx + x1 * scale,
      y: cy + y1 * scale + scrollShift,
      scale: scale,
      z: z2
    };
  }

  /* ---------- desenho ---------- */
  function draw() {
    ctx.clearRect(0, 0, W, H);

    rotY += (targetRotY - rotY) * CONF.mouseEase;
    rotX += (targetRotX - rotX) * CONF.mouseEase;
    scrollShift += (targetScrollShift - scrollShift) * 0.06;

    if (!reduced) {
      rotY += CONF.autoSpin;
      rotX += Math.sin(Date.now() * 0.00012) * CONF.tiltSpin;
    }

    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

    /* ---- orbes difusos (fundo) ---- */
    ctx.globalCompositeOperation = 'lighter';
    for (const o of orbs) {
      const p = project(o, cosY, sinY, cosX, sinX);
      if (!p) continue;
      o.pulse += o.pulseSpeed;
      const r = o.size * p.scale * (1 + Math.sin(o.pulse) * 0.18);
      if (r < 1) continue;

      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      const [cr, cg, cb] = o.color;
      const alpha = Math.min(0.20, 0.20 * p.scale);
      g.addColorStop(0, `rgba(${cr},${cg},${cb},${alpha})`);
      g.addColorStop(0.55, `rgba(${cr},${cg},${cb},${alpha * 0.28})`);
      g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    /* ---- projeta todas as partículas uma única vez ---- */
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (!reduced) {
        p.x += p.dx; p.y += p.dy; p.z += p.dz;
        // mantém a partícula dentro da esfera: reflete ao atingir a borda
        const d2 = p.x * p.x + p.y * p.y + p.z * p.z;
        if (d2 > CONF.radius * CONF.radius) {
          p.dx = -p.dx; p.dy = -p.dy; p.dz = -p.dz;
          p.x += p.dx * 2; p.y += p.dy * 2; p.z += p.dz * 2;
        }
      }

      const r = project(p, cosY, sinY, cosX, sinX);
      const slot = proj[i];
      if (!r) { slot.scale = 0; continue; }
      slot.x = r.x; slot.y = r.y; slot.scale = r.scale; slot.z = r.z;
    }

    /* ---- constelações: linhas entre partículas próximas em 3D ---- */
    const limit = Math.min(CONF.linkNodes, particles.length);
    const maxD2 = CONF.linkDist * CONF.linkDist;
    ctx.lineWidth = 0.6;
    for (let i = 0; i < limit; i++) {
      const a = proj[i];
      if (!a.scale) continue;
      const pa = particles[i];
      for (let j = i + 1; j < limit; j++) {
        const b = proj[j];
        if (!b.scale) continue;
        const pb = particles[j];
        const dx = pa.x - pb.x, dy = pa.y - pb.y, dz = pa.z - pb.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > maxD2) continue;

        const t = 1 - d2 / maxD2;                       // 1 = coladas
        const depth = (a.scale + b.scale) * 0.5;
        ctx.strokeStyle = `rgba(217,179,130,${(t * 0.20 * depth).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    /* ---- partículas: das mais distantes para as mais próximas ---- */
    const order = [];
    for (let i = 0; i < particles.length; i++) if (proj[i].scale) order.push(i);
    order.sort((i, j) => proj[i].z - proj[j].z);

    for (const i of order) {
      const p = particles[i];
      const s = proj[i];
      p.pulse += p.pulseSpeed;

      const r = Math.max(0.4, p.size * s.scale * (1 + Math.sin(p.pulse) * 0.3));
      const [cr, cg, cb] = p.color;
      const alpha = Math.min(1, s.scale * 0.95) * (0.45 + Math.sin(p.pulse) * 0.2);

      // halo
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 5);
      g.addColorStop(0, `rgba(${cr},${cg},${cb},${alpha * 0.7})`);
      g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, r * 5, 0, Math.PI * 2);
      ctx.fill();

      // núcleo
      ctx.fillStyle = `rgba(${cr},${cg},${cb},${Math.min(1, alpha * 1.5)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------- laço ---------- */
  function loop() {
    draw();
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (running || !visible) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  /* ---------- interação ---------- */
  function onMove(clientX, clientY) {
    const nx = (clientX / window.innerWidth) * 2 - 1;   // -1 … 1
    const ny = (clientY / window.innerHeight) * 2 - 1;
    targetRotY = nx * 0.42;
    targetRotX = ny * 0.26;
  }

  window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY), { passive: true });
  window.addEventListener('touchmove', e => {
    if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  window.addEventListener('scroll', () => {
    // a nuvem desce um pouco mais devagar que a página (parallax)
    targetScrollShift = Math.min(window.scrollY * 0.22, 260);
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 140);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop(); else start();
  });

  // só anima enquanto o hero estiver na tela
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }, { threshold: 0 }).observe(canvas);
  }

  /* ---------- init ---------- */
  resize();
  build();
  if (reduced) {
    draw();          // um único quadro estático
  } else {
    start();
  }
})();
