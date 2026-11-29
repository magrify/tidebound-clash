// A simple readable AI for Player 2, toggled with the 1 key.
// It walks in, keeps a fighting distance, blocks sometimes and picks
// light, heavy or special by range, so one person can practise alone.

export class SimpleAi {
  constructor() { this.think = 0; this.plan = { move: 0, block: false }; }
  control(me, foe) {
    const idle = { move: 0, jump: false, block: false, light: false, heavy: false, special: false };
    if (me.state === 'ko' || foe.state === 'ko') return idle;
    this.think -= 1;
    const dist = Math.abs(foe.x - me.x);
    const toward = foe.x > me.x ? 1 : -1;
    if (this.think <= 0) {
      this.think = 10 + Math.floor(Math.random() * 12);
      this.plan = { move: 0, block: false };
      if (foe.state === 'attack' && dist < 170 && Math.random() < 0.55) this.plan.block = true;
      else if (dist > 300) this.plan.move = toward;
      else if (dist > 105) { this.plan.move = toward; if (Math.random() < 0.2) this.plan.jump = true; }
      else if (Math.random() < 0.12) this.plan.move = -toward;
      else {
        const roll = Math.random();
        if (me.specialCooldown <= 0 && dist > 140 && roll < 0.3) this.plan.special = true;
        else if (roll < 0.62) this.plan.light = true;
        else this.plan.heavy = true;
      }
    }
    return { ...idle, ...this.plan, jump: !!this.plan.jump, light: !!this.plan.light, heavy: !!this.plan.heavy, special: !!this.plan.special };
  }
}
