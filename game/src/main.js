// main.js — boot, the match loop, possession, passing, pressing, shooting and restarts.
import { GOAL, PITCH, TEAMS, VIEW, clamp, distance } from './config.js';
import { ballSpeed, createBall, drawBall, kickBall, passBallTo, shootBallAt, stepBall } from './ball-physics.js';
import { createAudio } from './audio-crowd.js';
import { burstConfetti, createEffects, drawEffects, kickUpGrass, showBanner, stepEffects } from './effects.js';
import { drawBottomBar, drawFullTimePanel, drawPauseCard, drawScoreboard, drawShotPower, drawTacticsCard, drawTitleCard } from './hud-scoreboard.js';
import { createInput, isSprinting, movementVector } from './input-controls.js';
import { advanceClock, checkBallOut, createMatchStats, restartLabel } from './match-rules.js';
import { drawPitch, drawStadium } from './pitch-art.js';
import { drawPassingLane, drawPlayers, drawShotArrow } from './players-art.js';
import { applyShotScene } from './shots.js';
import { applyFormation, bestPassOption, chooseAiTarget, createPlayers, givePossession, movePlayerToward, nearestTeammate, resetKickoff } from './team-ai.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const audio = createAudio();

const state = {
  time: 0, phase: 'title', phaseTimer: 0, paused: false,
  players: createPlayers(), ball: createBall(), effects: createEffects(),
  score: [0, 0], clockMinute: 0, half: 1, stats: createMatchStats(),
  activePlayer: null, possessionTeam: 0, shapeName: '2-3-1',
  commentary: 'Welcome to Harbour Lights — Herons in teal, Foxes in orange.',
  crowdExcitement: 0.25, chargingShot: false, shotPower: 0,
  passLane: null, pendingPass: null, pressCooldown: 0, aiDecision: 0,
};
resetKickoff(state, 0);

