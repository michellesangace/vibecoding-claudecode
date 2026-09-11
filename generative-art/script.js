(function () {
  "use strict";

  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");
  const panel = document.getElementById("panel");
  const toggleBtn = document.getElementById("toggle");

  let W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  // ---------- controls ----------
  const controlIds = ["complexity", "scale", "chaos", "speed", "symmetry", "weight", "fade", "hue", "huespread", "sat", "light"];
  const controls = {};
  controlIds.forEach((id) => {
    const el = document.getElementById(id);
    const valEl = document.getElementById("val-" + id);
    controls[id] = el;
    const update = () => { valEl.textContent = el.value; };
    el.addEventListener("input", update);
    update();
  });
  const patternSelect = document.getElementById("pattern");

  function get(id) { return parseFloat(controls[id].value); }

  // ---------- simple value noise ----------
  let noiseSeed = Math.random() * 1000;
  const gridCache = new Map();
  function hash(x, y) {
    const s = Math.sin(x * 127.1 + y * 311.7 + noiseSeed * 43758.5453) * 43758.5453;
    return s - Math.floor(s);
  }
  function noise2(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }

  // ---------- state ----------
  let particles = [];
  let sparks = [];
  let t = 0;
  let paused = false;
  let seedOffset = Math.random() * 1000;

  // click anywhere on the canvas to spawn a burst of sparks
  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const count = 24;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 2 + Math.random() * 4;
      sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 40 + Math.random() * 20,
        maxLife: 60,
        hueJitter: (Math.random() - 0.5) * 2,
      });
    }
  });

  function drawSparks() {
    sparks = sparks.filter((s) => s.life > 0);
    sparks.forEach((s) => {
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.96;
      s.vy *= 0.96;
      s.life -= 1;
      const { hue, sat, light } = colorAt(s.hueJitter);
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.5 * alpha, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue}, ${sat}%, ${light}%, ${alpha})`;
      ctx.fill();
    });
  }

  function initParticles() {
    const n = Math.floor(get("complexity"));
    particles = [];
    for (let i = 0; i < n; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        life: Math.random() * 200,
        hueJitter: (Math.random() - 0.5) * 2,
      });
    }
  }

  function bgGradient() {
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, "#12141c");
    g.addColorStop(1, "#05060a");
    return g;
  }

  function clearCanvas() {
    ctx.fillStyle = bgGradient();
    ctx.fillRect(0, 0, W, H);
  }

  function colorAt(jitter) {
    const hue = (get("hue") + jitter * get("huespread") + 360) % 360;
    const sat = get("sat");
    const light = get("light");
    return { hue, sat, light };
  }

  function withSymmetry(drawFn) {
    const sym = Math.max(1, Math.round(get("symmetry")));
    const cx = W / 2, cy = H / 2;
    for (let s = 0; s < sym; s++) {
      const angle = (Math.PI * 2 * s) / sym;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.translate(-cx, -cy);
      drawFn();
      ctx.restore();
    }
  }

  // ---------- pattern renderers ----------
  function drawFlow(dt) {
    const scale = get("scale") / 1000;
    const chaos = get("chaos") / 100;
    const speed = get("speed") / 100 * 3;
    const weight = get("weight") / 10;

    particles.forEach((p) => {
      const n = noise2(p.x * scale + seedOffset, p.y * scale + seedOffset + t * 0.15);
      const angle = n * Math.PI * 4 + chaos * (Math.random() - 0.5) * 3;
      const px = p.x, py = p.y;
      p.x += Math.cos(angle) * speed;
      p.y += Math.sin(angle) * speed;
      p.life -= 1;

      if (p.life <= 0 || p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) {
        p.x = Math.random() * W;
        p.y = Math.random() * H;
        p.life = 100 + Math.random() * 150;
      } else {
        const { hue, sat, light } = colorAt(p.hueJitter);
        withSymmetry(() => {
          ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, 0.55)`;
          ctx.lineWidth = weight * 0.3 + 0.3;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        });
      }
    });
  }

  function drawOrbit(dt) {
    const n = Math.max(3, Math.floor(get("complexity") / 6));
    const scale = get("scale");
    const chaos = get("chaos") / 100;
    const speed = get("speed") / 100;
    const weight = get("weight") / 8;
    const cx = W / 2, cy = H / 2;
    const maxR = Math.min(W, H) * 0.45;

    for (let i = 0; i < n; i++) {
      const ringR = (i / n) * maxR + scale;
      const wob = noise2(i * 0.3, t * 0.2) * chaos * 60;
      const a = t * speed * (0.3 + (i % 5) * 0.15) + i;
      const { hue, sat, light } = colorAt(((i % 20) / 10) - 1);
      withSymmetry(() => {
        ctx.beginPath();
        for (let k = 0; k <= 40; k++) {
          const ang = (k / 40) * Math.PI * 2 + a;
          const r = ringR + Math.sin(ang * 3 + a) * wob;
          const x = cx + Math.cos(ang) * r;
          const y = cy + Math.sin(ang) * r * 0.9;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, 0.5)`;
        ctx.lineWidth = weight * 0.25 + 0.4;
        ctx.stroke();
      });
    }
  }

  function drawWeb(dt) {
    const n = Math.max(3, Math.floor(get("complexity") / 4));
    const scale = get("scale");
    const chaos = get("chaos") / 100;
    const speed = get("speed") / 100;
    const weight = get("weight") / 12;
    const cx = W / 2, cy = H / 2;
    const R = Math.min(W, H) * 0.4;

    const pts = [];
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + t * speed * 0.1;
      const rad = R * (0.5 + 0.5 * noise2(i * 0.5, t * 0.1 + seedOffset)) + scale;
      pts.push({
        x: cx + Math.cos(ang) * rad,
        y: cy + Math.sin(ang) * rad,
        jitter: ((i % 20) / 10) - 1,
      });
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        const connectDist = (R * 0.6) * (0.3 + chaos);
        if (d < connectDist) {
          const { hue, sat, light } = colorAt(pts[i].jitter);
          const alpha = 1 - d / connectDist;
          withSymmetry(() => {
            ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, ${alpha * 0.4})`;
            ctx.lineWidth = weight * 0.3 + 0.2;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          });
        }
      }
    }
  }

  function drawBloom(dt) {
    const petals = Math.max(3, Math.floor(get("complexity") / 15));
    const scale = get("scale");
    const chaos = get("chaos") / 100;
    const speed = get("speed") / 100;
    const weight = get("weight") / 6;
    const cx = W / 2, cy = H / 2;
    const baseR = Math.min(W, H) * 0.35;

    for (let p = 0; p < petals; p++) {
      const { hue, sat, light } = colorAt(((p % 20) / 10) - 1);
      const rot = t * speed * 0.2 + (p / petals) * Math.PI * 2;
      const wob = noise2(p * 0.7, t * 0.15 + seedOffset) * chaos;
      withSymmetry(() => {
        ctx.beginPath();
        for (let k = 0; k <= 60; k++) {
          const a = (k / 60) * Math.PI * 2;
          const r = (baseR * (0.3 + 0.7 * Math.abs(Math.sin(a * 3 + rot)))) * (scale / 35) + wob * 80;
          const x = cx + Math.cos(a + rot) * r;
          const y = cy + Math.sin(a + rot) * r;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, 0.35)`;
        ctx.lineWidth = weight * 0.25 + 0.3;
        ctx.stroke();
      });
    }
  }

  // ---------- main loop ----------
  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(1, (now - lastTime) / 16.67);
    lastTime = now;
    if (!paused) {
      t += dt;
      const fade = get("fade") / 1000;
      ctx.fillStyle = `rgba(5, 6, 10, ${fade})`;
      ctx.fillRect(0, 0, W, H);

      const pattern = patternSelect.value;
      if (pattern === "flow") drawFlow(dt);
      else if (pattern === "orbit") drawOrbit(dt);
      else if (pattern === "web") drawWeb(dt);
      else if (pattern === "bloom") drawBloom(dt);

      drawSparks();
    }
    requestAnimationFrame(frame);
  }

  // ---------- ui wiring ----------
  document.getElementById("complexity").addEventListener("change", initParticles);
  patternSelect.addEventListener("change", () => { clearCanvas(); initParticles(); });

  document.getElementById("randomize").addEventListener("click", () => {
    controls.complexity.value = Math.floor(20 + Math.random() * 400);
    controls.scale.value = Math.floor(1 + Math.random() * 99);
    controls.chaos.value = Math.floor(Math.random() * 100);
    controls.speed.value = Math.floor(10 + Math.random() * 90);
    controls.symmetry.value = Math.floor(1 + Math.random() * 8);
    controls.weight.value = Math.floor(2 + Math.random() * 40);
    controls.fade.value = Math.floor(2 + Math.random() * 40);
    controls.hue.value = Math.floor(Math.random() * 360);
    controls.huespread.value = Math.floor(Math.random() * 120);
    controls.sat.value = Math.floor(40 + Math.random() * 60);
    controls.light.value = Math.floor(35 + Math.random() * 45);
    const patterns = ["flow", "orbit", "web", "bloom"];
    patternSelect.value = patterns[Math.floor(Math.random() * patterns.length)];
    controlIds.forEach((id) => controls[id].dispatchEvent(new Event("input")));
    seedOffset = Math.random() * 1000;
    noiseSeed = Math.random() * 1000;
    clearCanvas();
    initParticles();
  });

  document.getElementById("clear").addEventListener("click", () => {
    clearCanvas();
  });

  document.getElementById("pause").addEventListener("click", (e) => {
    paused = !paused;
    e.target.textContent = paused ? "Resume" : "Pause";
  });

  document.getElementById("save").addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = "flow-" + Date.now() + ".png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  });

  toggleBtn.addEventListener("click", () => {
    panel.classList.toggle("collapsed");
  });

  let panelVisible = true;
  document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "h") {
      panelVisible = !panelVisible;
      panel.classList.toggle("collapsed", !panelVisible);
      toggleBtn.classList.toggle("visible", !panelVisible);
    }
  });
  panel.querySelector("h1").style.cursor = "default";

  const observer = new MutationObserver(() => {
    toggleBtn.classList.toggle("visible", panel.classList.contains("collapsed"));
  });
  observer.observe(panel, { attributes: true, attributeFilter: ["class"] });

  // ---------- init ----------
  clearCanvas();
  initParticles();
  requestAnimationFrame(frame);
})();
