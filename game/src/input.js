// Ember Clash — input.js
// One job: turn raw keyboard events into per-player held / just-pressed sets.
// No game logic lives here; the fighters only read what this reports.

const PLAYER_KEYS = {
  ember: {
    left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
    light: 'KeyF', heavy: 'KeyG', special: 'KeyH',
  },
  rime: {
    left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
    light: 'KeyK', heavy: 'KeyL', special: 'KeyM',
  },
};

export class Input {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.anyKey = false;
    this.onKeyDown = (event) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
      if (!this.held.has(event.code)) this.pressed.add(event.code);
      this.held.add(event.code);
      this.anyKey = true;
    };
    this.onKeyUp = (event) => {
      this.held.delete(event.code);
    };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  // Snapshot one player's controls for this frame, then clear edge triggers.
  readPlayer(fighterId) {
    const keys = PLAYER_KEYS[fighterId];
    const state = {
      left: this.held.has(keys.left),
      right: this.held.has(keys.right),
      up: this.held.has(keys.up),
      down: this.held.has(keys.down),
      light: this.pressed.has(keys.light),
      heavy: this.pressed.has(keys.heavy),
      special: this.pressed.has(keys.special),
    };
    return state;
  }

  endFrame() {
    this.pressed.clear();
    this.anyKey = false;
  }

  confirmPressed() {
    return this.pressed.has('Enter') || this.pressed.has('Space');
  }
}
