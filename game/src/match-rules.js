// match-rules.js — clock, halves, goals, throw-ins, corners, goal kicks and full time.
import { GOAL, MATCH, PITCH, clamp } from './config.js';

export function createMatchStats() {
  return [
    { shots: 0, onTarget: 0, passes: 0, completedPasses: 0, tackles: 0, possession: 0 },
    { shots: 0, onTarget: 0, passes: 0, completedPasses: 0, tackles: 0, possession: 0 },
  ];
}
export function advanceClock(state, dt) {
  if (state.phase !== 'play') return null;
  state.clockMinute += dt / MATCH.secondsPerMinute;
  state.stats[state.possessionTeam].possession += dt;
  if (state.clockMinute >= MATCH.halfMinute && state.half === 1) {
    state.half = 2;
    state.clockMinute = MATCH.halfMinute;
    return 'half-time';
  }
  if (state.clockMinute >= MATCH.minutes) {
    state.clockMinute = MATCH.minutes;
    return 'full-time';
  }
  return null;
}
export function checkBallOut(state) {
  const ball = state.ball;
  if (ball.owner) return null;
  const insideMouth = ball.y > GOAL.top && ball.y < GOAL.bottom;
  if (ball.x < PITCH.left - 12 && insideMouth && ball.height < 72) return { kind: 'goal', scoringTeam: 1 };
  if (ball.x > PITCH.right + 12 && insideMouth && ball.height < 72) return { kind: 'goal', scoringTeam: 0 };
  if (ball.y < PITCH.top - 8 || ball.y > PITCH.bottom + 8) {
    return {
      kind: 'throw-in', team: 1 - ball.lastTouchTeam,
      x: clamp(ball.x, PITCH.left + 36, PITCH.right - 36),
      y: ball.y < PITCH.top ? PITCH.top + 22 : PITCH.bottom - 22,
    };
  }
  if (ball.x < PITCH.left - 10 || ball.x > PITCH.right + 10) {
    const defendingTeam = ball.x < PITCH.left ? 0 : 1;
    if (ball.lastTouchTeam === defendingTeam) {
      return {
        kind: 'corner', team: 1 - defendingTeam,
        x: ball.x < PITCH.left ? PITCH.left + 26 : PITCH.right - 26,
        y: ball.y < 375 ? PITCH.top + 26 : PITCH.bottom - 26,
      };
    }
    return {
      kind: 'goal-kick', team: defendingTeam,
      x: defendingTeam === 0 ? PITCH.left + 86 : PITCH.right - 86, y: 375,
    };
  }
  return null;
}
export function restartLabel(restart) {
  if (!restart) return '';
  if (restart.kind === 'throw-in') return 'THROW-IN';
  if (restart.kind === 'corner') return 'CORNER — shape the delivery';
  if (restart.kind === 'goal-kick') return 'GOAL KICK';
  return restart.kind.toUpperCase();
}
export function winnerText(state) {
  const [herons, foxes] = state.score;
  if (herons > foxes) return 'COBALT HERONS WIN';
  if (foxes > herons) return 'EMBER FOXES WIN';
  return 'HONOURS EVEN — A DRAW';
}
export function possessionPercent(state, team) {
  const total = state.stats[0].possession + state.stats[1].possession;
  if (!total) return 50;
  return Math.round(state.stats[team].possession / total * 100);
}
export function passAccuracy(state, team) {
  const stats = state.stats[team];
  if (!stats.passes) return 100;
  return Math.round(stats.completedPasses / stats.passes * 100);
}
