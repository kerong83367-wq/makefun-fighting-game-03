// Ember Clash — combat.js
// One job: decide when attacks land, move projectiles, and spawn the
// sparks, embers and floating numbers that make a hit read.
// It reads fighters, never draws them — render.js owns drawing.

import { WORLD } from './config.js';

export class Projectile {
  constructor(x, y, dir, owner, color, name) {
    this.x = x;
    this.y = y;
    this.dir = dir;
    this.owner = owner;
    this.color = color;
    this.name = name;
    this.speed = 7;
    this.radius = 14;
    this.damage = 9;
    this.dead = false;
    this.spin = 0;
  }

  update() {
    this.x += this.dir * this.speed;
    this.spin += 0.3;
    if (this.x < -30 || this.x > WORLD.width + 30) this.dead = true;
  }
}

export class Particle {
  constructor(x, y, vx, vy, life, size, color) {
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.life = life; this.maxLife = life;
    this.size = size; this.color = color;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.15;
    this.life -= 1;
  }
}

export class FloatText {
  constructor(x, y, text, color) {
    this.x = x; this.y = y;
    this.text = text; this.color = color;
    this.life = 40;
  }

  update() {
    this.y -= 0.8;
    this.life -= 1;
  }
}

export class Combat {
  constructor() {
    this.projectiles = [];
    this.particles = [];
    this.texts = [];
    this.hitstop = 0;
    this.shake = 0;
  }

  reset() {
    this.projectiles = [];
    this.particles = [];
    this.texts = [];
    this.hitstop = 0;
    this.shake = 0;
  }

  sparkBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 4;
      this.particles.push(new Particle(
        x, y,
        Math.cos(angle) * speed, Math.sin(angle) * speed - 1,
        14 + Math.floor(Math.random() * 12),
        2 + Math.random() * 3,
        color,
      ));
    }
  }

  emberDrift(x, y) {
    this.particles.push(new Particle(
      x + (Math.random() * 40 - 20), y,
      (Math.random() - 0.5) * 0.5, -0.4 - Math.random() * 0.6,
      50 + Math.floor(Math.random() * 40),
      1.5 + Math.random() * 2,
      Math.random() < 0.5 ? '#ffb347' : '#ff7a18',
    ));
  }

  // Attack hitbox: a box in front of the attacker, only during active frames.
  attackBox(fighter) {
    const move = fighter.attack.move;
    const reach = move.range;
    const front = fighter.facing === 1
      ? fighter.x + fighter.width
      : fighter.x - reach;
    return {
      x: front,
      y: fighter.y - fighter.height + 18,
      w: reach,
      h: 70,
    };
  }

  bodiesOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  defenderBox(fighter) {
    return { x: fighter.x, y: fighter.y - fighter.height, w: fighter.width, h: fighter.height };
  }

  resolveStrike(attacker, defender, inputDef, sounds) {
    if (!attacker.attack || attacker.attack.hasHit) return;
    const move = attacker.attack.move;
    const t = attacker.attack.timer;
    if (t < move.startup || t >= move.startup + move.active) return;
    if (defender.state === 'ko') return;
    const box = this.attackBox(attacker);
    if (!this.bodiesOverlap(box, this.defenderBox(defender))) return;

    attacker.attack.hasHit = true;
    const fromLeft = attacker.centerX < defender.centerX;
    if (defender.isBlocking(inputDef, attacker)) {
      defender.takeChip(1, fromLeft);
      defender.gainMeter(6);
      attacker.gainMeter(3);
      this.sparkBurst(defender.centerX, defender.y - 70, '#9fd8ff', 8);
      this.texts.push(new FloatText(defender.centerX, defender.y - 130, 'BLOCK', '#9fd8ff'));
      sounds.block();
      this.hitstop = 3;
      this.shake = 2;
    } else {
      defender.takeHit(move, fromLeft);
      attacker.gainMeter(move.meter);
      defender.gainMeter(4);
      this.sparkBurst(defender.centerX, defender.y - 70, attacker.def.glow, 16);
      this.texts.push(new FloatText(defender.centerX, defender.y - 130, `-${move.damage}`, '#ffffff'));
      if (move.damage >= 12) sounds.kick(); else sounds.punch();
      this.hitstop = move.damage >= 12 ? 7 : 5;
      this.shake = move.damage >= 12 ? 6 : 3;
    }
  }

  maybeFireSpecial(fighter, sounds) {
    if (!fighter.attack || fighter.attack.kind !== 'special' || fighter.attack.fired) return;
    const move = fighter.attack.move;
    if (fighter.attack.timer < move.startup) return;
    fighter.attack.fired = true;
    const px = fighter.facing === 1 ? fighter.x + fighter.width + 10 : fighter.x - 10;
    this.projectiles.push(new Projectile(
      px, fighter.y - 72, fighter.facing, fighter, fighter.def.specialColor, fighter.def.specialName,
    ));
    this.sparkBurst(px, fighter.y - 72, fighter.def.specialColor, 10);
  }

  resolveProjectiles(defender, inputDef, sounds) {
    for (const p of this.projectiles) {
      p.update();
      if (p.dead) continue;
      if (p.owner === defender) continue;
      if (defender.state === 'ko') continue;
      const box = { x: p.x - p.radius, y: p.y - p.radius, w: p.radius * 2, h: p.radius * 2 };
      if (!this.bodiesOverlap(box, this.defenderBox(defender))) continue;
      p.dead = true;
      const fromLeft = p.x < defender.centerX;
      if (defender.isBlocking(inputDef, p.owner)) {
        defender.takeChip(1, fromLeft);
        this.sparkBurst(p.x, p.y, '#9fd8ff', 8);
        sounds.block();
      } else {
        defender.takeHit({ damage: p.damage, knockback: 5 }, fromLeft);
        p.owner.gainMeter(8);
        this.sparkBurst(p.x, p.y, p.color, 18);
        this.texts.push(new FloatText(defender.centerX, defender.y - 130, `-${p.damage}`, '#ffffff'));
        sounds.punch();
        this.hitstop = 5;
        this.shake = 4;
      }
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);
  }

  update() {
    for (const p of this.particles) p.update();
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const t of this.texts) t.update();
    this.texts = this.texts.filter((t) => t.life > 0);
    if (this.hitstop > 0) this.hitstop -= 1;
    if (this.shake > 0) this.shake -= 1;
  }
}
