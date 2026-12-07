// pitch-art.js — the floodlit harbour stadium: stands, crowd, mown pitch, marked areas, both goals.
import { GOAL, PITCH, TEAMS, VIEW } from './config.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function seeded(index) {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}
export function drawStadium(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#071a2e');
  sky.addColorStop(0.42, '#0a2c3d');
  sky.addColorStop(1, '#061018');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawFloodlight(ctx, 54, 28, 1);
  drawFloodlight(ctx, VIEW.width - 54, 28, -1);
  drawStand(ctx, state, 0, 54, VIEW.width, 62, TEAMS[0]);
  drawStand(ctx, state, 0, 638, VIEW.width, 82, TEAMS[1]);
}
function drawFloodlight(ctx, x, y, direction) {
  ctx.save();
  ctx.strokeStyle = 'rgba(180,220,240,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y + 74); ctx.lineTo(x + direction * 8, y + 18); ctx.stroke();
  const glow = ctx.createRadialGradient(x + direction * 16, y + 14, 2, x + direction * 16, y + 14, 92);
  glow.addColorStop(0, 'rgba(255,246,190,0.85)');
  glow.addColorStop(1, 'rgba(255,246,190,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 92, y - 60, 200, 180);
  ctx.fillStyle = '#fff6be';
  for (let row = 0; row < 2; row++) for (let col = 0; col < 4; col++) {
    ctx.beginPath();
    ctx.arc(x + direction * (2 + col * 11), y + 8 + row * 12, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawStand(ctx, state, x, y, w, h, team) {
  ctx.fillStyle = '#10283c';
  ctx.fillRect(x, y, w, h);
  const excitement = state.crowdExcitement || 0;
  const wave = state.time * (2 + excitement * 7);
  for (let i = 0; i < 620; i++) {
    const px = x + 8 + seeded(i + y) * (w - 16);
    const row = Math.floor(seeded(i * 3 + y) * 4);
    const py = y + 10 + row * (h - 22) / 3;
    const bounce = Math.max(0, Math.sin(wave + px * 0.018)) * (1.5 + excitement * 7);
    const palette = ['#d9eef5', '#f4c95d', '#7fc8bc', '#e8876b', '#9db8e8', '#f2f2f2'];
    ctx.fillStyle = palette[i % palette.length];
    ctx.globalAlpha = 0.55 + seeded(i * 7) * 0.45;
    ctx.beginPath(); ctx.arc(px, py - bounce, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(px - 2.4, py - bounce + 2.4, 4.8, 4.6);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = team.shirtDark;
  ctx.fillRect(x, y + h - 17, w, 17);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${team.banner}   ·   ${team.banner}   ·   ${team.banner}`, VIEW.width / 2, y + h - 4.5);
}
export function drawPitch(ctx) {
  const { left, right, top, bottom } = PITCH;
  const width = right - left;
  const height = bottom - top;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#1d7a3d';
  ctx.fillRect(left - 18, top - 8, width + 36, height + 16);
  ctx.shadowBlur = 0;
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? '#238a45' : '#1b743a';
    ctx.fillRect(left + i * width / 14, top, width / 14 + 1, height);
  }
  const sheen = ctx.createLinearGradient(left, top, right, bottom);
  sheen.addColorStop(0, 'rgba(255,255,210,0.10)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,40,20,0.16)');
  ctx.fillStyle = sheen;
  ctx.fillRect(left, top, width, height);
  ctx.strokeStyle = 'rgba(255,255,255,0.94)';
  ctx.lineWidth = 3;
  ctx.strokeRect(left, top, width, height);
  line(ctx, VIEW.width / 2, top, VIEW.width / 2, bottom);
  circle(ctx, VIEW.width / 2, (top + bottom) / 2, 72);
  spot(ctx, VIEW.width / 2, (top + bottom) / 2);
  drawPenaltyArea(ctx, left, 1);
  drawPenaltyArea(ctx, right, -1);
  drawCornerArcs(ctx);
  drawGoal(ctx, left, -1);
  drawGoal(ctx, right, 1);
  ctx.restore();
}
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); }
function spot(ctx, x, y) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
function drawPenaltyArea(ctx, goalX, direction) {
  const midY = (PITCH.top + PITCH.bottom) / 2;
  ctx.strokeRect(direction > 0 ? goalX : goalX - 164, midY - 132, 164, 264);
  ctx.strokeRect(direction > 0 ? goalX : goalX - 68, midY - 66, 68, 132);
  spot(ctx, goalX + direction * 112, midY);
  ctx.beginPath();
  ctx.arc(goalX + direction * 112, midY, 58, direction > 0 ? -0.93 : Math.PI - 0.93, direction > 0 ? 0.93 : Math.PI + 0.93);
  ctx.stroke();
}
function drawCornerArcs(ctx) {
  const corners = [[PITCH.left, PITCH.top, 0], [PITCH.right, PITCH.top, Math.PI / 2],
    [PITCH.right, PITCH.bottom, Math.PI], [PITCH.left, PITCH.bottom, -Math.PI / 2]];
  for (const [x, y, start] of corners) {
    ctx.beginPath(); ctx.arc(x, y, 18, start, start + Math.PI / 2); ctx.stroke();
  }
}
function drawGoal(ctx, goalX, outward) {
  const x = outward < 0 ? goalX - GOAL.depth : goalX;
  ctx.fillStyle = 'rgba(240,250,255,0.16)';
  ctx.fillRect(x, GOAL.top, GOAL.depth, GOAL.bottom - GOAL.top);
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) line(ctx, x + i * GOAL.depth / 4, GOAL.top, x + i * GOAL.depth / 4, GOAL.bottom);
  for (let i = 0; i <= 8; i++) line(ctx, x, GOAL.top + i * (GOAL.bottom - GOAL.top) / 8, x + GOAL.depth, GOAL.top + i * (GOAL.bottom - GOAL.top) / 8);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(x, GOAL.top, GOAL.depth, GOAL.bottom - GOAL.top);
  ctx.fillStyle = '#ffffff';
  for (const y of [GOAL.top, GOAL.bottom]) {
    ctx.beginPath(); ctx.arc(goalX, y, GOAL.postRadius, 0, Math.PI * 2); ctx.fill();
  }
}
export { roundedRect };
