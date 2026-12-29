import { Player, Orb, Particle } from "./entities.js";

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.isPaused = false;
    this.score = 0;
    this.lastTime = 0;
    this.fpsAccumulator = 0;
    this.fpsFrames = 0;

    this.input = {
      keys: new Set(),
      pointer: { active: false, x: 0, y: 0 },
    };

    this.player = new Player(0, 0);
    this.orbs = [];
    this.particles = [];
    this.rafId = null;

    this.bindEvents();
    this.resize();
    this.reset();
  }

  bindEvents() {
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        this.togglePause();
        return;
      }
      this.input.keys.add(e.code);
    });

    window.addEventListener("keyup", (e) => {
      this.input.keys.delete(e.code);
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      this.input.pointer.active = true;
      this.updatePointerPosition(e);
    });

    window.addEventListener("pointermove", (e) => {
      if (this.input.pointer.active) {
        this.updatePointerPosition(e);
      }
    });

    window.addEventListener("pointerup", () => {
      this.input.pointer.active = false;
    });

    this.ui.restartBtn.addEventListener("click", () => {
      this.reset();
      if (this.isPaused) {
        this.togglePause();
      }
    });
  }

  updatePointerPosition(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.input.pointer.x = e.clientX - rect.left;
    this.input.pointer.y = e.clientY - rect.top;
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Clamp player and orbs inside new bounds
    this.player.x = Math.max(
      this.player.radius,
      Math.min(this.width - this.player.radius, this.player.x)
    );
    this.player.y = Math.max(
      this.player.radius,
      Math.min(this.height - this.player.radius, this.player.y)
    );
  }

  reset() {
    this.score = 0;
    this.ui.scoreEl.textContent = "0";
    this.player.x = this.width / 2;
    this.player.y = this.height / 2;
    this.orbs = [];
    this.particles = [];
    for (let i = 0; i < 5; i++) {
      this.spawnOrb();
    }
  }

  spawnOrb() {
    const margin = 36;
    const x = margin + Math.random() * Math.max(10, this.width - margin * 2);
    const y = margin + Math.random() * Math.max(10, this.height - margin * 2);
    this.orbs.push(new Orb(x, y));
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    this.ui.overlay.classList.toggle("hidden", !this.isPaused);
    if (!this.isPaused) {
      this.lastTime = performance.now();
    }
  }

  start() {
    this.lastTime = performance.now();
    const loop = (now) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      // Cap dt to prevent huge jumps when tab is backgrounded
      const dt = Math.min(rawDt, 0.05);

      this.updateFps(rawDt);

      if (!this.isPaused) {
        this.update(dt);
      }
      this.draw();

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  updateFps(rawDt) {
    this.fpsAccumulator += rawDt;
    this.fpsFrames += 1;
    if (this.fpsAccumulator >= 0.5) {
      const fps = Math.round(this.fpsFrames / this.fpsAccumulator);
      this.ui.fpsEl.textContent = String(fps);
      this.fpsAccumulator = 0;
      this.fpsFrames = 0;
    }
  }

  update(dt) {
    const bounds = { width: this.width, height: this.height };
    this.player.update(dt, this.input, bounds);

    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      orb.update(dt);

      const dist = Math.hypot(this.player.x - orb.x, this.player.y - orb.y);
      if (dist < this.player.radius + orb.radius) {
        this.orbs.splice(i, 1);
        this.score += 10;
        this.ui.scoreEl.textContent = String(this.score);

        for (let p = 0; p < 12; p++) {
          this.particles.push(new Particle(orb.x, orb.y, orb.color));
        }
        this.spawnOrb();
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update(dt);
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (const orb of this.orbs) {
      orb.draw(this.ctx);
    }
    for (const particle of this.particles) {
      particle.draw(this.ctx);
    }
    this.player.draw(this.ctx);
  }
}
