export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 18;
    this.speed = 360; // pixels per second
    this.color = "#58a6ff";
    this.vx = 0;
    this.vy = 0;
  }

  update(dt, input, bounds) {
    let dx = 0;
    let dy = 0;

    if (input.keys.has("ArrowUp") || input.keys.has("KeyW")) dy -= 1;
    if (input.keys.has("ArrowDown") || input.keys.has("KeyS")) dy += 1;
    if (input.keys.has("ArrowLeft") || input.keys.has("KeyA")) dx -= 1;
    if (input.keys.has("ArrowRight") || input.keys.has("KeyD")) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy);
      this.vx = (dx / length) * this.speed;
      this.vy = (dy / length) * this.speed;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    } else if (input.pointer.active) {
      const toX = input.pointer.x - this.x;
      const toY = input.pointer.y - this.y;
      const dist = Math.hypot(toX, toY);
      if (dist > 4) {
        const step = Math.min(dist, this.speed * dt);
        this.x += (toX / dist) * step;
        this.y += (toY / dist) * step;
      }
    }

    // Keep player inside responsive canvas bounds
    this.x = Math.max(this.radius, Math.min(bounds.width - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(bounds.height - this.radius, this.y));
  }

  draw(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 16;
    ctx.fill();

    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.restore();
  }
}

export class Orb {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.baseRadius = 10;
    this.radius = this.baseRadius;
    this.pulseTime = Math.random() * Math.PI * 2;
    this.color = "#f2cc60";
  }

  update(dt) {
    this.pulseTime += dt * 4;
    this.radius = this.baseRadius + Math.sin(this.pulseTime) * 2;
  }

  draw(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.restore();
  }
}

export class Particle {
  constructor(x, y, color) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 140;
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.radius = 2 + Math.random() * 3;
    this.life = 0.45 + Math.random() * 0.25;
    this.maxLife = this.life;
    this.color = color;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }

  draw(ctx) {
    const alpha = Math.max(0, this.life / this.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }
}
