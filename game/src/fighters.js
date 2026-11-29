// Ember Clash — fighters.js
// One job: one fighter's body, state machine and movement.
// A fighter knows how to walk, jump, block, attack and get hit; it never
// decides whether a hit lands — combat.js owns that.

import { WORLD, MOVE_TABLE } from './config.js';

export const FIGHTER_STATES = ['idle', 'walk', 'jump', 'attack', 'block', 'hit', 'ko', 'win'];

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.x = x;
    this.y = WORLD.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 = faces right, -1 = faces left
    this.width = WORLD.fighterWidth;
    this.height = WORLD.fighterHeight;
    this.hp = 100;
    this.maxHp = 100;
    this.meter = 20;
    this.maxMeter = 100;
    this.wins = 0;
    this.state = 'idle';
    this.stateTime = 0;
    this.attack = null; // { kind, phase, timer, hasHit }
    this.walkCycle = 0;
    this.onGround = true;
    this.flash = 0;
    this.tauntLine = def.taunt;
  }

  get centerX() { return this.x + this.width / 2; }
  get feetY() { return this.y; }

  reset(x, facing) {
    this.x = x;
    this.y = WORLD.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = this.maxHp;
    this.meter = 20;
    this.state = 'idle';
    this.stateTime = 0;
    this.attack = null;
    this.flash = 0;
    this.onGround = true;
  }

  isBusy() {
    return this.state === 'attack' || this.state === 'hit' || this.state === 'ko' || this.state === 'win';
  }

  isBlocking(input, opponent) {
    if (this.state === 'block') return true;
    if (!input || this.state !== 'idle' && this.state !== 'walk') return false;
    // Hold away from the opponent (or hold down) to block.
    const away = opponent.centerX > this.centerX ? input.left : input.right;
    return away || input.down;
  }

  startAttack(kind) {
    const move = MOVE_TABLE[kind];
    if (!move) return false;
    if (kind === 'special' && this.meter < move.cost) return false;
    if (kind === 'special') this.meter -= move.cost;
    this.attack = { kind, move, timer: 0, hasHit: false, fired: false };
    this.state = 'attack';
    this.stateTime = 0;
    return true;
  }

  takeHit(move, fromLeft) {
    this.hp = Math.max(0, this.hp - move.damage);
    this.state = 'hit';
    this.stateTime = 0;
    this.attack = null;
    this.flash = 6;
    this.vx = fromLeft ? move.knockback : -move.knockback;
    if (this.hp <= 0) {
      this.state = 'ko';
      this.stateTime = 0;
      this.vx = fromLeft ? 6 : -6;
    }
  }

  takeChip(damage, fromLeft) {
    this.hp = Math.max(0, this.hp - damage);
    this.state = 'hit';
    this.stateTime = 0;
    this.attack = null;
    this.flash = 4;
    this.vx = fromLeft ? 1.5 : -1.5;
    if (this.hp <= 0) {
      this.state = 'ko';
      this.stateTime = 0;
    }
  }

  gainMeter(amount) {
    this.meter = Math.max(0, Math.min(this.maxMeter, this.meter + amount));
  }

  update(input, opponent, sounds) {
    this.stateTime += 1;
    if (this.flash > 0) this.flash -= 1;

    if (this.state === 'ko' || this.state === 'win') {
      this.applyPhysics();
      return;
    }

    if (this.state === 'hit') {
      if (this.stateTime >= 12) { this.state = 'idle'; this.stateTime = 0; }
      this.applyPhysics();
      return;
    }

    if (this.state === 'attack') {
      this.attack.timer += 1;
      const total = this.attack.move.startup + this.attack.move.active + this.attack.move.recovery;
      if (this.attack.timer >= total) {
        this.attack = null;
        this.state = 'idle';
        this.stateTime = 0;
      }
      this.applyPhysics();
      return;
    }

    // Free states: idle / walk / jump / block.
    const away = opponent.centerX > this.centerX ? input.left : input.right;
    const toward = opponent.centerX > this.centerX ? input.right : input.left;
    const wantBlock = away || input.down;

    if (input.light) {
      if (this.startAttack('light')) sounds.whiff();
    } else if (input.heavy) {
      if (this.startAttack('heavy')) sounds.whiff();
    } else if (input.special) {
      if (this.startAttack('special')) sounds.fireball();
    } else if (input.up && this.onGround) {
      this.vy = this.def.jump;
      this.onGround = false;
      this.state = 'jump';
      this.stateTime = 0;
      sounds.jump();
    } else if (wantBlock && this.onGround) {
      this.state = 'block';
      this.stateTime = 0;
      this.vx = 0;
    } else if ((input.left || input.right) && this.onGround) {
      const dir = input.left ? -1 : 1;
      this.vx = dir * this.def.speed;
      this.state = 'walk';
      this.walkCycle += 1;
    } else {
      this.vx = 0;
      if (this.onGround) this.state = 'idle';
    }

    this.applyPhysics();
  }

  applyPhysics() {
    this.x += this.vx;
    this.y += this.vy;
    if (!this.onGround) {
      this.vy += WORLD.gravity;
      if (this.y >= WORLD.groundY) {
        this.y = WORLD.groundY;
        this.vy = 0;
        this.onGround = true;
        if (this.state === 'jump') { this.state = 'idle'; this.stateTime = 0; }
      }
    }
    const minX = 24;
    const maxX = WORLD.width - 24 - this.width;
    if (this.x < minX) this.x = minX;
    if (this.x > maxX) this.x = maxX;
    // Friction on knockback while grounded.
    if (this.state === 'hit' || this.state === 'ko') {
      this.vx *= 0.86;
      if (Math.abs(this.vx) < 0.2) this.vx = 0;
    }
  }

  faceOpponent(opponent) {
    if (this.state === 'idle' || this.state === 'walk' || this.state === 'block') {
      this.facing = opponent.centerX >= this.centerX ? 1 : -1;
    }
  }
}
