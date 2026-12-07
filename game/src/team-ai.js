// team-ai.js — formations that shift with the ball, runs off it, pressing and a diving keeper.
import { FORMATION_231, FORMATION_321, FOX_NAMES, PITCH, TEAMS, clamp, distance, pitchX, pitchY } from './config.js';

export function createPlayers() {
  const players = [];
  for (let team = 0; team < 2; team++) {
    FORMATION_231.forEach((slot, index) => {
      const mirrored = team === 1;
      players.push({
        id: team * 7 + index, team, role: slot.role,
        name: team === 0 ? slot.name : FOX_NAMES[index],
        number: team === 0 ? slot.number : [1, 2, 5, 6, 8, 10, 9][index],
        homeX: pitchX(mirrored ? 1 - slot.x : slot.x),
        homeY: pitchY(slot.y), x: 0, y: 0, vx: 0, vy: 0, speed: 0,
        pace: slot.pace, stamina: 1, facing: team === 0 ? 0 : Math.PI,
        phase: index * 1.7 + team * 2.3, hasBall: false, slideTimer: 0,
        decisionTimer: Math.random() * 0.4, targetX: 0, targetY: 0,
      });
    });
  }
  return players;
}
export function resetKickoff(state, teamWithBall) {
  for (const player of state.players) {
    player.x = player.homeX;
    player.y = player.homeY;
    player.vx = 0; player.vy = 0; player.hasBall = false;
    player.facing = player.team === 0 ? 0 : Math.PI;
  }
  const striker = state.players.find((p) => p.team === teamWithBall && p.role === 'ST');
  striker.x = 640 + (teamWithBall === 0 ? -24 : 24);
  striker.y = 375;
  state.ball.x = 640; state.ball.y = 375;
  state.ball.vx = 0; state.ball.vy = 0; state.ball.height = 0;
  givePossession(state, striker);
  state.activePlayer = state.players.find((p) => p.team === 0 && p.role === 'CM');
  if (teamWithBall === 0) state.activePlayer = striker;
}
export function givePossession(state, player) {
  for (const other of state.players) other.hasBall = false;
  player.hasBall = true;
  state.ball.owner = player;
  state.ball.lastTouchTeam = player.team;
  state.possessionTeam = player.team;
  if (player.team === 0) state.activePlayer = player;
}
export function applyFormation(state, shapeName) {
  const shape = shapeName === '3-2-1' ? FORMATION_321 : FORMATION_231;
  for (const player of state.players.filter((p) => p.team === 0)) {
    const slot = shape[player.id % 7];
    player.role = slot.role;
    player.homeX = pitchX(slot.x);
    player.homeY = pitchY(slot.y);
  }
  state.shapeName = shapeName;
}
function shiftedHome(state, player) {
  const ballPull = (state.ball.x - 640) * (player.role === 'GK' ? 0.035 : 0.16);
  const teamHasBall = state.possessionTeam === player.team;
  const push = teamHasBall ? TEAMS[player.team].attackDirection * (player.role === 'ST' ? 72 : 38) : -TEAMS[player.team].attackDirection * 18;
  return {
    x: clamp(player.homeX + ballPull + push, PITCH.left + 24, PITCH.right - 24),
    y: clamp(player.homeY + (state.ball.y - 375) * 0.10, PITCH.top + 28, PITCH.bottom - 28),
  };
}
export function chooseAiTarget(state, player, dt) {
  player.decisionTimer -= dt;
  if (player.role === 'GK') return goalkeeperTarget(state, player);
  if (player.hasBall) return carrierTarget(state, player);
  const home = shiftedHome(state, player);
  const nearestToBall = nearestTeammate(state, player.team, state.ball);
  const secondNearest = secondNearestTeammate(state, player.team, state.ball);
  if (state.possessionTeam !== player.team && (player === nearestToBall || player === secondNearest)) {
    const pressAngle = Math.atan2(player.y - state.ball.y, player.x - state.ball.x);
    const cutLane = player === secondNearest ? 42 : 0;
    return {
      x: state.ball.x + Math.cos(pressAngle) * cutLane,
      y: state.ball.y + Math.sin(pressAngle) * cutLane,
      sprint: player.stamina > 0.28,
    };
  }
  if (state.possessionTeam === player.team && player.role !== 'LB' && player.role !== 'RB') {
    const direction = TEAMS[player.team].attackDirection;
    const laneY = player.homeY < 375 ? PITCH.top + 58 : PITCH.bottom - 58;
    return {
      x: clamp(home.x + direction * 58, PITCH.left + 30, PITCH.right - 30),
      y: player.role === 'ST' ? home.y : laneY + (home.y - laneY) * 0.35,
      sprint: distance(player, home) > 150 && player.stamina > 0.35,
    };
  }
  return { ...home, sprint: distance(player, home) > 190 && player.stamina > 0.4 };
}
function carrierTarget(state, player) {
  const direction = TEAMS[player.team].attackDirection;
  const goalX = direction > 0 ? PITCH.right : PITCH.left;
  const lane = player.y < 375 ? -54 : 54;
  return { x: goalX - direction * 70, y: clamp(375 + lane, PITCH.top + 60, PITCH.bottom - 60), sprint: player.stamina > 0.3 };
}
function goalkeeperTarget(state, player) {
  const direction = TEAMS[player.team].attackDirection;
  const lineX = direction > 0 ? PITCH.left + 42 : PITCH.right - 42;
  const ballThreat = direction > 0 ? state.ball.x < 430 : state.ball.x > 850;
  const comeOut = ballThreat && !state.ball.owner ? direction * 34 : 0;
  return {
    x: lineX + comeOut,
    y: clamp(375 + (state.ball.y - 375) * 0.62, 330, 420),
    sprint: true,
  };
}
export function nearestTeammate(state, team, point, exclude = null) {
  return state.players.filter((p) => p.team === team && p !== exclude && p.role !== 'GK')
    .sort((a, b) => distance(a, point) - distance(b, point))[0];
}
function secondNearestTeammate(state, team, point) {
  return state.players.filter((p) => p.team === team && p.role !== 'GK')
    .sort((a, b) => distance(a, point) - distance(b, point))[1];
}
export function bestPassOption(state, passer, throughBall = false) {
  const direction = TEAMS[passer.team].attackDirection;
  let best = null;
  let bestScore = -Infinity;
  for (const mate of state.players.filter((p) => p.team === passer.team && p !== passer && p.role !== 'GK')) {
    const forward = (mate.x - passer.x) * direction;
    const lane = laneOpenness(state, passer, mate);
    const openness = nearestOpponentDistance(state, mate);
    const score = forward * 0.9 + lane * 180 + Math.min(openness, 150) - distance(passer, mate) * 0.22
      + (throughBall ? forward * 0.8 : 0);
    if (score > bestScore) { bestScore = score; best = { player: mate, lane, score }; }
  }
  return best;
}
export function laneOpenness(state, from, to) {
  let openness = 1;
  for (const opponent of state.players.filter((p) => p.team !== from.team)) {
    const projection = projectOnSegment(opponent, from, to);
    if (projection.t > 0.08 && projection.t < 0.92) {
      openness = Math.min(openness, clamp(projection.distance / 86, 0, 1));
    }
  }
  return openness;
}
function projectOnSegment(point, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSq = dx * dx + dy * dy || 1;
  const t = clamp(((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSq, 0, 1);
  return { t, distance: Math.hypot(point.x - (a.x + dx * t), point.y - (a.y + dy * t)) };
}
export function nearestOpponentDistance(state, player) {
  const opponents = state.players.filter((p) => p.team !== player.team);
  return Math.min(...opponents.map((p) => distance(p, player)));
}
export function movePlayerToward(player, target, dt, controlledSpeed = null) {
  const dx = target.x - player.x;
  const dy = target.y - player.y;
  const dist = Math.hypot(dx, dy);
  const sprinting = target.sprint && player.stamina > 0.08;
  const baseSpeed = controlledSpeed ?? (sprinting ? 278 : 188);
  const speed = baseSpeed * player.pace * (0.72 + player.stamina * 0.28);
  if (dist < 4) {
    player.vx *= 0.72; player.vy *= 0.72; player.speed = Math.hypot(player.vx, player.vy);
  } else {
    const desiredX = dx / dist * Math.min(speed, dist / Math.max(dt, 0.001));
    const desiredY = dy / dist * Math.min(speed, dist / Math.max(dt, 0.001));
    player.vx += (desiredX - player.vx) * Math.min(1, dt * 9);
    player.vy += (desiredY - player.vy) * Math.min(1, dt * 9);
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    player.speed = Math.hypot(player.vx, player.vy);
    if (player.speed > 24) player.facing = Math.atan2(player.vy, player.vx);
  }
  player.x = clamp(player.x, PITCH.left + 12, PITCH.right - 12);
  player.y = clamp(player.y, PITCH.top + 14, PITCH.bottom - 14);
  if (sprinting && player.speed > 210) player.stamina = clamp(player.stamina - dt * 0.075, 0, 1);
  else player.stamina = clamp(player.stamina + dt * (player.speed < 90 ? 0.035 : 0.012), 0, 1);
  player.slideTimer = Math.max(0, player.slideTimer - dt);
}
