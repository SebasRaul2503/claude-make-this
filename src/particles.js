// augur · particles
// a slow field of motes drifting across the canvas.
// they remember the cursor, faintly. they remember the augur, more.

export class Field {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.width = 0;
    this.height = 0;
    this.particles = [];
    this.mouse = { x: -9999, y: -9999, active: false };
    this.constellation = false; // easter-egg mode
    this.flare = 0; // momentary brightness when augury fires
    this._raf = 0;
    this._lastT = 0;
    this._bindings();
    this._resize();
  }

  _bindings() {
    window.addEventListener("resize", () => this._resize());
    window.addEventListener("pointermove", (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.mouse.active = true;
    });
    window.addEventListener("pointerleave", () => { this.mouse.active = false; });
  }

  _resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.width = w;
    this.height = h;
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
    this.canvas.style.width = w + "px";
    this.canvas.style.height = h + "px";
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this._spawn();
  }

  _spawn() {
    const target = Math.min(140, Math.floor((this.width * this.height) / 14000));
    const arr = [];
    for (let i = 0; i < target; i++) {
      arr.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.08,
        vy: (Math.random() - 0.5) * 0.08,
        r: Math.random() * 1.1 + 0.4,
        a: Math.random() * 0.5 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.0005 + Math.random() * 0.001,
      });
    }
    this.particles = arr;
  }

  flareUp() {
    this.flare = 1;
  }

  setConstellation(on) {
    this.constellation = !!on;
  }

  start() {
    if (this._raf) return;
    const loop = (t) => {
      this._raf = requestAnimationFrame(loop);
      this._tick(t);
    };
    this._raf = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
  }

  _tick(t) {
    const dt = Math.min(33, t - (this._lastT || t));
    this._lastT = t;
    const c = this.ctx;
    c.clearRect(0, 0, this.width, this.height);

    // ambient flare decay
    if (this.flare > 0) this.flare = Math.max(0, this.flare - 0.012);
    const flareBoost = this.flare;

    const goldR = 212, goldG = 175, goldB = 55;
    const celR = 111, celG = 163, celB = 154;

    for (const p of this.particles) {
      // drift
      p.x += p.vx * dt * 0.6;
      p.y += p.vy * dt * 0.6;
      p.phase += p.speed * dt;
      // gentle pulse
      const pulse = 0.5 + Math.sin(p.phase) * 0.5;

      // wrap
      if (p.x < -10) p.x = this.width + 10;
      if (p.x > this.width + 10) p.x = -10;
      if (p.y < -10) p.y = this.height + 10;
      if (p.y > this.height + 10) p.y = -10;

      // soft cursor attraction
      if (this.mouse.active) {
        const dx = this.mouse.x - p.x;
        const dy = this.mouse.y - p.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < 22000) {
          const f = 18 / (dist2 + 200);
          p.vx += dx * f * 0.002;
          p.vy += dy * f * 0.002;
        }
      }
      // velocity damping
      p.vx *= 0.992;
      p.vy *= 0.992;

      const alpha = (p.a * pulse + flareBoost * 0.4);
      const isConst = this.constellation;
      const r = isConst ? goldR : goldR;
      const g = isConst ? celG : goldG;
      const b = isConst ? celB : goldB;

      c.beginPath();
      c.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      c.arc(p.x, p.y, p.r + flareBoost * 0.6, 0, Math.PI * 2);
      c.fill();
    }

    // constellation lines (only in constellation mode)
    if (this.constellation) {
      const max = 90;
      c.lineWidth = 0.4;
      for (let i = 0; i < this.particles.length; i++) {
        const a = this.particles[i];
        for (let j = i + 1; j < this.particles.length; j++) {
          const b = this.particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < max) {
            const op = 1 - d / max;
            c.strokeStyle = `rgba(212, 175, 55, ${(op * 0.18).toFixed(3)})`;
            c.beginPath();
            c.moveTo(a.x, a.y);
            c.lineTo(b.x, b.y);
            c.stroke();
          }
        }
      }
    }
  }
}
