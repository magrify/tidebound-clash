// Tidebound Clash: a two player harbour fighting game.
// Title, best of three rounds, a timer, KO and timeout endings, a match
// winner screen and play again. Two players share one keyboard, and an
// optional simple AI can drive Player 2.

import { ARENA, FIGHTER_DEFS, MOVES, CONTROLS_TEXT } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Fighter } from './fighter.js';
import { Effects, Projectile, boxesOverlap } from './effects.js';
import { drawStage } from './stage.js';
import { drawHud, drawCenterText } from './hud.js';
import { SimpleAi } from './ai.js';
import { readShotMode, stageShotScene } from './shots.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

export class Game {
  constructor() {
    this.input = new Input();
    this.sound = new SoundBank();
    this.effects = new Effects();
    this.ai = new SimpleAi();
    this.aiOn = false;
    this.fighters = [
      new Fighter(FIGHTER_DEFS[0], 250, 1),
      new Fighter(FIGHTER_DEFS[1], 710, -1),
    ];
    this.projectiles = [];
    this.phase = 'title';
    this.phaseTime = 0;
    this.round = 1;
    this.secondsLeft = ARENA.roundSeconds;
    this.frameInSecond = 0;
    this.hitstop = 0;
    this.roundWinner = null;
    this.matchWinner = null;
    this.time = 0;
    canvas.addEventListener('pointerdown', () => this.handleStart());
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Digit1') this.aiOn = !this.aiOn;
      if (e.code === 'Enter' || e.code === 'Space') this.handleStart();
    });
  }

  handleStart() {
    this.sound.unlock();
    if (this.phase === 'title') this.startMatch();
    else if (this.phase === 'matchEnd') this.startMatch();
  }

  startMatch() {
    for (const f of this.fighters) f.roundsWon = 0;
    this.round = 1;
    this.matchWinner = null;
    this.startRound();
  }

  startRound() {
    for (const f of this.fighters) f.resetForRound();
    this.fighters[0].x = 250; this.fighters[1].x = 710;
    this.projectiles = [];
    this.secondsLeft = ARENA.roundSeconds;
    this.frameInSecond = 0;
    this.roundWinner = null;
    this.phase = 'intro';
    this.phaseTime = 0;
    this.sound.playBell();
  }

  spawnSpecial(fighter) {
    const p = new Projectile(
      fighter.x + fighter.facing * (fighter.w / 2 + 18),
      fighter.y + 48, fighter.facing, fighter, fighter.def.trim);
    this.projectiles.push(p);
    this.sound.playSpecial();
  }

  tryHits(attacker, defender) {
    if (attacker.state !== 'attack' || !attacker.attack || attacker.attackHasHit) return;
    if (attacker.attack === 'special') return;
    const move = MOVES[attacker.attack];
    const t = attacker.stateTime;
    if (t <= move.startup || t > move.startup + move.active) return;
    if (!boxesOverlap(attacker.attackBox(attacker.attack), defender.hurtbox)) return;
    attacker.attackHasHit = true;
    const result = defender.takeHit(attacker.attack, attacker, this.effects, this.sound);
    this.hitstop = result.blocked ? 2 : move.hitstop;
    if (defender.health <= 0) this.endRound(attacker);
  }

  updateProjectiles() {
    for (const p of this.projectiles) {
      p.update();
      const defender = this.fighters[0] === p.owner ? this.fighters[1] : this.fighters[0];
      if (!p.dead && boxesOverlap(p.hitbox, defender.hurtbox)) {
        p.dead = true;
        const fake = { facing: p.dir, def: p.owner.def };
        const wasState = defender.state;
        defender.takeHit('special', fake, this.effects, this.sound);
        if (wasState === 'block' || defender.state === 'block') defender.state = defender.health > 0 ? 'idle' : 'ko';
        this.hitstop = MOVES.special.hitstop;
        if (defender.health <= 0) this.endRound(p.owner);
      }
      if (p.x < 10 || p.x > ARENA.width - 10) p.dead = true;
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);
  }

  endRound(winner) {
    if (this.phase !== 'fight') return;
    this.roundWinner = winner;
    winner.roundsWon += 1;
    this.phase = 'roundEnd';
    this.phaseTime = 0;
    this.sound.playKo();
    if (winner.roundsWon >= ARENA.roundsToWin) this.matchWinner = winner;
  }

  update() {
    this.time += 1;
    this.phaseTime += 1;
    this.effects.update();
    this.sound.updateMusic(this.phase === 'fight');

    if (this.phase === 'intro' && this.phaseTime > 105) { this.phase = 'fight'; this.phaseTime = 0; }
    if (this.phase === 'roundEnd' && this.phaseTime > 170) {
      if (this.matchWinner) this.phase = 'matchEnd';
      else { this.round += 1; this.startRound(); }
      this.phaseTime = 0;
    }
    if (this.phase !== 'fight') return;
    if (this.hitstop > 0) { this.hitstop -= 1; return; }

    this.frameInSecond += 1;
    if (this.frameInSecond >= 60) {
      this.frameInSecond = 0;
      this.secondsLeft -= 1;
      if (this.secondsLeft <= 0) {
        const [a, b] = this.fighters;
        this.endRound(a.health === b.health ? a : (a.health > b.health ? a : b));
        return;
      }
    }

    const p1 = this.input.playerState(0);
    let p2 = this.input.playerState(1);
    if (this.aiOn) p2 = this.ai.control(this.fighters[1], this.fighters[0]);
    const before = this.fighters.map((f) => f.attack + ':' + f.stateTime);
    this.fighters[0].update(p1, this.fighters[1]);
    this.fighters[1].update(p2, this.fighters[0]);
    this.fighters.forEach((f, i) => {
      const started = f.state === 'attack' && f.stateTime === 1 && before[i] !== f.attack + ':1';
      if (started && f.attack === 'special') this.spawnSpecial(f);
      if (started && f.attack !== 'special') this.sound.playSwing();
      if (started && (p1.jump || p2.jump)) this.sound.playJump();
    });
    this.tryHits(this.fighters[0], this.fighters[1]);
    this.tryHits(this.fighters[1], this.fighters[0]);
    this.updateProjectiles();
    const [a, b] = this.fighters;
    if (a.hurtbox.x + a.hurtbox.w > b.hurtbox.x && a.hurtbox.x < b.hurtbox.x + b.hurtbox.w && Math.abs(a.y - b.y) < 60) {
      const push = a.x < b.x ? -1.5 : 1.5;
      a.x += push; b.x -= push;
    }
  }

  draw() {
    ctx.save();
    if (this.effects.shake > 0) ctx.translate((Math.random() - 0.5) * this.effects.shake, (Math.random() - 0.5) * this.effects.shake);
    drawStage(ctx, ARENA.width, ARENA.height, ARENA.floorY, this.time);
    for (const p of this.projectiles) p.draw(ctx);
    for (const f of this.fighters) f.draw(ctx);
    this.effects.draw(ctx);
    ctx.restore();
    drawHud(ctx, this.fighters, this.secondsLeft, this.round, this.aiOn);
    if (this.phase === 'title') this.drawTitle();
    if (this.phase === 'intro') drawCenterText(ctx, this.phaseTime < 62 ? 'ROUND ' + this.round : 'FIGHT', this.phaseTime < 62 ? 'First to win ' + ARENA.roundsToWin + ' rounds' : '');
    if (this.phase === 'roundEnd') drawCenterText(ctx, 'K.O.', this.roundWinner.def.name + ' takes the round');
    if (this.phase === 'matchEnd') this.drawMatchEnd();
    if (this.phase === 'fight') this.drawMoveHints();
  }

  drawMoveHints() {
    ctx.fillStyle = 'rgba(10,12,24,0.5)';
    ctx.fillRect(0, ARENA.height - 34, ARENA.width, 34);
    ctx.fillStyle = '#cdd6ee'; ctx.font = '12px Verdana, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('P1  A/D move  W jump  S block  F light  G heavy  H special', 14, ARENA.height - 13);
    ctx.textAlign = 'right';
    ctx.fillText('P2  Arrows move  Down block  K light  L heavy  M special   1: AI on/off', ARENA.width - 14, ARENA.height - 13);
  }

  drawTitle() {
    ctx.fillStyle = 'rgba(10,12,24,0.72)'; ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 64px Verdana, sans-serif';
    ctx.fillText('TIDEBOUND CLASH', 480, 128);
    ctx.fillStyle = '#ffffff'; ctx.font = '20px Verdana, sans-serif';
    ctx.fillText('Two harbour rivals. One dock. Best of three rounds.', 480, 164);
    ctx.font = '17px Verdana, sans-serif'; ctx.textAlign = 'left';
    let y = 224;
    for (const [who, keys] of CONTROLS_TEXT) {
      ctx.fillStyle = '#7df0e6'; ctx.fillText(who, 190, y);
      ctx.fillStyle = '#ffffff'; ctx.fillText(keys, 420, y);
      y += 30;
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 21px Verdana, sans-serif';
    ctx.fillText('Light is fast and short. Heavy reaches further. Special flies furthest.', 480, 386);
    ctx.fillStyle = '#ffffff'; ctx.font = '19px Verdana, sans-serif';
    ctx.fillText('Press Enter or click to fight. Press 1 any time to toggle the AI for Player 2.', 480, 424);
    ctx.fillStyle = '#9aa5c4'; ctx.font = '14px Verdana, sans-serif';
    ctx.fillText('MARLO hits harder and reaches longer. VESKA is quicker on her feet.', 480, 462);
  }

  drawMatchEnd() {
    ctx.fillStyle = 'rgba(10,12,24,0.66)'; ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 54px Verdana, sans-serif';
    ctx.fillText(this.matchWinner.def.name + ' WINS THE MATCH', 480, 218);
    ctx.fillStyle = '#ffffff'; ctx.font = '21px Verdana, sans-serif';
    ctx.fillText(this.matchWinner.def.title + ' takes it ' + this.matchWinner.roundsWon + ' rounds to ' +
      (this.fighters[0] === this.matchWinner ? this.fighters[1].roundsWon : this.fighters[0].roundsWon), 480, 262);
    ctx.font = '19px Verdana, sans-serif';
    ctx.fillText('Press Enter or click to play again', 480, 312);
  }
}

const game = new Game();
const shotMode = readShotMode();
if (shotMode) stageShotScene(game, shotMode);
window.__tidebound = game;

function frame() {
  game.update();
  game.draw();
  game.input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
