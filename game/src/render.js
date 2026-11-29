// Ember Clash — render.js
// One job: everything the player sees, drawn on one canvas.
// Stage, fighters, health bars, timer, meters, sparks and every screen
// (title, round intro, KO, match end) are drawn here from game state.

import { WORLD, STAGE } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
  }

  clear() {
    this.ctx.clearRect(0, 0, WORLD.width, WORLD.height);
  }

  drawStage(torches) {
    const ctx = this.ctx;
    const sky = ctx.createLinearGradient(0, 0, 0, WORLD.groundY);
    sky.addColorStop(0, STAGE.skyTop);
    sky.addColorStop(0.55, STAGE.skyMid);
    sky.addColorStop(1, STAGE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WORLD.width, WORLD.groundY + 2);

    // Low sun and drifting clouds.
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath();
    ctx.arc(700, 330, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 180, 0.35)';
    ctx.beginPath();
    ctx.arc(700, 330, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let i = 0; i < 3; i++) {
      const cx = ((this.time * 0.12 + i * 330) % 1100) - 70;
      ctx.beginPath();
      ctx.ellipse(cx, 96 + i * 38, 70, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Volcano ridge, far then near.
    ctx.fillStyle = STAGE.mountainFar;
    ctx.beginPath();
    ctx.moveTo(0, WORLD.groundY);
    ctx.lineTo(120, 300); ctx.lineTo(210, 380); ctx.lineTo(330, 290);
    ctx.lineTo(430, 400); ctx.lineTo(560, 320); ctx.lineTo(700, 410);
    ctx.lineTo(830, 300); ctx.lineTo(960, 380); ctx.lineTo(960, WORLD.groundY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = STAGE.mountainNear;
    ctx.beginPath();
    ctx.moveTo(0, WORLD.groundY);
    ctx.lineTo(90, 380); ctx.lineTo(240, 430); ctx.lineTo(420, 360);
    ctx.lineTo(600, 430); ctx.lineTo(780, 370); ctx.lineTo(960, 430);
    ctx.lineTo(960, WORLD.groundY);
    ctx.closePath(); ctx.fill();

    // Arena floor.
    const floor = ctx.createLinearGradient(0, WORLD.groundY, 0, WORLD.height);
    floor.addColorStop(0, STAGE.floorTop);
    floor.addColorStop(1, STAGE.floorFront);
    ctx.fillStyle = floor;
    ctx.fillRect(0, WORLD.groundY, WORLD.width, WORLD.height - WORLD.groundY);
    ctx.fillStyle = 'rgba(255, 180, 90, 0.25)';
    ctx.fillRect(0, WORLD.groundY, WORLD.width, 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 170, WORLD.groundY + 12);
      ctx.lineTo(i * 170 + 60, WORLD.height);
      ctx.stroke();
    }

    // Braziers at both ends, flames flickering.
    for (const tx of [70, WORLD.width - 70]) {
      const flick = Math.sin(this.time * 0.35 + tx) * 4;
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(tx - 14, WORLD.groundY - 26, 28, 26);
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.moveTo(tx - 12, WORLD.groundY - 24);
      ctx.quadraticCurveTo(tx - 16, WORLD.groundY - 52 - flick, tx, WORLD.groundY - 58 - flick);
      ctx.quadraticCurveTo(tx + 16, WORLD.groundY - 52 - flick, tx + 12, WORLD.groundY - 24);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff7a18';
      ctx.beginPath();
      ctx.moveTo(tx - 6, WORLD.groundY - 24);
      ctx.quadraticCurveTo(tx - 8, WORLD.groundY - 42 - flick, tx, WORLD.groundY - 46 - flick);
      ctx.quadraticCurveTo(tx + 8, WORLD.groundY - 42 - flick, tx + 6, WORLD.groundY - 24);
      ctx.closePath(); ctx.fill();
    }
    void torches;
  }

  drawFighter(f) {
    const ctx = this.ctx;
    const d = f.def;
    const x = f.x;
    const y = f.y;
    const w = f.width;
    const h = f.height;
    const dir = f.facing;
    const flash = f.flash > 0;

    ctx.save();
    if (f.state === 'ko') {
      // Fallen flat on the ground.
      ctx.translate(x + w / 2, WORLD.groundY - 12);
      ctx.rotate(dir * 0.06);
      ctx.fillStyle = flash ? '#ffffff' : d.dark;
      ctx.fillRect(-w / 2, -16, w, 24);
      ctx.fillStyle = flash ? '#ffffff' : d.body;
      ctx.beginPath();
      ctx.arc(w / 2 - 6, -8, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const bob = f.state === 'walk' ? Math.sin(f.walkCycle * 0.45) * 2 : Math.sin(this.time * 0.06) * 1.5;
    const crouch = f.state === 'block' ? 12 : 0;
    const lean = f.state === 'walk' ? dir * 4 : 0;
    const topY = y - h + crouch - bob * 0.2;
    const cx = x + w / 2;

    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, WORLD.groundY + 8, w * 0.62, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs.
    ctx.strokeStyle = flash ? '#ffffff' : d.dark;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    const step = f.state === 'walk' ? Math.sin(f.walkCycle * 0.45) * 10 : 0;
    ctx.beginPath();
    ctx.moveTo(cx - 6, topY + 62);
    ctx.lineTo(cx - 10 + step, y - 2);
    ctx.moveTo(cx + 6, topY + 62);
    ctx.lineTo(cx + 10 - step, y - 2);
    ctx.stroke();

    // Torso — Ember is broad-shouldered, Rime wears a long coat.
    ctx.fillStyle = flash ? '#ffffff' : d.body;
    if (d.id === 'rime') {
      ctx.beginPath();
      ctx.moveTo(cx - 17, topY + 66);
      ctx.lineTo(cx - 14, topY + 22);
      ctx.lineTo(cx + 14, topY + 22);
      ctx.lineTo(cx + 17, topY + 66);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - 19, topY + 20);
      ctx.lineTo(cx + 19, topY + 20);
      ctx.lineTo(cx + 15, topY + 66);
      ctx.lineTo(cx - 15, topY + 66);
      ctx.closePath(); ctx.fill();
    }
    // Belt / trim.
    ctx.fillStyle = flash ? '#ffffff' : d.trim;
    ctx.fillRect(cx - 16, topY + 58, 32, 5);

    // Head.
    ctx.fillStyle = flash ? '#ffffff' : d.skin;
    ctx.beginPath();
    ctx.arc(cx + lean, topY + 10, 13, 0, Math.PI * 2);
    ctx.fill();
    // Hair: Ember's flame spikes, Rime's frost hood.
    if (d.id === 'ember') {
      ctx.fillStyle = flash ? '#ffffff' : d.hair;
      ctx.beginPath();
      ctx.moveTo(cx - 13, topY + 8);
      ctx.lineTo(cx - 16, topY - 12);
      ctx.lineTo(cx - 6, topY - 2);
      ctx.lineTo(cx - 2, topY - 16);
      ctx.lineTo(cx + 4, topY - 4);
      ctx.lineTo(cx + 10, topY - 14);
      ctx.lineTo(cx + 13, topY + 6);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = flash ? '#ffffff' : d.dark;
      ctx.beginPath();
      ctx.arc(cx, topY + 8, 16, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : d.trim;
      ctx.beginPath();
      ctx.moveTo(cx - 16, topY + 8);
      ctx.lineTo(cx - 20, topY - 12);
      ctx.lineTo(cx - 8, topY + 2);
      ctx.closePath(); ctx.fill();
    }
    // Eyes face the opponent.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(cx + dir * 5, topY + 9, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Arms — pose depends on state.
    ctx.strokeStyle = flash ? '#ffffff' : d.body;
    ctx.lineWidth = 8;
    const armY = topY + 30;
    if (f.state === 'block') {
      ctx.beginPath();
      ctx.moveTo(cx - 8, armY);
      ctx.lineTo(cx + dir * 20, armY - 6);
      ctx.moveTo(cx + 8, armY + 6);
      ctx.lineTo(cx + dir * 20, armY + 10);
      ctx.stroke();
      // Guard shimmer.
      ctx.strokeStyle = 'rgba(159,216,255,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx + dir * 24, armY + 2, 16, -1.2, 1.2);
      ctx.stroke();
    } else if (f.attack && f.attack.kind === 'light') {
      const reach = f.attack.timer >= f.attack.move.startup ? 34 : 12;
      ctx.beginPath();
      ctx.moveTo(cx, armY);
      ctx.lineTo(cx + dir * reach, armY - 2);
      ctx.stroke();
      ctx.fillStyle = flash ? '#ffffff' : d.skin;
      ctx.beginPath();
      ctx.arc(cx + dir * reach, armY - 2, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.attack && f.attack.kind === 'heavy') {
      const swing = f.attack.timer >= f.attack.move.startup ? 1 : 0;
      ctx.beginPath();
      ctx.moveTo(cx - 6, topY + 62);
      ctx.lineTo(cx + dir * (swing ? 46 : 14), y - 34);
      ctx.stroke();
    } else if (f.attack && f.attack.kind === 'special') {
      ctx.beginPath();
      ctx.moveTo(cx, armY);
      ctx.lineTo(cx + dir * 26, armY - 10);
      ctx.stroke();
      ctx.fillStyle = d.glow;
      ctx.beginPath();
      ctx.arc(cx + dir * 30, armY - 12, 9 + Math.sin(this.time * 0.4) * 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const swing = f.state === 'walk' ? Math.sin(f.walkCycle * 0.45) * 6 : 0;
      ctx.beginPath();
      ctx.moveTo(cx - 12, armY);
      ctx.lineTo(cx - 18 + swing, armY + 22);
      ctx.moveTo(cx + 12, armY);
      ctx.lineTo(cx + 18 - swing, armY + 22);
      ctx.stroke();
    }

    // Name tag under the fighter.
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(cx - 30, y + 14, 60, 15);
    ctx.fillStyle = d.trim;
    ctx.fillText(d.name, cx, y + 25);
    ctx.restore();
  }

  drawProjectiles(projectiles) {
    const ctx = this.ctx;
    for (const p of projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spin);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = i % 2 === 0 ? p.radius + 6 : p.radius - 4;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawParticles(particles) {
    const ctx = this.ctx;
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  drawFloatTexts(texts) {
    const ctx = this.ctx;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    for (const t of texts) {
      ctx.globalAlpha = Math.min(1, t.life / 20);
      ctx.fillStyle = t.color;
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 3;
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  drawHud(a, b, timeLeft, round) {
    const ctx = this.ctx;
    ctx.textAlign = 'left';
    // Health bars.
    this.healthBar(36, 26, 380, a);
    this.healthBar(544, 26, 380, b, true);
    // Timer.
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.arc(480, 46, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.max(0, Math.ceil(timeLeft))), 480, 56);
    // Round pips.
    this.roundPips(36, 58, a.wins);
    this.roundPips(924, 58, b.wins, true);
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'center';
    ctx.fillText(`ROUND ${round}`, 480, 96);
    // Meter bars.
    this.meterBar(36, 78, 380, a);
    this.meterBar(544, 78, 380, b, true);
  }

  healthBar(x, y, w, f, flip) {
    const ctx = this.ctx;
    const ratio = Math.max(0, f.hp / f.maxHp);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x - 3, y - 3, w + 6, 24);
    ctx.fillStyle = '#3d0a0a';
    ctx.fillRect(x, y, w, 18);
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#ffe259');
    grad.addColorStop(1, '#ff7518');
    ctx.fillStyle = grad;
    if (flip) {
      ctx.fillRect(x + w * (1 - ratio), y, w * ratio, 18);
    } else {
      ctx.fillRect(x, y, w * ratio, 18);
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 3, y - 3, w + 6, 24);
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillText(f.def.name, flip ? x + w : x, y + 15);
  }

  roundPips(x, y, wins, flip) {
    const ctx = this.ctx;
    for (let i = 0; i < 2; i++) {
      const px = flip ? x - i * 22 : x + i * 22;
      ctx.fillStyle = i < wins ? '#ffd166' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(px, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  meterBar(x, y, w, f, flip) {
    const ctx = this.ctx;
    const ratio = f.meter / f.maxMeter;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x, y, w, 10);
    ctx.fillStyle = f.meter >= 30 ? f.def.glow : '#7a7a7a';
    if (flip) ctx.fillRect(x + w * (1 - ratio), y, w * ratio, 10);
    else ctx.fillRect(x, y, w * ratio, 10);
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#cfe9ff';
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillText(f.def.specialName.toUpperCase() + (f.meter >= 30 ? ' READY' : ''), flip ? x + w : x, y + 22);
  }

  centerBanner(lines, sub) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 190, WORLD.width, 150);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 64px sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 8;
    ctx.strokeText(lines, 480, 268);
    ctx.fillText(lines, 480, 268);
    if (sub) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(sub, 480, 308);
    }
  }

  drawTitle() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(20, 6, 40, 0.55)';
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 84px sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 10;
    ctx.strokeText('EMBER CLASH', 480, 170);
    ctx.fillText('EMBER CLASH', 480, 170);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('A two-player arena brawl — fire meets frost', 480, 214);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#ffe9c4';
    ctx.fillText('EMBER  —  A / D move · W jump · S block · F jab · G kick · H Ember Bolt', 480, 268);
    ctx.fillText('RIME  —  ← / → move · ↑ jump · ↓ block · K jab · L kick · M Frost Shard', 480, 296);
    ctx.fillText('First to win 2 rounds takes the match. Blocking stops chip damage only.', 480, 324);
    const pulse = 0.6 + Math.sin(this.time * 0.12) * 0.4;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('PRESS ENTER TO FIGHT', 480, 392);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#cfe9ff';
    ctx.font = '14px sans-serif';
    ctx.fillText('Best of 3 rounds · 60 seconds per round · Special costs 30 meter', 480, 430);
  }

  drawMatchEnd(winner) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(10, 4, 24, 0.6)';
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = winner.def.trim;
    ctx.font = 'bold 72px sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 10;
    ctx.strokeText(`${winner.def.name} WINS!`, 480, 240);
    ctx.fillText(`${winner.def.name} WINS!`, 480, 240);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`${winner.def.title} takes the Ember Clash crown.`, 480, 288);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#ffe9c4';
    ctx.fillText('Press ENTER to play again', 480, 340);
  }

  drawControlsHint() {
    const ctx = this.ctx;
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · H special      P2: ←/→ move · ↑ jump · ↓ block · K jab · L kick · M special', 480, 530);
  }
}
