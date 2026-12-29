export class WaterflowSystem {
  constructor(delta, count = 260) {
    this.delta = delta;
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle(true));
    }
  }

  pickWeightedChannel() {
    let total = 0;
    for (const ch of this.delta.channels) {
      total += ch.flow;
    }
    let r = Math.random() * total;
    for (const ch of this.delta.channels) {
      r -= ch.flow;
      if (r <= 0) return ch;
    }
    return this.delta.channels[0];
  }

  createParticle(randomT = false) {
    const ch = this.pickWeightedChannel();
    return {
      ch,
      t: randomT ? Math.random() : 0,
      offset: (Math.random() - 0.5) * 0.65,
      speed: 0.25 + Math.random() * 0.25,
      size: 1.8 + Math.random() * 2.0,
    };
  }

  update(dt) {
    const supply = this.delta.supply ?? 1.0;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const flowBoost = (0.4 + p.ch.flow * 1.1) * supply;
      p.t += p.speed * flowBoost * dt;
      if (p.t >= 1) {
        this.particles[i] = this.createParticle(false);
      }
    }
  }

  draw(ctx, width, height) {
    const supply = this.delta.supply ?? 1.0;
    const alpha = Math.min(0.95, 0.35 + supply * 0.45);
    ctx.save();
    for (const p of this.particles) {
      const pos = this.delta.getPointOnChannel(p.ch, p.t, width, height);
      const yOffset = p.offset * (p.ch.width * 0.5);

      ctx.beginPath();
      ctx.arc(pos.x, pos.y + yOffset, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(165, 243, 252, ${alpha.toFixed(2)})`;
      ctx.fill();
    }
    ctx.restore();
  }
}
