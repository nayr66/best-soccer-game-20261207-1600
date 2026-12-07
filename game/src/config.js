// config.js — every fixed number, team, kit and formation in one place.
export const VIEW = { width: 1280, height: 720 };
export const PITCH = { left: 96, right: 1184, top: 124, bottom: 626 };
export const GOAL = { depth: 34, top: 318, bottom: 432, postRadius: 5 };
export const MATCH = { minutes: 90, secondsPerMinute: 2, halfMinute: 45 };
export const BALL = { radius: 9, friction: 0.42, maxHeight: 92, gravity: 520 };
export const PLAYER = { radius: 15, walkSpeed: 196, sprintSpeed: 292, tackleRange: 34 };

export const TEAMS = [
  {
    id: 'herons', short: 'HER', name: 'Cobalt Herons', attackDirection: 1,
    shirt: '#0e9bb5', shirtDark: '#076b80', stripe: '#e8fbff', shorts: '#123a5c',
    socks: '#e8fbff', skin: ['#8a5a3b', '#c98d64', '#5d3a26', '#e0aa7e'],
    banner: 'HERONS FLY TOGETHER',
  },
  {
    id: 'foxes', short: 'FOX', name: 'Ember Foxes', attackDirection: -1,
    shirt: '#f26b21', shirtDark: '#b33d08', stripe: '#2b1608', shorts: '#20140d',
    socks: '#ffd166', skin: ['#c98d64', '#5d3a26', '#e0aa7e', '#8a5a3b'],
    banner: 'FOXES NEVER SIT BACK',
  },
];

// 2-3-1: a keeper, two defenders, three midfielders who shape the move, one striker.
export const FORMATION_231 = [
  { role: 'GK', name: 'Vale', number: 1, x: 0.045, y: 0.50, pace: 0.82 },
  { role: 'LB', name: 'Ito', number: 3, x: 0.20, y: 0.28, pace: 0.98 },
  { role: 'RB', name: 'Marsh', number: 4, x: 0.20, y: 0.72, pace: 0.96 },
  { role: 'LM', name: 'Sorin', number: 7, x: 0.40, y: 0.20, pace: 1.05 },
  { role: 'CM', name: 'Ade', number: 8, x: 0.38, y: 0.50, pace: 1.00 },
  { role: 'RM', name: 'Kova', number: 11, x: 0.40, y: 0.80, pace: 1.07 },
  { role: 'ST', name: 'Rune', number: 9, x: 0.60, y: 0.50, pace: 1.10 },
];
export const FORMATION_321 = [
  { role: 'GK', name: 'Vale', number: 1, x: 0.045, y: 0.50, pace: 0.82 },
  { role: 'CB', name: 'Ito', number: 3, x: 0.18, y: 0.24, pace: 0.98 },
  { role: 'CB', name: 'Marsh', number: 4, x: 0.16, y: 0.50, pace: 0.96 },
  { role: 'CB', name: 'Sorin', number: 7, x: 0.18, y: 0.76, pace: 1.00 },
  { role: 'CM', name: 'Ade', number: 8, x: 0.40, y: 0.34, pace: 1.00 },
  { role: 'CM', name: 'Kova', number: 11, x: 0.40, y: 0.66, pace: 1.05 },
  { role: 'ST', name: 'Rune', number: 9, x: 0.60, y: 0.50, pace: 1.10 },
];
export const FOX_NAMES = ['Bram', 'Osei', 'Tull', 'Pell', 'Varga', 'Nix', 'Dario'];
export const CONTROLS_LINE = 'WASD move · SPACE pass · L through ball · hold K / click shoot · E press · Q switch · SHIFT sprint · T shape';
export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const pitchX = (fraction) => PITCH.left + fraction * (PITCH.right - PITCH.left);
export const pitchY = (fraction) => PITCH.top + fraction * (PITCH.bottom - PITCH.top);
export function formatClock(minuteFloat) {
  const totalSeconds = Math.max(0, Math.floor(minuteFloat * 60));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
