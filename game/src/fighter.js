// One fighter: movement, jumping, blocking, attacks with real ranges,
// hitboxes and hurtboxes, knockback and hit stun.

import { ARENA, MOVES } from './config.js';

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.startX = x;
    this.facing = facing;
    this.roundsWon = 0;
    this.reset();
  }
  reset() {
    this.x = this.startX;
    this.y = ARENA.floorY - this.def.height;
    this.vx = 0; this.vy = 0;
    this.health = 100;
    this.state = 'idle';
    this.stateTime = 0;
    this.attack = null;
    this.attackHasHit = false;
    this.specialCooldown = 0;
    this.flash = 0;
  }
  resetForRound() { this.reset(); }
  get w() { return this.def.width; }
  get h() { return this.def.height; }
  get hurtbox() { return { x: this.x - this.w / 2, y: this.y, w: this.w, h: this.h }; }
  get blocking() { return this.state === 'block'; }
  get busy() { return this.state === 'attack' || this.state === 'hit' || this.state === 'ko'; }

  attackBox(moveName) {
    const move = MOVES[moveName];
    const reach = move.range * this.def.reachScale;
    const front = this.x + this.facing * (this.w / 2);
    return {
      x: this.facing > 0 ? front : front - reach,
      y: this.y + (moveName === 'heavy' ? 26 : 40),
      w: reach,
      h: moveName === 'heavy' ? 34 : 26,
    };
  }

  startAttack(moveName) {
    const move = MOVES[moveName];
    this.state = 'attack';
    this.attack = moveName;
    this.stateTime = 0;
    this.attackHasHit = false;
    if (moveName === 'special') this.specialCooldown = move.cooldown;
    return move;
  }

  update(input, opponent) {
    if (this.specialCooldown > 0) this.specialCooldown -= 1;
    if (this.flash > 0) this.flash -= 1;
    this.stateTime += 1;
    if (this.x < opponent.x) this.facing = 1; else if (this.x > opponent.x) this.facing = -1;

    if (this.state === 'ko') return;
    if (this.state === 'hit') {
      if (this.stateTime > 14) this.state = 'idle';
    } else if (this.state === 'attack') {
      const move = MOVES[this.attack];
      if (this.stateTime > move.startup + move.active + move.recovery) { this.state = 'idle'; this.attack = null; }
    } else if (input.block && this.onGround()) {
      this.state = 'block';
    } else {
      this.state = 'idle';
      if (input.light) this.startAttack('light');
      else if (input.heavy) this.startAttack('heavy');
      else if (input.special && this.specialCooldown <= 0) this.startAttack('special');
      else if (input.jump && this.onGround()) { this.vy = -this.def.jump; }
    }

    if (!this.busy && this.state !== 'block') this.vx = input.move * this.def.speed;
    else if (this.state === 'block') this.vx = 0;
    else this.vx *= 0.8;

    this.x += this.vx;
    this.vy += ARENA.gravity;
    this.y += this.vy;
    const ground = ARENA.floorY - this.h;
    if (this.y >= ground) { this.y = ground; this.vy = 0; }
    this.x = Math.max(ARENA.wallLeft + this.w / 2, Math.min(ARENA.wallRight - this.w / 2, this.x));
  }
  onGround() { return this.y >= ARENA.floorY - this.h - 0.5; }

  takeHit(moveName, attacker, effects, sound) {
    const move = MOVES[moveName];
    let damage = Math.round(move.damage * attacker.def.damageScale);
    const midY = this.y + 52;
    if (this.blocking) {
      damage = Math.max(0, Math.floor(damage * 0.15));
      this.health -= damage;
      this.x += attacker.facing * move.knockback * 0.5;
      effects.burst(this.x - this.facing * this.w / 2, midY, '#9fd8ff', false);
      effects.damageText(this.x, this.y - 12, 'BLOCK', '#9fd8ff');
      sound.playBlock();
      return { damage, blocked: true };
    }
    this.health -= damage;
    this.state = 'hit'; this.stateTime = 0; this.attack = null;
    this.flash = 6;
    this.x += attacker.facing * move.knockback;
    this.vy = moveName === 'heavy' ? -3.5 : -1.2;
    effects.burst(this.x - attacker.facing * this.w / 2, midY, '#ffe14d', moveName !== 'light');
    effects.damageText(this.x, this.y - 12, String(damage), '#ffe14d');
    sound.playHit(moveName !== 'light');
    if (this.health <= 0) { this.health = 0; this.state = 'ko'; }
    return { damage, blocked: false };
  }

  draw(ctx) {
    const d = this.def;
    const x = this.x, top = this.y, h = this.h, w = this.w;
    const crouch = this.state === 'block';
    const bodyTop = top + (crouch ? 16 : 0);
    ctx.save();
    if (this.flash > 0) ctx.globalAlpha = 0.65;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(x, ARENA.floorY + 8, w * 0.62, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.dark;
    const legSwing = this.state === 'idle' && !this.onGround() ? 4 : 0;
    ctx.fillRect(x - w / 2 + 5, top + h - 30 + legSwing, 15, 30 - legSwing);
    ctx.fillRect(x + w / 2 - 20, top + h - 30 - legSwing, 15, 30 + legSwing);
    ctx.fillStyle = this.flash > 0 ? '#ffffff' : d.body;
    ctx.fillRect(x - w / 2, bodyTop + 28, w, h - 58);
    ctx.fillStyle = d.trim;
    ctx.fillRect(x - w / 2, bodyTop + 28, w, 9);
    ctx.fillStyle = d.skin;
    ctx.beginPath(); ctx.arc(x, bodyTop + 15, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.dark;
    ctx.fillRect(x - 14, bodyTop + 1, 28, 7);
    const shoulderY = bodyTop + 40;
    ctx.strokeStyle = this.flash > 0 ? '#ffffff' : d.body;
    ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath();
    if (this.state === 'attack' && this.attack) {
      const move = MOVES[this.attack];
      const t = this.stateTime;
      const extended = t > move.startup && t <= move.startup + move.active;
      const reach = extended ? move.range * d.reachScale : 16;
      const handY = this.attack === 'heavy' ? shoulderY + 4 : shoulderY + 14;
      ctx.moveTo(x + this.facing * 10, shoulderY);
      ctx.lineTo(x + this.facing * (w / 2 + reach), handY);
    } else if (this.state === 'block') {
      ctx.moveTo(x + this.facing * 10, shoulderY);
      ctx.lineTo(x + this.facing * (w / 2 + 8), shoulderY + 16);
    } else {
      ctx.moveTo(x + this.facing * 8, shoulderY);
      ctx.lineTo(x + this.facing * 18, shoulderY + 26);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - this.facing * 10, shoulderY);
    ctx.lineTo(x - this.facing * 20, shoulderY + 26);
    ctx.stroke();
    if (this.state === 'block') {
      ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(x + this.facing * (w / 2 + 10), bodyTop + 52, 30, -1.1, 1.1); ctx.stroke();
    }
    if (this.state === 'ko') {
      ctx.fillStyle = '#10131f'; ctx.font = 'bold 13px Verdana, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('x x', x, bodyTop + 18);
    }
    ctx.restore();
  }
}
