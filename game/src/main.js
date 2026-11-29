// Ember Clash — main.js
// One job: own the game loop and the match state machine.
// Title -> round intro -> fight -> round end -> match end, plus the
// deterministic ?shot= setups the maker uses to photograph the game.

import { WORLD, FIGHTERS } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Fighter } from './fighters.js';
import { Combat } from './combat.js';
import { Renderer } from './render.js';

const canvas = document.getElementById('game');
const renderer = new Renderer(canvas);
const input = new Input();
const sounds = new SoundBank();
const combat = new Combat();

const ember = new Fighter(FIGHTERS.ember, 260, 1);
const rime = new Fighter(FIGHTERS.rime, 644, -1);

const match = {
  phase: 'title', // title | intro | fight | roundEnd | matchEnd
  phaseTime: 0,
  round: 1,
  timeLeft: WORLD.roundTime,
  timerAcc: 0,
  winner: null,
  roundWinner: null,
  banner: '',
  sub: '',
};

function setPhase(phase, banner, sub) {
  match.phase = phase;
  match.phaseTime = 0;
  match.banner = banner || '';
  match.sub = sub || '';
}

function startRound() {
  ember.reset(260, 1);
  rime.reset(644, -1);
  combat.reset();
  match.timeLeft = WORLD.roundTime;
  match.timerAcc = 0;
  match.roundWinner = null;
  setPhase('intro', `ROUND ${match.round}`, 'First to 2 round wins takes the match');
  sounds.bell();
}

function startMatch() {
  ember.wins = 0;
  rime.wins = 0;
  match.round = 1;
  match.winner = null;
  startRound();
}

function endRound(winner, reason) {
  match.roundWinner = winner;
  winner.wins += 1;
  winner.state = 'win';
  winner.stateTime = 0;
  const loser = winner === ember ? rime : ember;
  if (loser.state !== 'ko') { loser.state = 'ko'; loser.stateTime = 0; }
  setPhase('roundEnd', `${winner.def.name} TAKES ROUND ${match.round}`, reason);
  sounds.ko();
  combat.shake = 8;
}

function endMatch(winner) {
  match.winner = winner;
  setPhase('matchEnd', `${winner.def.name} WINS!`, '');
}

function updateFight() {
  const a = input.readPlayer('ember');
  const b = input.readPlayer('rime');
  ember.faceOpponent(rime);
  rime.faceOpponent(ember);
  ember.update(a, rime, sounds);
  rime.update(b, ember, sounds);
  combat.maybeFireSpecial(ember, sounds);
  combat.maybeFireSpecial(rime, sounds);
  combat.resolveStrike(ember, rime, b, sounds);
  combat.resolveStrike(rime, ember, a, sounds);
  combat.resolveProjectiles(rime, b, sounds);
  combat.resolveProjectiles(ember, a, sounds);
  combat.update();

  // Round timer ticks once a second.
  match.timerAcc += 1;
  if (match.timerAcc >= 60) {
    match.timerAcc = 0;
    match.timeLeft -= 1;
  }

  // Push fighters apart so they cannot stand inside each other.
  const overlap = (ember.x + ember.width) - rime.x;
  const gap = 8;
  if (ember.centerX < rime.centerX && overlap > gap) {
    const push = (overlap - gap) / 2;
    ember.x -= push;
    rime.x += push;
  } else if (rime.centerX < ember.centerX && (rime.x + rime.width) - ember.x > gap) {
    const push = ((rime.x + rime.width) - ember.x - gap) / 2;
    rime.x -= push;
    ember.x += push;
  }

  // Ambient embers drifting up from the braziers.
  if (Math.random() < 0.3) combat.emberDrift(Math.random() < 0.5 ? 70 : WORLD.width - 70, WORLD.groundY - 40);

  if (ember.hp <= 0 && rime.hp <= 0) {
    endRound(ember.hp >= rime.hp ? ember : rime, 'Double K.O. — the higher health wins it');
  } else if (ember.hp <= 0) {
    endRound(rime, 'K.O.! Rime lands the final blow');
  } else if (rime.hp <= 0) {
    endRound(ember, 'K.O.! Ember lands the final blow');
  } else if (match.timeLeft <= 0) {
    const winner = ember.hp === rime.hp ? null : (ember.hp > rime.hp ? ember : rime);
    if (winner) endRound(winner, 'Time! The healthier fighter takes the round');
    else endRound(ember, 'Time! Dead even — Ember takes it on the tiebreak');
  }
}

