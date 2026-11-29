// Ember Clash — config.js
// One job: every tunable number and the two fighters' identities.
// Nothing here touches the DOM, the canvas, or the network.

export const WORLD = {
  width: 960,
  height: 540,
  groundY: 462,
  gravity: 0.9,
  walkSpeed: 3.4,
  jumpVelocity: -14.5,
  roundTime: 60,
  roundsToWin: 2,
  fighterWidth: 56,
  fighterHeight: 108,
};

export const MOVE_TABLE = {
  light: { startup: 4, active: 3, recovery: 9, range: 64, damage: 6, knockback: 3, hitstun: 12, meter: 8, label: 'Jab' },
  heavy: { startup: 10, active: 4, recovery: 18, range: 88, damage: 12, knockback: 7, hitstun: 20, meter: 12, label: 'Round Kick' },
  special: { startup: 13, active: 2, recovery: 22, range: 0, damage: 9, knockback: 5, hitstun: 16, meter: -30, cost: 30, label: 'Ember Bolt' },
};

export const FIGHTERS = {
  ember: {
    id: 'ember',
    name: 'EMBER',
    title: 'the Spark Brawler',
    body: '#e8491d',
    dark: '#8f1d05',
    trim: '#ffb347',
    glow: '#ff7a18',
    skin: '#f2c094',
    hair: '#ffcf3f',
    speed: 3.6,
    jump: -15,
    specialName: 'Ember Bolt',
    specialColor: '#ff8c1a',
    taunt: 'Catch fire!',
  },
  rime: {
    id: 'rime',
    name: 'RIME',
    title: 'the Frost Duelist',
    body: '#2f7fd0',
    dark: '#123a6b',
    trim: '#aee6ff',
    glow: '#5ec8ff',
    skin: '#dfe9f5',
    hair: '#cfe9ff',
    speed: 3.1,
    jump: -14,
    specialName: 'Frost Shard',
    specialColor: '#6fd2ff',
    taunt: 'Stay frosty.',
  },
};

export const STAGE = {
  skyTop: '#2b1055',
  skyMid: '#7597de',
  skyLow: '#ff9a5c',
  mountainFar: '#4a2b63',
  mountainNear: '#33203f',
  floorTop: '#5a3a28',
  floorFront: '#2e1a12',
  torchFlame: '#ffb347',
};
