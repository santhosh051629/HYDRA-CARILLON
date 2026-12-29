import { BraidedDelta } from "./canal.js";
import { WaterflowSystem } from "./water.js";
import { CarillonAudio } from "./audio.js";
import { Player } from "./player.js";

const ROUND_TIME = 45;
const HOLD_REQUIRED = 2.5;
const TOLERANCE = 0.05;

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ui = ui;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.state = "menu"; // menu | controls | playing | paused | win | lose
    this.returnScreen = "menu";

    this.timeLeft = ROUND_TIME;
    this.holdTime = 0;
    this.targetNorth = 0.7;

    this.chordList = [["C5", "E5", "G5"]];
    this.chordIndex = 0;
    this.chordSequence = this.chordList[0];
    this.chordProgress = 0;
    this.chordComplete = false;
    this.chordFeedback = "";
    this.chordErrorTimer = 0;

    this.isTutorial = false;
    this.mode = "normal";
    this.score = 0;
    this.tutorialStep = 0; // 0: strike bell, 1: match chord, 2: steer open gate & balance water

    this.lastTime = 0;
    this.fpsAccumulator = 0;
    this.fpsFrames = 0;

    this.delta = new BraidedDelta();
    this.water = new WaterflowSystem(this.delta, 280);
    this.audio = new CarillonAudio();
    this.player = new Player(0, 0);
    this.keys = new Set();
    this.pointer = { active: false, x: 0, y: 0 };
    this.gateCooldowns = new Map();
    this.rafId = null;

    this.bindEvents();
    this.resize();
    this.setScreen("menu");
  }

  bindEvents() {
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (this.state === "playing") {
          this.setScreen("paused");
        } else if (this.state === "paused") {
          this.setScreen("playing");
        }
        return;
      }

      if (this.state === "playing") {
        this.keys.add(e.code);
        if (e.code === "Minus" || e.code === "BracketLeft") {
          this.adjustSupply(-0.1);
          return;
        }
        if (e.code === "Equal" || e.code === "BracketRight") {
          this.adjustSupply(0.1);
          return;
        }
        if (e.code === "KeyE" || e.code === "KeyF") {
          const nearby = this.getNearbyGate();
          if (nearby) {
            this.triggerGate(nearby);
          }
          return;
        }
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= this.delta.gates.length) {
          this.triggerGate(this.delta.gates[num - 1]);
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      if (this.state !== "playing") return;

      const rect = this.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      let clickedGate = false;
      for (const gate of this.delta.gates) {
        const n = this.delta.nodes[gate.node];
        const gx = n.x * this.width;
        const gy = n.y * this.height;
        if (Math.hypot(px - gx, py - gy) <= 26) {
          this.triggerGate(gate);
          clickedGate = true;
          break;
        }
      }

      if (!clickedGate) {
        this.pointer.active = true;
        this.pointer.x = px;
        this.pointer.y = py;
      }
    });

    window.addEventListener("pointermove", (e) => {
      if (this.state === "playing" && this.pointer.active) {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = e.clientX - rect.left;
        this.pointer.y = e.clientY - rect.top;
      }
    });

    window.addEventListener("pointerup", () => {
      this.pointer.active = false;
    });

    // Main Menu buttons
    this.ui.btnPlay.addEventListener("click", () => this.startNewRound("normal"));
    if (this.ui.btnHard) {
      this.ui.btnHard.addEventListener("click", () => this.startNewRound("hard"));
    }
    if (this.ui.btnTutorial) {
      this.ui.btnTutorial.addEventListener("click", () => this.startNewRound("tutorial"));
    }
    this.ui.btnControls.addEventListener("click", () => {
      this.returnScreen = "menu";
      this.setScreen("controls");
    });

    // Controls screen
    this.ui.btnControlsBack.addEventListener("click", () => {
      this.setScreen(this.returnScreen);
    });

    // Pause screen & HUD pause
    this.ui.hudPauseBtn.addEventListener("click", () => {
      if (this.state === "playing") this.setScreen("paused");
    });
    this.ui.btnResume.addEventListener("click", () => this.setScreen("playing"));
    this.ui.btnPauseRestart.addEventListener("click", () => this.startNewRound(this.mode));
    this.ui.btnPauseControls.addEventListener("click", () => {
      this.returnScreen = "paused";
      this.setScreen("controls");
    });
    this.ui.btnPauseMenu.addEventListener("click", () => this.setScreen("menu"));

    // Win screen
    this.ui.btnWinAgain.addEventListener("click", () => this.startNewRound(this.mode));
    this.ui.btnWinMenu.addEventListener("click", () => this.setScreen("menu"));

    // Lose screen
    this.ui.btnLoseAgain.addEventListener("click", () => this.startNewRound(this.mode));
    this.ui.btnLoseMenu.addEventListener("click", () => this.setScreen("menu"));

    // Water supply controls
    if (this.ui.supplyDown) {
      this.ui.supplyDown.addEventListener("click", () => this.adjustSupply(-0.1));
    }
    if (this.ui.supplyUp) {
      this.ui.supplyUp.addEventListener("click", () => this.adjustSupply(0.1));
    }
  }

  adjustSupply(deltaAmount) {
    this.delta.setSupply(this.delta.supply + deltaAmount);
    this.syncHud();
  }

  setScreen(nextState) {
    this.state = nextState;

    this.ui.screenMenu.classList.toggle("hidden", nextState !== "menu");
    this.ui.screenControls.classList.toggle("hidden", nextState !== "controls");
    this.ui.screenPause.classList.toggle("hidden", nextState !== "paused");
    this.ui.screenWin.classList.toggle("hidden", nextState !== "win");
    this.ui.screenLose.classList.toggle("hidden", nextState !== "lose");

    const showHud = nextState === "playing" || nextState === "paused";
    this.ui.hud.classList.toggle("hidden", !showHud);
    this.ui.stabilityWrap.classList.toggle("hidden", nextState !== "playing");
    this.ui.controlsHint.classList.toggle("hidden", nextState !== "playing");

    if (nextState === "playing") {
      this.lastTime = performance.now();
    }
  }

  startNewRound(mode = "normal") {
    this.mode = mode;
    this.isTutorial = mode === "tutorial";
    this.score = 0;
    this.keys.clear();
    this.pointer.active = false;
    this.gateCooldowns.clear();
    this.player.x = this.width * 0.12;
    this.player.y = this.height * 0.5;
    this.delta.configure(mode === "hard" ? "hard" : "normal");
    this.water = new WaterflowSystem(this.delta, mode === "hard" ? 360 : 280);
    this.tutorialStep = 0;
    for (const gate of this.delta.gates) {
      gate.state = 0;
      gate.pulse = 0;
      gate.silt = 0;
    }
    this.delta.setSupply(1.0);
    this.delta.recomputeFlows();

    if (this.isTutorial) {
      this.targetNorth = 0.6;
      this.chordList = [["C5", "E5", "G5"]];
      this.timeLeft = 999;
    } else if (mode === "hard") {
      this.delta.setSupply(1.3); // higher water pressure in level 2
      this.targetNorth = 0.5; // require balanced 50% / 50% output
      this.chordList = [
        ["C5", "E5", "G5"],
        ["D5", "F5", "A5"],
      ];
      this.timeLeft = 50;
    } else {
      const options = [0.25, 0.30, 0.35, 0.40, 0.60, 0.65, 0.70, 0.75];
      this.targetNorth = options[Math.floor(Math.random() * options.length)];
      const chords = [
        ["C5", "E5", "G5"],
        ["D5", "G5", "A5"],
        ["C5", "D5", "E5"],
        ["E5", "G5", "A5"],
      ];
      this.chordList = [chords[Math.floor(Math.random() * chords.length)]];
      this.timeLeft = ROUND_TIME;
    }
    this.chordIndex = 0;
    this.chordSequence = this.chordList[0];
    this.chordProgress = 0;
    this.chordComplete = false;
    this.chordFeedback = "";
    this.chordErrorTimer = 0;
    this.holdTime = 0;
    this.player.x = this.width * 0.12;
    this.player.y = this.height * 0.5;
    this.gateCooldowns.clear();

    this.syncHud();
    this.setScreen("playing");
  }

  getGateStatus() {
    if (this.chordComplete) return "OPEN";
    if (this.chordProgress > 0) return "ACTIVATING";
    return "LOCKED";
  }

  triggerGate(gate) {
    this.audio.playBell(gate.freq);
    gate.pulse = 1.0;
    gate.silt = 0; // Striking a bell clears silt from the floodgate lock
    this.delta.recomputeFlows();

    if (this.state === "playing" && !this.chordComplete) {
      const expected = this.chordSequence[this.chordProgress];
      if (gate.note === expected) {
        this.score += 100;
        this.chordProgress += 1;
        this.chordErrorTimer = 0;
        if (this.chordProgress >= this.chordSequence.length) {
          if (this.chordIndex < this.chordList.length - 1) {
            this.chordIndex += 1;
            this.chordSequence = this.chordList[this.chordIndex];
            this.chordProgress = 0;
            this.chordFeedback = `Chord ${this.chordIndex}/${this.chordList.length} matched! Next chord ready.`;
          } else {
            this.chordComplete = true;
            this.chordFeedback = "All chords matched! Gates OPEN — steer flow!";
          }
        } else {
          this.chordFeedback = `Good (${gate.note})! Next: ${this.chordSequence[this.chordProgress]}`;
        }
      } else {
        this.chordProgress = 0;
        this.chordErrorTimer = 1.4;
        this.chordFeedback = `Wrong note (${gate.note})! Chord ${this.chordIndex + 1} reset.`;
      }
      this.syncHud();
      return;
    }

    // Only steer flow once the chord has opened the gates
    this.delta.cycleGate(gate);
    this.syncHud();
  }

  syncHud() {
    const northPct = Math.round(this.delta.northFlow * 100);
    const southPct = Math.round(this.delta.southFlow * 100);
    const targetN = Math.round(this.targetNorth * 100);
    const targetS = 100 - targetN;

    this.ui.northEl.textContent = `${northPct}%`;
    this.ui.southEl.textContent = `${southPct}%`;
    this.ui.targetEl.textContent = `${targetN}% / ${targetS}%`;
    if (this.ui.supplyVal) {
      this.ui.supplyVal.textContent = `${Math.round(this.delta.supply * 100)}%`;
    }
    this.ui.timerEl.textContent = this.isTutorial ? "Calm" : `${Math.ceil(this.timeLeft)}s`;
    if (this.ui.levelLabel) {
      this.ui.levelLabel.textContent =
        this.mode === "tutorial" ? "Tutorial" : this.mode === "hard" ? "2 (Hard)" : "1";
    }
    if (this.ui.scoreEl) {
      this.ui.scoreEl.textContent = String(this.score);
    }
    if (this.ui.gateStatusPill) {
      const gs = this.getGateStatus();
      this.ui.gateStatusPill.textContent = `GATES: ${gs}`;
      this.ui.gateStatusPill.className = `status-pill ${gs.toLowerCase()}`;
    }
    if (this.ui.guideBanner) {
      this.ui.guideBanner.classList.toggle("hidden", !this.isTutorial || this.state !== "playing");
      if (this.isTutorial) {
        if (!this.chordComplete && this.chordProgress === 0) {
          this.ui.guideBanner.textContent = "Step 1/3: Strike Bell 1 (C5) with [E] or click it.";
        } else if (!this.chordComplete) {
          const nextNote = this.chordSequence[this.chordProgress];
          this.ui.guideBanner.textContent = `Step 2/3: Match the chord — next note is ${nextNote}.`;
        } else {
          this.ui.guideBanner.textContent = "Step 3/3: Gates OPEN! Click bells or adjust Supply (−/+) to reach 60% / 40% safely.";
        }
      }
    }
    this.ui.stabilityFill.style.width = `${Math.min(100, (this.holdTime / HOLD_REQUIRED) * 100)}%`;

    if (this.ui.chordNotes) {
      this.ui.chordNotes.innerHTML = this.chordSequence
        .map((note, idx) => {
          const cls =
            idx < this.chordProgress
              ? "chord-note matched"
              : idx === this.chordProgress && !this.chordComplete
              ? "chord-note next"
              : "chord-note";
          return `<span class="${cls}">${note}</span>`;
        })
        .join("");
    }
    if (this.ui.chordWrap) {
      this.ui.chordWrap.classList.toggle("error", this.chordErrorTimer > 0);
      this.ui.chordWrap.classList.toggle("complete", this.chordComplete);
    }
    if (this.ui.chordLabel) {
      this.ui.chordLabel.textContent =
        this.chordList.length > 1
          ? `Required Chord (${this.chordIndex + 1}/${this.chordList.length}):`
          : "Required Chord:";
    }
    if (this.ui.chordFeedback) {
      this.ui.chordFeedback.textContent = this.chordFeedback;
    }

    // Separate supply meters per chute (throughput = supply * split)
    const northThroughput = this.delta.supply * this.delta.northFlow;
    const southThroughput = this.delta.supply * this.delta.southFlow;
    const northUnsafe = northThroughput < 0.2 || northThroughput > 0.85;
    const southUnsafe = southThroughput < 0.2 || southThroughput > 0.85;

    if (this.ui.meterNorthVal) {
      this.ui.meterNorthVal.textContent = `${Math.round(northThroughput * 100)}%`;
      this.ui.meterNorthFill.style.width = `${Math.min(100, northThroughput * 100)}%`;
      this.ui.meterNorthCard.classList.toggle("unsafe", northUnsafe);
    }
    if (this.ui.meterSouthVal) {
      this.ui.meterSouthVal.textContent = `${Math.round(southThroughput * 100)}%`;
      this.ui.meterSouthFill.style.width = `${Math.min(100, southThroughput * 100)}%`;
      this.ui.meterSouthCard.classList.toggle("unsafe", southUnsafe);
    }
    if (this.ui.safetyAlert) {
      const warnings = [];
      if (northThroughput < 0.2) warnings.push("North UNDER-supplied");
      else if (northThroughput > 0.85) warnings.push("North OVER-supplied");
      if (southThroughput < 0.2) warnings.push("South UNDER-supplied");
      else if (southThroughput > 0.85) warnings.push("South OVER-supplied");
      const urgentLock = this.delta.gates.find((g) => g.silt >= 0.78);
      if (warnings.length) {
        this.ui.safetyAlert.textContent = `WARNING: ${warnings.join(" & ")}!`;
      } else if (urgentLock) {
        this.ui.safetyAlert.textContent =
          urgentLock.silt >= 0.9
            ? `Lock ${urgentLock.label} (${urgentLock.note}) BLOCKED — move & strike to clear!`
            : `Warning: Lock ${urgentLock.label} (${urgentLock.note}) locking soon!`;
      } else {
        this.ui.safetyAlert.textContent = "";
      }
    }
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.player.clampToBounds({ width: this.width, height: this.height });
  }

  start() {
    this.lastTime = performance.now();
    const loop = (now) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      this.updateFps(rawDt);

      if (this.state === "playing") {
        this.updatePlaying(dt);
      } else if (this.state === "menu" || this.state === "controls") {
        // Keep ambient waterflow moving behind menus
        this.delta.update(dt);
        this.water.update(dt);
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

  updatePlaying(dt) {
    this.delta.update(dt, !this.isTutorial);
    this.water.update(dt);
    this.player.update(dt, this.keys, this.pointer, {
      width: this.width,
      height: this.height,
    });
    this.handleGateCollisions(dt);

    if (this.chordErrorTimer > 0) {
      this.chordErrorTimer = Math.max(0, this.chordErrorTimer - dt);
    }

    if (!this.isTutorial) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
    }

    const northThroughput = this.delta.supply * this.delta.northFlow;
    const southThroughput = this.delta.supply * this.delta.southFlow;
    const bothSafe =
      northThroughput >= 0.2 &&
      northThroughput <= 0.85 &&
      southThroughput >= 0.2 &&
      southThroughput <= 0.85;
    const diff = Math.abs(this.delta.northFlow - this.targetNorth);

    if (this.chordComplete && bothSafe && diff <= TOLERANCE) {
      this.holdTime += dt;
      if (this.holdTime >= HOLD_REQUIRED) {
        this.ui.winStats.textContent = this.isTutorial
          ? "Guided Tutorial Complete! Chord matched, gates open, and both chutes safe."
          : `Stabilized with ${Math.ceil(this.timeLeft)}s remaining!`;
        this.setScreen("win");
        return;
      }
    } else {
      this.holdTime = Math.max(0, this.holdTime - dt * 0.8);
    }

    if (this.ui.stabilityLabel) {
      if (!this.chordComplete) {
        this.ui.stabilityLabel.textContent = "Play target chord to open gates...";
      } else if (!bothSafe) {
        this.ui.stabilityLabel.textContent = "Balance Supply so both chutes are safe (20%–85%)!";
      } else if (diff > TOLERANCE) {
        this.ui.stabilityLabel.textContent = "Steer open gates to match the target split...";
      } else {
        this.ui.stabilityLabel.textContent = "Stabilizing Flow... Hold steady!";
      }
    }

    if (this.timeLeft <= 0) {
      this.ui.loseStats.textContent = `Target was ${Math.round(this.targetNorth * 100)}% / ${Math.round((1 - this.targetNorth) * 100)}%.`;
      this.setScreen("lose");
      return;
    }

    this.syncHud();
  }

  handleGateCollisions(dt) {
    const gateRadius = 17;
    for (const gate of this.delta.gates) {
      const cd = Math.max(0, (this.gateCooldowns.get(gate.id) || 0) - dt);
      this.gateCooldowns.set(gate.id, cd);

      const n = this.delta.nodes[gate.node];
      const gx = n.x * this.width;
      const gy = n.y * this.height;
      const dx = this.player.x - gx;
      const dy = this.player.y - gy;
      const dist = Math.hypot(dx, dy);
      const minDist = this.player.radius + gateRadius;

      if (dist < minDist && dist > 0.001) {
        // Push player outside the bell housing
        const overlap = minDist - dist;
        this.player.x += (dx / dist) * overlap;
        this.player.y += (dy / dist) * overlap;
        this.player.clampToBounds({ width: this.width, height: this.height });

        if (cd === 0) {
          this.triggerGate(gate);
          this.gateCooldowns.set(gate.id, 0.45);
        }
      }
    }
  }

  getNearbyGate(maxDist = 64) {
    let closest = null;
    let bestDist = maxDist;
    for (const gate of this.delta.gates) {
      const n = this.delta.nodes[gate.node];
      const gx = n.x * this.width;
      const gy = n.y * this.height;
      const dist = Math.hypot(this.player.x - gx, this.player.y - gy);
      if (dist <= bestDist) {
        bestDist = dist;
        closest = gate;
      }
    }
    return closest;
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    const nearby = this.state === "playing" ? this.getNearbyGate() : null;
    this.delta.draw(this.ctx, this.width, this.height, nearby ? nearby.id : null, this.getGateStatus());
    this.water.draw(this.ctx, this.width, this.height);
    if (this.state === "playing" || this.state === "paused") {
      this.player.draw(this.ctx);
    }
  }
}
