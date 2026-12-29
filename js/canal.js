// Normalized (0..1) braided delta network:
// Left inlet (x=0.05) -> braided channels around islands -> two output chutes on right (x=0.95)

export const BELL_FREQUENCIES = [523.25, 587.33, 659.25, 783.99, 880.0];

export class BraidedDelta {
  constructor() {
    this.mode = "normal";
    this.supply = 1.0; // adjustable water supply (0.3 .. 1.5)
    this.configure("normal");
  }

  configure(mode = "normal") {
    this.mode = mode;
    if (mode === "hard") {
      this.nodes = {
        inlet: { x: 0.04, y: 0.5 },
        j1: { x: 0.19, y: 0.5 },
        n1: { x: 0.36, y: 0.22 },
        m1: { x: 0.38, y: 0.5 },
        s1: { x: 0.36, y: 0.78 },
        n2: { x: 0.58, y: 0.22 },
        m2: { x: 0.56, y: 0.5 },
        s2: { x: 0.58, y: 0.78 },
        n3: { x: 0.76, y: 0.30 },
        s3: { x: 0.76, y: 0.70 },
        chuteNorth: { x: 0.96, y: 0.30 },
        chuteSouth: { x: 0.96, y: 0.70 },
      };

      this.channels = [
        { id: "inlet_j1", from: "inlet", to: "j1", cx: 0.11, cy: 0.5, width: 46, flow: 1.0 },
        { id: "j1_n1", from: "j1", to: "n1", cx: 0.26, cy: 0.28, width: 26, flow: 0.34 },
        { id: "j1_m1", from: "j1", to: "m1", cx: 0.28, cy: 0.5, width: 28, flow: 0.33 },
        { id: "j1_s1", from: "j1", to: "s1", cx: 0.26, cy: 0.72, width: 26, flow: 0.33 },

        { id: "n1_n2", from: "n1", to: "n2", cx: 0.47, cy: 0.16, width: 24, flow: 0.24 },
        { id: "n1_m2", from: "n1", to: "m2", cx: 0.47, cy: 0.36, width: 20, flow: 0.10 },
        { id: "m1_n2", from: "m1", to: "n2", cx: 0.48, cy: 0.34, width: 20, flow: 0.16 },
        { id: "m1_s2", from: "m1", to: "s2", cx: 0.48, cy: 0.66, width: 20, flow: 0.17 },
        { id: "s1_m2", from: "s1", to: "m2", cx: 0.47, cy: 0.64, width: 20, flow: 0.10 },
        { id: "s1_s2", from: "s1", to: "s2", cx: 0.47, cy: 0.84, width: 24, flow: 0.23 },

        { id: "n2_n3", from: "n2", to: "n3", cx: 0.67, cy: 0.22, width: 26, flow: 0.30 },
        { id: "m2_n3", from: "m2", to: "n3", cx: 0.66, cy: 0.38, width: 22, flow: 0.10 },
        { id: "m2_s3", from: "m2", to: "s3", cx: 0.66, cy: 0.62, width: 22, flow: 0.10 },
        { id: "s2_s3", from: "s2", to: "s3", cx: 0.67, cy: 0.78, width: 26, flow: 0.30 },

        { id: "n3_north", from: "n3", to: "chuteNorth", cx: 0.86, cy: 0.28, width: 34, flow: 0.5 },
        { id: "s3_south", from: "s3", to: "chuteSouth", cx: 0.86, cy: 0.72, width: 34, flow: 0.5 },
      ];

      this.gates = [
        { id: 1, label: "1", note: "C5", node: "j1", state: 0, freq: 523.25, pulse: 0, silt: 0 },
        { id: 2, label: "2", note: "D5", node: "n1", state: 0, freq: 587.33, pulse: 0, silt: 0 },
        { id: 3, label: "3", note: "E5", node: "m1", state: 0, freq: 659.25, pulse: 0, silt: 0 },
        { id: 4, label: "4", note: "F5", node: "s1", state: 0, freq: 698.46, pulse: 0, silt: 0 },
        { id: 5, label: "5", note: "G5", node: "n2", state: 0, freq: 783.99, pulse: 0, silt: 0 },
        { id: 6, label: "6", note: "A5", node: "m2", state: 0, freq: 880.0, pulse: 0, silt: 0 },
        { id: 7, label: "7", note: "B5", node: "s2", state: 0, freq: 987.77, pulse: 0, silt: 0 },
      ];
    } else {
      this.nodes = {
        inlet: { x: 0.04, y: 0.5 },
        j1: { x: 0.22, y: 0.5 },
        n1: { x: 0.42, y: 0.26 },
        m1: { x: 0.44, y: 0.5 },
        s1: { x: 0.42, y: 0.74 },
        n2: { x: 0.66, y: 0.28 },
        m2: { x: 0.64, y: 0.52 },
        s2: { x: 0.66, y: 0.72 },
        chuteNorth: { x: 0.96, y: 0.30 },
        chuteSouth: { x: 0.96, y: 0.70 },
      };

      this.channels = [
        { id: "inlet_j1", from: "inlet", to: "j1", cx: 0.13, cy: 0.5, width: 46, flow: 1.0 },
        { id: "j1_n1", from: "j1", to: "n1", cx: 0.30, cy: 0.30, width: 28, flow: 0.35 },
        { id: "j1_m1", from: "j1", to: "m1", cx: 0.33, cy: 0.50, width: 30, flow: 0.35 },
        { id: "j1_s1", from: "j1", to: "s1", cx: 0.30, cy: 0.70, width: 28, flow: 0.30 },
        { id: "n1_n2", from: "n1", to: "n2", cx: 0.54, cy: 0.20, width: 26, flow: 0.25 },
        { id: "n1_m2", from: "n1", to: "m2", cx: 0.54, cy: 0.38, width: 20, flow: 0.10 },
        { id: "m1_n2", from: "m1", to: "n2", cx: 0.52, cy: 0.36, width: 22, flow: 0.17 },
        { id: "m1_s2", from: "m1", to: "s2", cx: 0.52, cy: 0.64, width: 22, flow: 0.18 },
        { id: "s1_m2", from: "s1", to: "m2", cx: 0.54, cy: 0.62, width: 20, flow: 0.10 },
        { id: "s1_s2", from: "s1", to: "s2", cx: 0.54, cy: 0.80, width: 26, flow: 0.20 },
        { id: "n2_north", from: "n2", to: "chuteNorth", cx: 0.82, cy: 0.28, width: 36, flow: 0.5 },
        { id: "m2_north", from: "m2", to: "chuteNorth", cx: 0.78, cy: 0.38, width: 24, flow: 0.1 },
        { id: "m2_south", from: "m2", to: "chuteSouth", cx: 0.78, cy: 0.62, width: 24, flow: 0.1 },
        { id: "s2_south", from: "s2", to: "chuteSouth", cx: 0.82, cy: 0.72, width: 36, flow: 0.3 },
      ];

      this.gates = [
        { id: 1, label: "1", note: "C5", node: "j1", state: 0, freq: BELL_FREQUENCIES[0], pulse: 0, silt: 0 },
        { id: 2, label: "2", note: "D5", node: "n1", state: 0, freq: BELL_FREQUENCIES[1], pulse: 0, silt: 0 },
        { id: 3, label: "3", note: "E5", node: "m1", state: 0, freq: BELL_FREQUENCIES[2], pulse: 0, silt: 0 },
        { id: 4, label: "4", note: "G5", node: "s1", state: 0, freq: BELL_FREQUENCIES[3], pulse: 0, silt: 0 },
        { id: 5, label: "5", note: "A5", node: "m2", state: 0, freq: BELL_FREQUENCIES[4], pulse: 0, silt: 0 },
      ];
    }

    this.northFlow = 0.5;
    this.southFlow = 0.5;
    this.recomputeFlows();
  }

