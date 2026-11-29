// Hit sparks, floating damage text, screen shake and projectiles.

export class Effects {
  constructor() {
    this.sparks = [];
    this.texts = [];
    this.shake = 0;
  }
  burst(x, y, color, big) {
    const n = big ? 16 : 9;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const s = 1.5 + Math.random() * (big ? 5 : 3);
      this.sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, life: 14 + Math.random() * 8, color });
    }
    this.shake = Math.max(this.shake, big ? 7 : 4);
  }
  damageText(x, y, text, color) { this.texts.push({ x, y, text, color, life: 42 }); }
  update() {
    for (const s of this.sparks) { s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.life -= 1; }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const t of this.texts) { t.y -= 0.8; t.life -= 1; }
    this.texts = this.texts.filter((t) => t.life > 0);
    if (this.shake > 0) this.shake *= 0.82; if (this.shake < 0.4) this.shake = 0;
  }
  draw(ctx) {
    for (const s of this.sparks) {
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
    }
    ctx.font = 'bold 17px Verdana, sans-serif';
    ctx.textAlign = 'center';
    for (const t of this.texts) { ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); }
  }
}

export class Projectile {
  constructor(x, y, dir, owner, color) {
    this.x = x; this.y = y; this.dir = dir; this.owner = owner; this.color = color;
    this.speed = 7.5; this.life = 46; this.dead = false; this.damage = 11;
  }
  get hitbox() { return { x: this.x - 14, y: this.y - 12, w: 28, h: 24 }; }
  update() { this.x += this.dir * this.speed; this.life -= 1; if (this.life <= 0) this.dead = true; }
  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.beginPath(); ctx.arc(this.x, this.y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(this.x - this.dir * 3, this.y - 3, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = this.color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(this.x - this.dir * 26, this.y); ctx.lineTo(this.x - this.dir * 12, this.y); ctx.stroke();
  }
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
