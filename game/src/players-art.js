// players-art.js — readable kits, running legs, names, numbers and stamina over every player.
import { TEAMS, clamp } from './config.js';
import { roundedRect } from './pitch-art.js';

export function drawPlayers(ctx, state) {
  const ordered = [...state.players].sort((a, b) => a.y - b.y);
  for (const player of ordered) drawPlayer(ctx, state, player);
}
function drawPlayer(ctx, state, player) {
  const team = TEAMS[player.team];
  const run = player.speed > 18 ? Math.sin(state.time * 13 + player.phase) : 0;
  const lean = clamp(player.vx * 0.018, -4, 4);
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.fillStyle = 'rgba(0,35,18,0.34)';
  ctx.beginPath(); ctx.ellipse(3, 17, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (player === state.activePlayer && state.phase === 'play') drawActiveRing(ctx, state);
  if (player.hasBall) drawPossessionGlow(ctx, team);
  drawLegs(ctx, team, run, player);
  drawTorso(ctx, team, player, lean);
  drawArms(ctx, team, run, player);
  drawHead(ctx, team, player);
  ctx.restore();
  drawNamePlate(ctx, state, player, team);
}
function drawActiveRing(ctx, state) {
  const pulse = 21 + Math.sin(state.time * 7) * 2.5;
  ctx.strokeStyle = '#ffe45e';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(0, 15, pulse, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffe45e';
  ctx.beginPath();
  ctx.moveTo(-6, -39); ctx.lineTo(6, -39); ctx.lineTo(0, -31); ctx.closePath(); ctx.fill();
}
function drawPossessionGlow(ctx, team) {
  ctx.strokeStyle = team.id === 'herons' ? 'rgba(120,240,255,0.85)' : 'rgba(255,190,90,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 15, 18, 7, 0, 0, Math.PI * 2); ctx.stroke();
}
function drawLegs(ctx, team, run, player) {
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const swing = run * side * 8;
    ctx.strokeStyle = team.shorts;
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(side * 5, 5); ctx.lineTo(side * 6 + swing * 0.45, 12); ctx.stroke();
    ctx.strokeStyle = team.socks;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(side * 6 + swing * 0.45, 12); ctx.lineTo(side * 7 + swing, 19); ctx.stroke();
    ctx.fillStyle = '#151515';
    ctx.beginPath(); ctx.ellipse(side * 8 + swing, 20, 5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (player.slideTimer > 0) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-18, 20); ctx.lineTo(20, 20); ctx.stroke();
  }
}
function drawTorso(ctx, team, player, lean) {
  ctx.save();
  ctx.translate(lean, 0);
  const gradient = ctx.createLinearGradient(-13, -18, 13, 8);
  gradient.addColorStop(0, team.shirt);
  gradient.addColorStop(1, team.shirtDark);
  ctx.fillStyle = gradient;
  roundedRect(ctx, -13, -18, 26, 27, 8); ctx.fill();
  ctx.fillStyle = team.stripe;
  if (team.id === 'herons') {
    ctx.fillRect(-8, -18, 5, 27);
    ctx.fillRect(3, -18, 5, 27);
  } else {
    ctx.beginPath();
    ctx.moveTo(-13, -4); ctx.lineTo(13, -13); ctx.lineTo(13, -5); ctx.lineTo(-13, 4); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.font = '900 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(player.number), 0, 3);
  ctx.restore();
}
function drawArms(ctx, team, run, player) {
  ctx.strokeStyle = team.skin[player.number % team.skin.length];
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const reach = player.role === 'GK' ? 13 : 7;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 12, -13);
    ctx.lineTo(side * (15 + reach * 0.35), -3 + run * side * 5);
    ctx.stroke();
  }
  if (player.role === 'GK') {
    ctx.fillStyle = '#ffe45e';
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.arc(side * 20, -3, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
}
function drawHead(ctx, team, player) {
  ctx.fillStyle = team.skin[player.number % team.skin.length];
  ctx.beginPath(); ctx.arc(0, -25, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = player.number % 3 === 0 ? '#2b1a10' : '#111111';
  ctx.beginPath(); ctx.arc(0, -28.5, 8, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-8, -29, 16, 3);
}
function drawNamePlate(ctx, state, player, team) {
  const label = `${player.number} ${player.name.toUpperCase()}`;
  ctx.font = '800 10px system-ui, sans-serif';
  const width = ctx.measureText(label).width + 12;
  ctx.fillStyle = 'rgba(4,18,28,0.72)';
  roundedRect(ctx, player.x - width / 2, player.y - 49, width, 15, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(label, player.x, player.y - 38.5);
  const stamina = clamp(player.stamina, 0, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(player.x - 16, player.y + 24, 32, 4);
  ctx.fillStyle = stamina > 0.45 ? '#8dff6a' : stamina > 0.22 ? '#ffd166' : '#ff5d5d';
  ctx.fillRect(player.x - 16, player.y + 24, 32 * stamina, 4);
  if (player === state.activePlayer) {
    ctx.fillStyle = '#ffe45e';
    ctx.font = '900 9px system-ui, sans-serif';
    ctx.fillText('YOU', player.x, player.y + 38);
  }
}
export function drawPassingLane(ctx, from, to, open) {
  ctx.save();
  ctx.strokeStyle = open ? 'rgba(140,255,150,0.92)' : 'rgba(255,209,102,0.82)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = open ? '#8cff96' : '#ffd166';
  ctx.beginPath(); ctx.arc(to.x, to.y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
export function drawShotArrow(ctx, from, target, power) {
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const reach = 46 + power * 92;
  const x = from.x + dx / length * reach;
  const y = from.y + dy / length * reach;
  ctx.save();
  ctx.strokeStyle = power > 0.78 ? '#ff5d5d' : '#ffe45e';
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(from.x, from.y - 4); ctx.lineTo(x, y - 4); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
