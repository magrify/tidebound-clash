// Keyboard input for two local players on one keyboard, plus menu keys.

const P1_KEYS = { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', light: 'KeyF', heavy: 'KeyG', special: 'KeyH' };
const P2_KEYS = { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', light: 'KeyK', heavy: 'KeyL', special: 'KeyM' };
const P2_SPECIAL_ALT = 'Semicolon';

export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    this.anyPressed = false;
    window.addEventListener('keydown', (e) => {
      if (e.code.startsWith('Arrow')) e.preventDefault();
      if (!e.repeat) { this.pressed.add(e.code); this.anyPressed = true; }
      this.down.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    window.addEventListener('blur', () => this.down.clear());
  }
  endFrame() { this.pressed.clear(); this.anyPressed = false; }
  axis(map) { return (this.down.has(map.right) ? 1 : 0) - (this.down.has(map.left) ? 1 : 0); }
  playerState(index) {
    const map = index === 0 ? P1_KEYS : P2_KEYS;
    const special = this.pressed.has(map.special) || (index === 1 && this.pressed.has(P2_SPECIAL_ALT));
    return {
      move: this.axis(map),
      jump: this.pressed.has(map.jump),
      block: this.down.has(map.block),
      light: this.pressed.has(map.light),
      heavy: this.pressed.has(map.heavy),
      special,
    };
  }
  startPressed() { return this.anyPressed; }
}