function update() {
  match.phaseTime += 1;
  renderer.time += 1;

  if (match.phase === 'title') {
    combat.update();
    if (Math.random() < 0.2) combat.emberDrift(Math.random() < 0.5 ? 70 : WORLD.width - 70, WORLD.groundY - 40);
    if (input.confirmPressed()) {
      sounds.unlock();
      startMatch();
    }
  } else if (match.phase === 'intro') {
    if (match.phaseTime > 110) setPhase('fight', '', '');
  } else if (match.phase === 'fight') {
    if (combat.hitstop > 0) {
      combat.hitstop -= 1;
      return;
    }
    updateFight();
  } else if (match.phase === 'roundEnd') {
    combat.update();
    if (match.phaseTime > 150) {
      if (match.roundWinner.wins >= WORLD.roundsToWin) endMatch(match.roundWinner);
      else { match.round += 1; startRound(); }
    }
  } else if (match.phase === 'matchEnd') {
    combat.update();
    if (input.confirmPressed()) startMatch();
  }
}

function render() {
  renderer.clear();
  const shakeX = combat.shake > 0 ? (Math.random() * 2 - 1) * combat.shake : 0;
  const shakeY = combat.shake > 0 ? (Math.random() * 2 - 1) * combat.shake : 0;
  renderer.ctx.save();
  renderer.ctx.translate(shakeX, shakeY);
  renderer.drawStage();
  if (match.phase !== 'title') {
    renderer.drawFighter(ember);
    renderer.drawFighter(rime);
    renderer.drawProjectiles(combat.projectiles);
    renderer.drawParticles(combat.particles);
    renderer.drawFloatTexts(combat.texts);
    renderer.drawHud(ember, rime, match.timeLeft, match.round);
    renderer.drawControlsHint();
  } else {
    renderer.drawFighter(ember);
    renderer.drawFighter(rime);
    renderer.drawParticles(combat.particles);
  }
  if (match.phase === 'intro') renderer.centerBanner(match.banner, match.sub);
  if (match.phase === 'fight' && match.phaseTime < 40) {
    renderer.centerBanner('FIGHT!', '');
  }
  if (match.phase === 'roundEnd') renderer.centerBanner(match.banner, match.sub);
  if (match.phase === 'matchEnd' && match.winner) renderer.drawMatchEnd(match.winner);
  if (match.phase === 'title') renderer.drawTitle();
  renderer.ctx.restore();
}

function frame() {
  update();
  render();
  input.endFrame();
  requestAnimationFrame(frame);
}

// Deterministic setups for the maker's screenshots. These call the same
// state the real game reaches; they only skip the button presses.
function applyShotSetup() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return;
  sounds.unlock();
  if (shot === 'title') {
    ember.reset(300, 1);
    rime.reset(604, -1);
    ember.state = 'idle';
    rime.state = 'idle';
    setPhase('title', '', '');
  } else if (shot === 'fight') {
    startMatch();
    setPhase('fight', '', '');
    match.phaseTime = 50;
    ember.hp = 82;
    rime.hp = 64;
    ember.meter = 55;
    rime.meter = 40;
    ember.x = 330;
    rime.x = 560;
    ember.facing = 1;
    rime.facing = -1;
    rime.startAttack('heavy');
    combat.sparkBurst(560, 380, '#5ec8ff', 10);
  } else if (shot === 'special') {
    startMatch();
    setPhase('fight', '', '');
    match.phaseTime = 50;
    ember.hp = 70;
    rime.hp = 88;
    ember.meter = 45;
    rime.meter = 90;
    ember.x = 220;
    rime.x = 640;
    ember.facing = 1;
    rime.facing = -1;
    ember.startAttack('special');
    ember.attack.timer = 13;
    combat.maybeFireSpecial(ember, sounds);
    combat.sparkBurst(400, 390, '#ff8c1a', 14);
  } else if (shot === 'ko') {
    startMatch();
    setPhase('fight', '', '');
    ember.hp = 46;
    rime.hp = 0;
    rime.state = 'ko';
    rime.stateTime = 30;
    ember.wins = 1;
    rime.wins = 0;
    match.round = 2;
    ember.x = 380;
    rime.x = 560;
    ember.facing = 1;
    rime.facing = -1;
    ember.state = 'win';
    combat.sparkBurst(580, 400, '#ff7a18', 20);
    endRound(ember, 'K.O.! Ember lands the final blow');
    match.phaseTime = 60;
  }
}

// Small read-only handle so an automated play-test can check the game.
window.__ember = {
  phase: () => match.phase,
  hp: () => ({ ember: ember.hp, rime: rime.hp }),
  pos: () => ({ ember: ember.x, rime: rime.x }),
  wins: () => ({ ember: ember.wins, rime: rime.wins }),
  state: () => ({ ember: ember.state, rime: rime.state }),
  projectiles: () => combat.projectiles.length,
};

applyShotSetup();
requestAnimationFrame(frame);