function announce(text) {
  state.commentary = text;
  statusLine.textContent = text;
}
function startMatch() {
  if (state.phase !== 'title' && state.phase !== 'fulltime') return;
  state.score = [0, 0];
  state.clockMinute = 0;
  state.half = 1;
  state.stats = createMatchStats();
  for (const player of state.players) player.stamina = 1;
  applyFormation(state, '2-3-1');
  resetKickoff(state, 0);
  state.phase = 'play';
  audio.unlock();
  audio.whistle();
  announce('Kick off — Ade rolls it to Rune and the Herons shape the first move.');
}
function controlledPlayer() {
  return state.ball.owner && state.ball.owner.team === 0 ? state.ball.owner : state.activePlayer;
}
function doPass(throughBall) {
  const passer = state.ball.owner;
  if (state.phase !== 'play' || !passer || passer.team !== 0) return;
  const option = bestPassOption(state, passer, throughBall);
  if (!option) return;
  const receiver = option.player;
  const target = throughBall
    ? { ...receiver, x: receiver.x + TEAMS[0].attackDirection * 92, vx: receiver.vx, vy: receiver.vy }
    : receiver;
  state.stats[0].passes += 1;
  state.pendingPass = { team: 0, receiver };
  passer.hasBall = false;
  passBallTo(state.ball, target, throughBall ? 0.42 : 0.28, throughBall ? 1.12 : 1);
  state.ball.lastTouchTeam = 0;
  state.activePlayer = receiver;
  audio.kick(0.35);
  announce(throughBall
    ? `${passer.name} slides it through for ${receiver.name} to chase!`
    : `${passer.name} finds ${receiver.name} ${option.lane > 0.65 ? 'in a clean lane' : 'under pressure'}.`);
}
function doPress() {
  if (state.phase !== 'play' || state.pressCooldown > 0) return;
  const presser = controlledPlayer();
  if (!presser) return;
  state.pressCooldown = 0.65;
  presser.slideTimer = 0.38;
  kickUpGrass(state.effects, presser.x, presser.y + 16);
  const carrier = state.ball.owner;
  if (carrier && carrier.team === 1 && distance(presser, carrier) < 52) {
    const winChance = 0.42 + presser.stamina * 0.38;
    if (Math.random() < winChance) {
      state.stats[0].tackles += 1;
      givePossession(state, presser);
      audio.tackle();
      announce(`${presser.name} wins it cleanly — the press pays off!`);
      return;
    }
    presser.stamina = clamp(presser.stamina - 0.06, 0, 1);
    announce(`${carrier.name} rides the challenge and keeps the Foxes moving.`);
  } else if (!carrier && distance(presser, state.ball) < 40) {
    givePossession(state, presser);
    announce(`${presser.name} steps in and takes the loose ball.`);
  } else {
    announce(`${presser.name} presses in a pair, cutting the return lane.`);
  }
  audio.tackle();
}
function switchPlayer() {
  const next = nearestTeammate(state, 0, state.ball, state.activePlayer);
  if (next) {
    state.activePlayer = next;
    announce(`You switch to ${next.number} ${next.name}.`);
  }
}
function toggleShape() {
  const next = state.shapeName === '2-3-1' ? '3-2-1' : '2-3-1';
  applyFormation(state, next);
  announce(next === '3-2-1'
    ? 'Herons tuck into 3-2-1 — compact, ready to counter.'
    : 'Herons spread into 2-3-1 — width and passing lanes.');
}
function shootStart() {
  audio.unlock();
  if (state.phase === 'title' || state.phase === 'fulltime') return;
  if (state.ball.owner && state.ball.owner.team === 0) {
    state.chargingShot = true;
    state.shotPower = 0.12;
  } else {
    doPress();
  }
}
function shootRelease() {
  if (!state.chargingShot) return;
  state.chargingShot = false;
  const shooter = state.ball.owner;
  if (!shooter || shooter.team !== 0 || state.phase !== 'play') return;
  const power = clamp(state.shotPower, 0.12, 1);
  const aimY = clamp(input.mouseY, GOAL.top + 12, GOAL.bottom - 12);
  const target = { x: PITCH.right + 18, y: power > 0.86 ? aimY - 46 : aimY };
  state.stats[0].shots += 1;
  if (Math.abs(target.y - 375) < 62 && power <= 0.9) state.stats[0].onTarget += 1;
  state.pendingPass = null;
  shooter.hasBall = false;
  shootBallAt(state.ball, target, power);
  state.ball.lastTouchTeam = 0;
  audio.kick(0.45 + power * 0.55);
  announce(power > 0.86
    ? `${shooter.name} leans back — that one is rising too much!`
    : `${shooter.name} shoots toward the far corner!`);
}
const input = createInput(canvas, {
  pass: doPass,
  press: doPress,
  switchPlayer,
  toggleShape,
  shootStart,
  shootRelease,
  toggleMute() { announce(audio.toggleMute() ? 'Sound off.' : 'Sound on — hear the harbour crowd.'); },
  togglePause() { if (state.phase === 'play') state.paused = !state.paused; },
  confirm: startMatch,
  restart() { if (state.phase === 'fulltime') startMatch(); },
});