  setSupply(value) {
    this.supply = Math.max(0.3, Math.min(1.5, value));
  }

  cycleGate(gate) {
    // Cycle: 0 (balanced) -> -1 (North) -> 1 (South) -> 0
    if (gate.state === 0) gate.state = -1;
    else if (gate.state === -1) gate.state = 1;
    else gate.state = 0;

    gate.pulse = 1.0;
    this.recomputeFlows();
  }

  recomputeFlows() {
    const g = (id) => this.gates.find((x) => x.id === id).state;
    const g1 = g(1);
    const g2 = g(2);
    const g3 = g(3);
    const g4 = g(4);
    const g5 = g(5);

    // Split from j1
    let f_j1_n1 = 0.34 + (g1 === -1 ? 0.28 : g1 === 1 ? -0.18 : 0);
    let f_j1_s1 = 0.34 + (g1 === 1 ? 0.28 : g1 === -1 ? -0.18 : 0);
    let f_j1_m1 = Math.max(0.1, 1.0 - f_j1_n1 - f_j1_s1);

    // Normalize
    const sum1 = f_j1_n1 + f_j1_m1 + f_j1_s1;
    f_j1_n1 /= sum1;
    f_j1_m1 /= sum1;
    f_j1_s1 /= sum1;

    // From n1
    const r_n1_n2 = g2 === -1 ? 0.85 : g2 === 1 ? 0.45 : 0.7;
    const f_n1_n2 = f_j1_n1 * r_n1_n2;
    const f_n1_m2 = f_j1_n1 * (1 - r_n1_n2);

    // From m1
    const r_m1_n2 = g3 === -1 ? 0.8 : g3 === 1 ? 0.2 : 0.5;
    const f_m1_n2 = f_j1_m1 * r_m1_n2;
    const f_m1_s2 = f_j1_m1 * (1 - r_m1_n2);

    // From s1
    const r_s1_s2 = g4 === 1 ? 0.85 : g4 === -1 ? 0.45 : 0.7;
    const f_s1_s2 = f_j1_s1 * r_s1_s2;
    const f_s1_m2 = f_j1_s1 * (1 - r_s1_s2);

    // Totals at n2, m2, s2
    const f_n2 = f_n1_n2 + f_m1_n2;
    const f_m2 = f_n1_m2 + f_s1_m2;
    const f_s2 = f_m1_s2 + f_s1_s2;

    const r_m2_north = g5 === -1 ? 0.85 : g5 === 1 ? 0.15 : 0.5;
    const f_m2_north = f_m2 * r_m2_north;
    const f_m2_south = f_m2 * (1 - r_m2_north);

    this.northFlow = f_n2 + f_m2_north;
    this.southFlow = f_s2 + f_m2_south;

    const flowMap = {
      inlet_j1: 1.0,
      j1_n1: f_j1_n1,
      j1_m1: f_j1_m1,
      j1_s1: f_j1_s1,
      n1_n2: f_n1_n2,
      n1_m2: f_n1_m2,
      m1_n2: f_m1_n2,
      m1_s2: f_m1_s2,
      s1_m2: f_s1_m2,
      s1_s2: f_s1_s2,
      n2_n3: f_n2,
      m2_n3: f_m2_north,
      m2_s3: f_m2_south,
      s2_s3: f_s2,
      n3_north: f_n2 + f_m2_north,
      s3_south: f_s2 + f_m2_south,
      n2_north: f_n2,
      m2_north: f_m2_north,
      m2_south: f_m2_south,
      s2_south: f_s2,
    };

    for (const ch of this.channels) {
      let baseFlow = flowMap[ch.id] ?? 0.2;
      // Reduce flow through channels connected to silted/blocked floodgate locks
      const gateFrom = this.gates.find((gt) => gt.node === ch.from);
      const gateTo = this.gates.find((gt) => gt.node === ch.to);
      const maxSilt = Math.max(gateFrom ? gateFrom.silt : 0, gateTo ? gateTo.silt : 0);
      const siltFactor = maxSilt >= 0.9 ? 0.35 : 1 - maxSilt * 0.45;
      ch.flow = baseFlow * siltFactor;
    }
  }

