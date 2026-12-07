// shots.js — deterministic screenshot scenes: the move, the rising shot, the goal, full time.
import { burstConfetti, showBanner } from './effects.js';
import { givePossession } from './team-ai.js';

function place(state, team, index, x, y, stamina = 0.82) {
  const player = state.players[team * 7 + index];
  player.x = x; player.y = y; player.vx = 0; player.vy = 0;
  player.stamina = stamina;
  player.facing = team === 0 ? 0 : Math.PI;
  return player;
}
function spreadTeams(state) {
  // Herons in teal attacking right; Foxes in orange defending their goal.
  place(state, 0, 0, 150, 375, 0.94);
  place(state, 0, 1, 330, 235, 0.78);
  place(state, 0, 2, 345, 520, 0.81);
  place(state, 0, 3, 585, 190, 0.72);
  place(state, 0, 4, 620, 405, 0.76);
  place(state, 0, 5, 965, 218, 0.69);
  place(state, 0, 6, 835, 365, 0.64);
  place(state, 1, 0, 1132, 375, 0.92);
  place(state, 1, 1, 985, 300, 0.74);
  place(state, 1, 2, 990, 465, 0.77);
  place(state, 1, 3, 760, 255, 0.70);
  place(state, 1, 4, 735, 470, 0.73);
  place(state, 1, 5, 520, 560, 0.80);
  place(state, 1, 6, 455, 330, 0.75);
}
function setStats(state) {
  state.stats[0] = { shots: 9, onTarget: 5, passes: 84, completedPasses: 71, tackles: 8, possession: 118 };
  state.stats[1] = { shots: 6, onTarget: 3, passes: 72, completedPasses: 57, tackles: 10, possession: 82 };
}
export function applyShotScene(state, name) {
  spreadTeams(state);
  setStats(state);
  state.half = 2;
  state.phase = 'play';
  if (name === 'cover') {
    state.score = [2, 1];
    state.clockMinute = 67.4;
    const rune = state.players[6];
    givePossession(state, rune);
    state.ball.x = 858; state.ball.y = 378; state.ball.height = 0;
    state.passLane = { from: { x: 858, y: 378 }, to: { x: 965, y: 218 }, open: true };
    state.commentary = 'Rune shapes the move — Kova is free on the far lane!';
    state.crowdExcitement = 0.55;
  } else if (name === 'attack') {
    state.score = [2, 1];
    state.clockMinute = 71.13;
    place(state, 1, 0, 1148, 330, 0.9).slideTimer = 0.4;
    place(state, 0, 6, 930, 392, 0.6);
    for (const player of state.players) player.hasBall = false;
    state.ball.owner = null;
    state.ball.x = 1048; state.ball.y = 322; state.ball.height = 58;
    state.ball.vx = 720; state.ball.vy = -70; state.ball.vz = 180;
    state.ball.trail = Array.from({ length: 16 }, (_, i) => ({
      x: 1048 - i * 17, y: 322 + i * 4.5, height: Math.max(0, 58 - i * 4),
    }));
    state.commentary = 'Rune lets fly — the shot rises over Bram\'s gloves!';
    state.crowdExcitement = 0.85;
    state.stats[0].shots = 10; state.stats[0].onTarget = 6;
  } else if (name === 'goal') {
    state.score = [3, 1];
    state.clockMinute = 78.7;
    place(state, 0, 6, 1065, 430, 0.58);
    place(state, 0, 5, 990, 300, 0.66);
    place(state, 1, 0, 1138, 330, 0.88).slideTimer = 0.5;
    for (const player of state.players) player.hasBall = false;
    state.ball.owner = null;
    state.ball.x = 1206; state.ball.y = 372; state.ball.height = 16;
    state.ball.vx = 0; state.ball.vy = 0;
    burstConfetti(state.effects, 1080, 330, ['#0e9bb5', '#ffe45e', '#ffffff', '#f26b21']);
    burstConfetti(state.effects, 640, 210, ['#0e9bb5', '#ffe45e', '#ffffff']);
    showBanner(state.effects, 'GOAL!', 'Rune buries it — Herons 3, Foxes 1', '#ffe45e', 3);
    state.commentary = 'The harbour crowd erupts — Rune makes it three!';
    state.crowdExcitement = 1;
    state.stats[0].shots = 10; state.stats[0].onTarget = 6;
    state.phase = 'goal';
    state.phaseTimer = 3;
  } else if (name === 'fulltime') {
    state.score = [3, 1];
    state.clockMinute = 90;
    state.phase = 'fulltime';
    const ade = state.players[4];
    givePossession(state, ade);
    state.ball.x = 643; state.ball.y = 418;
    state.commentary = 'Full time at Harbour Lights — the Herons take it 3–1.';
    state.crowdExcitement = 0.9;
    state.stats[0].shots = 11; state.stats[0].onTarget = 7;
  }
  return state;
}
export const SHOT_NAMES = ['cover', 'attack', 'goal', 'fulltime'];