function foxCarrierDecision(dt) {
  const carrier = state.ball.owner;
  if (!carrier || carrier.team !== 1) return;
  state.aiDecision -= dt;
  if (state.aiDecision > 0) return;
  state.aiDecision = 0.55 + Math.random() * 0.7;
  const pressure = Math.min(...state.players.filter((p) => p.team === 0).map((p) => distance(p, carrier)));
  if (carrier.x < 360 && carrier.role !== 'GK') {
    const power = 0.45 + Math.random() * 0.35;
    state.stats[1].shots += 1;
    if (Math.random() < 0.62) state.stats[1].onTarget += 1;
    carrier.hasBall = false;
    shootBallAt(state.ball, { x: PITCH.left - 16, y: 340 + Math.random() * 72 }, power);
    state.ball.lastTouchTeam = 1;
    audio.kick(0.75);
    announce(`${carrier.name} shoots for the Foxes — Vale watches it all the way!`);
  } else if (pressure < 88 || Math.random() < 0.38) {
    const option = bestPassOption(state, carrier, false);
    if (option) {
      state.stats[1].passes += 1;
      state.pendingPass = { team: 1, receiver: option.player };
      carrier.hasBall = false;
      passBallTo(state.ball, option.player);
      state.ball.lastTouchTeam = 1;
      audio.kick(0.32);
      announce(`Foxes move it on — ${carrier.name} to ${option.player.name}.`);
    }
  }
}
function tryPickupOrSave() {
  const ball = state.ball;
  if (ball.owner || state.phase !== 'play' || ball.looseTimer < 0.08) return;
  const speed = ballSpeed(ball);
  for (const player of state.players) {
    const reach = player.role === 'GK' ? 46 : 25;
    if (distance(player, ball) > reach || ball.height > (player.role === 'GK' ? 78 : 30)) continue;
    if (player.role === 'GK' && speed > 430) {
      const direction = TEAMS[player.team].attackDirection;
      player.slideTimer = 0.45;
      kickBall(ball, direction > 0 ? -0.55 : Math.PI + 0.55, 430, 190);
      ball.lastTouchTeam = player.team;
      audio.save();
      state.crowdExcitement = Math.min(1, state.crowdExcitement + 0.35);
      announce(player.team === 0
        ? 'Vale throws a glove at it — what a save!'
        : 'Bram dives full stretch and palms it away!');
      return;
    }
    if (speed > 620 && player.role !== 'GK') continue;
    if (state.pendingPass && state.pendingPass.team === player.team) {
      state.stats[player.team].completedPasses += 1;
    }
    state.pendingPass = null;
    givePossession(state, player);
    if (player.team === 1) state.aiDecision = 0.7;
    return;
  }
}
function handleGoal(scoringTeam) {
  state.score[scoringTeam] += 1;
  state.phase = 'goal';
  state.phaseTimer = 3.1;
  state.crowdExcitement = 1;
  const scorerName = scoringTeam === 0 ? 'The Herons score!' : 'The Foxes score!';
  showBanner(state.effects, 'GOAL!', `${scorerName}  Herons ${state.score[0]} — ${state.score[1]} Foxes`, '#ffe45e', 3);
  burstConfetti(state.effects, scoringTeam === 0 ? 1080 : 200, 330,
    [TEAMS[scoringTeam].shirt, '#ffe45e', '#ffffff']);
  burstConfetti(state.effects, 640, 205, ['#0e9bb5', '#f26b21', '#ffffff']);
  audio.whistle();
  if (scoringTeam === 0) audio.crowdSwell(); else audio.crowdGroan();
  announce(scoringTeam === 0
    ? 'GOAL! The ball crosses the line and the harbour crowd erupts!'
    : 'Goal for the Foxes — the away end finds its voice.');
  state.nextKickoffTeam = 1 - scoringTeam;
}
function handleRestart(restart) {
  state.phase = 'restart';
  state.phaseTimer = 1.25;
  const taker = nearestTeammate(state, restart.team, restart) || state.players[restart.team * 7 + 4];
  taker.x = restart.x;
  taker.y = restart.y;
  state.ball.x = restart.x;
  state.ball.y = restart.y;
  state.ball.vx = 0; state.ball.vy = 0; state.ball.height = 0;
  givePossession(state, taker);
  if (restart.team === 0) state.activePlayer = taker;
  audio.whistle();
  announce(`${restartLabel(restart)} for the ${TEAMS[restart.team].name} — ${taker.name} to take it.`);
}
function finishPhase() {
  if (state.phase === 'goal') {
    resetKickoff(state, state.nextKickoffTeam ?? 1);
    state.phase = 'play';
    announce('Back to the centre spot — shape the next move.');
  } else if (state.phase === 'restart') {
    state.phase = 'play';
  }
}
function updatePlayers(dt) {
  const controlled = controlledPlayer();
  const move = movementVector(input);
  for (const player of state.players) {
    if (player === controlled && state.phase === 'play') {
      const sprint = isSprinting(input) && player.stamina > 0.06;
      const speed = sprint ? 292 : 198;
      const target = {
        x: player.x + move.x * 120, y: player.y + move.y * 120, sprint,
      };
      if (move.moving) movePlayerToward(player, target, dt, speed);
      else movePlayerToward(player, { x: player.x, y: player.y, sprint: false }, dt, speed);
      if (move.moving) player.facing = Math.atan2(move.y, move.x);
    } else {
      const target = chooseAiTarget(state, player, dt);
      movePlayerToward(player, target, dt);
    }
  }
}
function update(dt) {
  state.time += dt;
  state.pressCooldown = Math.max(0, state.pressCooldown - dt);
  state.crowdExcitement = clamp(state.crowdExcitement - dt * 0.10, 0.22, 1);
  stepEffects(state.effects, dt);
  if (state.paused || state.phase === 'title' || state.phase === 'fulltime') return;
  if (state.chargingShot) state.shotPower = clamp(state.shotPower + dt * 0.95, 0, 1);
  if (state.phase === 'goal' || state.phase === 'restart') {
    state.phaseTimer -= dt;
    updatePlayers(dt * 0.45);
    stepBall(state.ball, dt * 0.4);
    if (state.phaseTimer <= 0) finishPhase();
    return;
  }
  const clockEvent = advanceClock(state, dt);
  if (clockEvent === 'half-time') {
    showBanner(state.effects, 'HALF TIME', `Herons ${state.score[0]} — ${state.score[1]} Foxes`, '#9fd8e8', 2.8);
    audio.whistle(true);
    resetKickoff(state, 1);
    announce('Half time — stamina back, Foxes to restart the second half.');
  } else if (clockEvent === 'full-time') {
    state.phase = 'fulltime';
    state.crowdExcitement = 1;
    audio.whistle(true);
    audio.crowdSwell();
    announce(`Full time — Herons ${state.score[0]}, Foxes ${state.score[1]}.`);
    return;
  }
  foxCarrierDecision(dt);
  updatePlayers(dt);
  stepBall(state.ball, dt);
  if (state.ball.postHit) {
    state.ball.postHit = false;
    audio.post();
    state.crowdExcitement = Math.min(1, state.crowdExcitement + 0.3);
    announce('Off the post! The whole stand holds its breath.');
  }
  tryPickupOrSave();
  const out = checkBallOut(state);
  if (out && out.kind === 'goal') handleGoal(out.scoringTeam);
  else if (out) handleRestart(out);
  const carrier = state.ball.owner;
  if (carrier && carrier.team === 0) {
    const option = bestPassOption(state, carrier, false);
    state.passLane = option
      ? { from: { x: state.ball.x, y: state.ball.y }, to: { x: option.player.x, y: option.player.y }, open: option.lane > 0.62 }
      : null;
  } else if (state.phase === 'play') {
    state.passLane = null;
  }
}
function resizeCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
  canvas.style.left = `${(window.innerWidth - VIEW.width * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - VIEW.height * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function draw() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawStadium(ctx, state);
  drawPitch(ctx);
  if (state.passLane && state.phase !== 'fulltime') {
    drawPassingLane(ctx, state.passLane.from, state.passLane.to, state.passLane.open);
  }
  drawPlayers(ctx, state);
  drawBall(ctx, state.ball);
  if (state.chargingShot && state.ball.owner) {
    drawShotArrow(ctx, state.ball.owner, { x: PITCH.right, y: input.mouseY }, state.shotPower);
  }
  drawEffects(ctx, state.effects);
  drawScoreboard(ctx, state);
  drawTacticsCard(ctx, state);
  drawShotPower(ctx, state);
  drawBottomBar(ctx, state);
  drawTitleCard(ctx, state);
  drawFullTimePanel(ctx, state);
  drawPauseCard(ctx, state);
}

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) applyShotScene(state, shotName);

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.033, (timestamp - lastTimestamp) / 1000 || 0.016);
  lastTimestamp = timestamp;
  if (!shotName) update(dt);
  else {
    state.time += dt;
    stepEffects(state.effects, dt * 0.12);
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