  getPointOnChannel(ch, t, width, height) {
    const p0 = this.nodes[ch.from];
    const p2 = this.nodes[ch.to];
    const x0 = p0.x * width;
    const y0 = p0.y * height;
    const x1 = ch.cx * width;
    const y1 = ch.cy * height;
    const x2 = p2.x * width;
    const y2 = p2.y * height;

    const inv = 1 - t;
    const x = inv * inv * x0 + 2 * inv * t * x1 + t * t * x2;
    const y = inv * inv * y0 + 2 * inv * t * y1 + t * t * y2;
    return { x, y };
  }

  update(dt, accumulateSilt = false) {
    let changed = false;
    for (const gate of this.gates) {
      if (gate.pulse > 0) {
        gate.pulse = Math.max(0, gate.pulse - dt * 1.6);
      }
      if (accumulateSilt && gate.silt < 1) {
        const modeMult = this.mode === "hard" ? 1.45 : 1.0;
        const rate = (0.022 + (gate.id % 3) * 0.01) * modeMult;
        const prev = gate.silt;
        gate.silt = Math.min(1, gate.silt + rate * dt);
        if (Math.floor(prev * 10) !== Math.floor(gate.silt * 10) || (prev < 0.9 && gate.silt >= 0.9)) {
          changed = true;
        }
      }
    }
    if (changed) {
      this.recomputeFlows();
    }
  }

  draw(ctx, width, height, nearbyGateId = null, gateStatus = "LOCKED") {
    // Draw canal banks (outer)
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const ch of this.channels) {
      const p0 = this.nodes[ch.from];
      const p2 = this.nodes[ch.to];
      ctx.beginPath();
      ctx.moveTo(p0.x * width, p0.y * height);
      ctx.quadraticCurveTo(ch.cx * width, ch.cy * height, p2.x * width, p2.y * height);
      ctx.strokeStyle = "#1f2937";
      ctx.lineWidth = ch.width + 10;
      ctx.stroke();
    }

