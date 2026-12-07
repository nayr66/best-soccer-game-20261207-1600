// hud-scoreboard.js — score, clock, stamina, match stats, commentary and the full-time panel.
import { CONTROLS_LINE, TEAMS, VIEW, clamp, formatClock } from './config.js';
import { passAccuracy, possessionPercent, winnerText } from './match-rules.js';
import { roundedRect } from './pitch-art.js';

export function drawScoreboard(ctx, state) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = 'rgba(4,20,32,0.94)';
  roundedRect(ctx, 318, 12, 644, 72, 14); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5; ctx.stroke();
  drawTeamScore(ctx, state, 0, 338, 'left');
  drawTeamScore(ctx, state, 1, 942, 'right');
  ctx.fillStyle = '#ffe45e';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.score[0]} — ${state.score[1]}`, 640, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText(formatClock(state.clockMinute), 640, 76);
  ctx.fillStyle = '#9fd8e8';
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText(state.phase === 'fulltime' ? 'FULL TIME' : state.half === 1 ? 'FIRST HALF' : 'SECOND HALF', 640, 27);
  ctx.restore();
  drawMomentumBar(ctx, state);
}
function drawTeamScore(ctx, state, teamIndex, x, align) {
  const team = TEAMS[teamIndex];
  ctx.fillStyle = team.shirt;
  roundedRect(ctx, align === 'left' ? x : x - 54, 24, 54, 34, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(team.short, align === 'left' ? x + 27 : x - 27, 47);
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.textAlign = align;
  ctx.fillText(team.name.toUpperCase(), align === 'left' ? x + 64 : x - 64, 39);
  ctx.fillStyle = '#b9d6e2';
  ctx.font = '700 11px system-ui, sans-serif';
  const stats = state.stats[teamIndex];
  ctx.fillText(`shots ${stats.shots} · on target ${stats.onTarget}`, align === 'left' ? x + 64 : x - 64, 57);
  ctx.fillText(`possession ${possessionPercent(state, teamIndex)}%`, align === 'left' ? x + 64 : x - 64, 72);
}
function drawMomentumBar(ctx, state) {
  const herons = possessionPercent(state, 0) / 100;
  ctx.fillStyle = 'rgba(4,20,32,0.82)';
  roundedRect(ctx, 470, 88, 340, 16, 8); ctx.fill();
  ctx.fillStyle = TEAMS[0].shirt;
  roundedRect(ctx, 474, 91, 332 * herons, 10, 5); ctx.fill();
  ctx.fillStyle = TEAMS[1].shirt;
  roundedRect(ctx, 474 + 332 * herons, 91, 332 * (1 - herons), 10, 5); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 9px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MOMENTUM', 640, 99.5);
}
export function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(4,18,28,0.92)';
  ctx.fillRect(0, 686, VIEW.width, 34);
  ctx.fillStyle = '#ffe45e';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('▶', 18, 708);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(state.commentary, 42, 708);
  ctx.fillStyle = '#9fd8e8';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(CONTROLS_LINE, 1264, 708);
}
export function drawTacticsCard(ctx, state) {
  ctx.fillStyle = 'rgba(4,20,32,0.88)';
  roundedRect(ctx, 18, 140, 150, 104, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.stroke();
  ctx.fillStyle = '#ffe45e';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('HERONS SHAPE', 32, 164);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.fillText(state.shapeName, 32, 194);
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillStyle = '#b9d6e2';
  ctx.fillText(state.shapeName === '2-3-1' ? 'width + passing lanes' : 'compact + counter', 32, 212);
  ctx.fillText('press E · shape T', 32, 228);
  const stamina = state.activePlayer ? state.activePlayer.stamina : 1;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(1112, 140, 150, 104);
  ctx.fillStyle = 'rgba(4,20,32,0.88)';
  roundedRect(ctx, 1112, 140, 150, 104, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.fillText('ACTIVE PLAYER', 1126, 164);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText(state.activePlayer ? `${state.activePlayer.number} ${state.activePlayer.name}` : '—', 1126, 188);
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillStyle = '#b9d6e2';
  ctx.fillText('stamina', 1126, 208);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(1126, 216, 118, 10);
  ctx.fillStyle = stamina > 0.4 ? '#8dff6a' : '#ff5d5d';
  ctx.fillRect(1126, 216, 118 * clamp(stamina, 0, 1), 10);
}
export function drawShotPower(ctx, state) {
  if (!state.chargingShot) return;
  const power = clamp(state.shotPower, 0, 1);
  ctx.fillStyle = 'rgba(4,18,28,0.88)';
  roundedRect(ctx, 500, 648, 280, 30, 10); ctx.fill();
  ctx.fillStyle = power > 0.8 ? '#ff5d5d' : '#ffe45e';
  roundedRect(ctx, 508, 656, 264 * power, 14, 7); ctx.fill();
  ctx.fillStyle = '#07131f';
  ctx.font = '900 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(power > 0.8 ? 'TOO MUCH — IT WILL RISE' : 'SHOT POWER', 640, 667);
}
export function drawTitleCard(ctx, state) {
  if (state.phase !== 'title') return;
  ctx.fillStyle = 'rgba(3,14,24,0.58)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe45e';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText('HARBOUR LIGHTS SOCCER', 640, 248);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 27px system-ui, sans-serif';
  ctx.fillText('Cobalt Herons  v  Ember Foxes', 640, 292);
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillStyle = '#cfeaf3';
  ctx.fillText('Shape the move: pass into lanes, press in pairs, mind the stamina.', 640, 332);
  ctx.fillText('Ninety minutes, two halves, one floodlit harbour pitch.', 640, 360);
  ctx.fillStyle = '#0e9bb5';
  roundedRect(ctx, 500, 398, 280, 54, 14); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER — KICK OFF', 640, 432);
}
export function drawFullTimePanel(ctx, state) {
  if (state.phase !== 'fulltime') return;
  ctx.fillStyle = 'rgba(3,14,24,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(5,26,42,0.97)';
  roundedRect(ctx, 330, 150, 620, 420, 22); ctx.fill();
  ctx.strokeStyle = '#ffe45e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe45e';
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.fillText('FULL TIME', 640, 202);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText(winnerText(state), 640, 258);
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.fillText(`${state.score[0]} — ${state.score[1]}`, 640, 340);
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillStyle = '#cfeaf3';
  ctx.fillText('HERONS                              FOXES', 640, 386);
  const rows = [
    ['Possession', `${possessionPercent(state, 0)}%`, `${possessionPercent(state, 1)}%`],
    ['Shots (on target)', `${state.stats[0].shots} (${state.stats[0].onTarget})`, `${state.stats[1].shots} (${state.stats[1].onTarget})`],
    ['Pass accuracy', `${passAccuracy(state, 0)}%`, `${passAccuracy(state, 1)}%`],
    ['Tackles won', `${state.stats[0].tackles}`, `${state.stats[1].tackles}`],
  ];
  ctx.font = '700 17px system-ui, sans-serif';
  rows.forEach((row, index) => {
    const y = 420 + index * 30;
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'right'; ctx.fillText(row[1], 500, y);
    ctx.fillStyle = '#9fd8e8'; ctx.textAlign = 'center'; ctx.fillText(row[0], 640, y);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.fillText(row[2], 780, y);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe45e';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.fillText('PRESS R FOR A REMATCH', 640, 552);
}
export function drawPauseCard(ctx, state) {
  if (!state.paused) return;
  ctx.fillStyle = 'rgba(3,14,24,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED — P TO RESUME', 640, 370);
}
