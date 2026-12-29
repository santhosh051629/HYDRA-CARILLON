import { BraidedDelta } from "./canal.js";
import { WaterflowSystem } from "./water.js";
import { CarillonAudio } from "./audio.js";

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.isPaused = false;
    this.lastTime = 0;
    this.fpsAccumulator = 0;
    this.fpsFrames = 0;

    this.delta = new BraidedDelta();
    this.water = new WaterflowSystem(this.delta, 280);
    this.audio = new CarillonAudio();
    this.rafId = null;

    this.bindEvents();
    this.resize();
    this.syncHud();
  }

  bindEvents() {
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        this.togglePause();
        return;
      }
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= this.delta.gates.length) {
        const gate = this.delta.gates[num - 1];
        this.triggerGate(gate);
      }
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      for (const gate of this.delta.gates) {
        const n = this.delta.nodes[gate.node];
        const gx = n.x * this.width;
        const gy = n.y * this.height;
        if (Math.hypot(px - gx, py - gy) <= 26) {
          this.triggerGate(gate);
          break;
        }
      }
    });

    this.ui.restartBtn.addEventListener("click", () => {
      this.reset();
      if (this.isPaused) {
        this.togglePause();
      }
    });
  }

  triggerGate(gate) {
    this.delta.cycleGate(gate);
    this.audio.playBell(gate.freq);
    this.syncHud();
  }

  syncHud() {
    this.ui.northEl.textContent = `${Math.round(this.delta.northFlow * 100)}%`;
    this.ui.southEl.textContent = `${Math.round(this.delta.southFlow * 100)}%`;
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  reset() {
    for (const gate of this.delta.gates) {
      gate.state = 0;
      gate.pulse = 0;
    }
    this.delta.recomputeFlows();
    this.syncHud();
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
    this.delta.update(dt);
    this.water.update(dt);
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.delta.draw(this.ctx, this.width, this.height);
    this.water.draw(this.ctx, this.width, this.height);
  }
}