    // Draw canal water bed (inner)
    for (const ch of this.channels) {
      const p0 = this.nodes[ch.from];
      const p2 = this.nodes[ch.to];
      ctx.beginPath();
      ctx.moveTo(p0.x * width, p0.y * height);
      ctx.quadraticCurveTo(ch.cx * width, ch.cy * height, p2.x * width, p2.y * height);
      const alpha = Math.min(1, (0.28 + ch.flow * 0.72) * (0.45 + this.supply * 0.55));
      ctx.strokeStyle = `rgba(14, 116, 144, ${alpha.toFixed(2)})`;
      ctx.lineWidth = ch.width;
      ctx.stroke();
    }

    // Draw output chute labels
    this.drawChuteLabel(ctx, this.nodes.chuteNorth.x * width - 16, this.nodes.chuteNorth.y * height, "NORTH CHUTE", this.northFlow);
    this.drawChuteLabel(ctx, this.nodes.chuteSouth.x * width - 16, this.nodes.chuteSouth.y * height, "SOUTH CHUTE", this.southFlow);

    // Draw Bell Array Acoustic Gates
    for (const gate of this.gates) {
      const n = this.nodes[gate.node];
      const gx = n.x * width;
      const gy = n.y * height;

      // Acoustic ripple
      if (gate.pulse > 0) {
        const rippleRadius = 18 + (1 - gate.pulse) * 55;
        ctx.beginPath();
        ctx.arc(gx, gy, rippleRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(242, 204, 96, ${(gate.pulse * 0.8).toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Highlight ring if player is in strike range
      if (gate.id === nearbyGateId) {
        ctx.beginPath();
        ctx.arc(gx, gy, 24, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(242, 204, 96, 0.9)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#f2cc60";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`[E] Strike (${gate.note})`, gx, gy - 28);
      }

      // Bell housing
      ctx.beginPath();
      ctx.arc(gx, gy, 17, 0, Math.PI * 2);
      ctx.fillStyle = "#161b22";
      ctx.fill();
      ctx.lineWidth = 2.5;
      if (gateStatus === "LOCKED") {
        ctx.strokeStyle = "#f85149";
      } else if (gateStatus === "ACTIVATING") {
        ctx.strokeStyle = "#f2cc60";
      } else {
        ctx.strokeStyle = gate.state === 0 ? "#3fb950" : gate.state === -1 ? "#58a6ff" : "#3fb950";
      }
      ctx.stroke();

      // Direction indicator
      ctx.fillStyle = "#e6edf3";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const arrow = gateStatus !== "OPEN" ? "🔒" : gate.state === -1 ? "▲" : gate.state === 1 ? "▼" : "●";
      ctx.fillText(gateStatus !== "OPEN" ? `${gate.label}` : `${gate.label}${arrow}`, gx, gy);

      // Gate status mini-tag below bell
      const blocked = gate.silt >= 0.9;
      const preBlockWarn = gate.silt >= 0.78 && !blocked;
      const silted = gate.silt >= 0.55;
      const preSiltWarn = gate.silt >= 0.42 && !silted;
      if (silted || preSiltWarn) {
        ctx.beginPath();
        ctx.arc(gx, gy, 21, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * gate.silt);
        ctx.strokeStyle = blocked ? "#f59e0b" : preBlockWarn ? "#fb7185" : silted ? "#d97706" : "#facc15";
        ctx.lineWidth = preBlockWarn ? 4.5 : 3.5;
        ctx.stroke();
      }
      ctx.font = "700 9px system-ui, sans-serif";
      if (blocked) {
        ctx.fillStyle = "#f59e0b";
        ctx.fillText("BLOCKED", gx, gy + 26);
      } else if (preBlockWarn) {
        ctx.fillStyle = "#fb7185";
        ctx.fillText("⚠ LOCKING", gx, gy + 26);
      } else if (silted) {
        ctx.fillStyle = "#fbbf24";
        ctx.fillText("SILT", gx, gy + 26);
      } else if (preSiltWarn) {
        ctx.fillStyle = "#facc15";
        ctx.fillText("⚠ SILTING", gx, gy + 26);
      } else {
        ctx.fillStyle =
          gateStatus === "LOCKED" ? "#f85149" : gateStatus === "ACTIVATING" ? "#f2cc60" : "#7ee787";
        ctx.fillText(gateStatus, gx, gy + 26);
      }
    }

    ctx.restore();
  }

  drawChuteLabel(ctx, x, y, title, flow) {
    ctx.save();
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.fillStyle = "#e6edf3";
    ctx.fillText(title, x, y - 30);

    ctx.font = "600 14px system-ui, sans-serif";
    ctx.fillStyle = "#79c0ff";
    ctx.fillText(`${Math.round(flow * 100)}%`, x, y - 14);
    ctx.restore();
  }
}
