// ball-physics.js — a ball that travels, rises on a shot, bounces off posts and leaves a trail.
import { BALL, GOAL, PITCH, clamp } from './config.js';

export function createBall() {
  return {
    x: 640, y: 375, vx: 0, vy: 0, height: 0, vz: 0,
    owner: null, lastTouchTeam: 0, spin: 0, trail: [], looseTimer: 0,
  };
}
export function kickBall(ball, angle, speed, lift = 0) {
  ball.owner = null;
  ball.vx = Math.cos(angle) * speed;
  ball.vy = Math.sin(angle) * speed;
  ball.vz = lift;
  ball.looseTimer = 0;
}
export function passBallTo(ball, target, leadSeconds = 0.28, speedScale = 1) {
  const tx = target.x + target.vx * leadSeconds;
  const ty = target.y + target.vy * leadSeconds;
  const dx = tx - ball.x;
  const dy = ty - ball.y;
  const distanceToTarget = Math.hypot(dx, dy);
  const speed = clamp(distanceToTarget * 2.15, 300, 680) * speedScale;
  kickBall(ball, Math.atan2(dy, dx), speed, distanceToTarget > 330 ? 120 : 18);
  return distanceToTarget;
}
export function shootBallAt(ball, target, power) {
  const angle = Math.atan2(target.y - ball.y, target.x - ball.x);
  const speed = 560 + power * 560;
  const lift = 130 + power * 330;
  kickBall(ball, angle, speed, lift);
  return speed;
}
export function stepBall(ball, dt) {
  if (ball.owner) {
    const direction = ball.owner.facing || 0;
    ball.x = ball.owner.x + Math.cos(direction) * 21;
    ball.y = ball.owner.y + 13 + Math.sin(direction) * 8;
    ball.vx = ball.owner.vx;
    ball.vy = ball.owner.vy;
    ball.height = 0;
    ball.vz = 0;
  } else {
    ball.looseTimer += dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    const drag = Math.exp(-BALL.friction * dt);
    ball.vx *= drag;
    ball.vy *= drag;
    if (ball.height > 0 || ball.vz > 0) {
      ball.height += ball.vz * dt;
      ball.vz -= BALL.gravity * dt;
      if (ball.height <= 0) {
        ball.height = 0;
        ball.vz = Math.abs(ball.vz) > 150 ? -ball.vz * 0.34 : 0;
      }
    }
    bounceOffPosts(ball);
  }
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.035;
  ball.trail.unshift({ x: ball.x, y: ball.y, height: ball.height });
  if (ball.trail.length > 18) ball.trail.pop();
}
function bounceOffPosts(ball) {
  const posts = [
    { x: PITCH.left, y: GOAL.top }, { x: PITCH.left, y: GOAL.bottom },
    { x: PITCH.right, y: GOAL.top }, { x: PITCH.right, y: GOAL.bottom },
  ];
  for (const post of posts) {
    const dx = ball.x - post.x;
    const dy = ball.y - post.y;
    const dist = Math.hypot(dx, dy);
    const minDist = BALL.radius + GOAL.postRadius;
    if (dist > 0 && dist < minDist && ball.height < 54) {
      const nx = dx / dist;
      const ny = dy / dist;
      ball.x = post.x + nx * minDist;
      ball.y = post.y + ny * minDist;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) {
        ball.vx -= 1.72 * dot * nx;
        ball.vy -= 1.72 * dot * ny;
        ball.postHit = true;
      }
    }
  }
}
export function drawBall(ctx, ball) {
  for (let i = ball.trail.length - 1; i >= 3; i -= 3) {
    const point = ball.trail[i];
    ctx.fillStyle = `rgba(255,255,255,${0.05 + (ball.trail.length - i) * 0.008})`;
    ctx.beginPath();
    ctx.arc(point.x, point.y - point.height * 0.55, BALL.radius * (1 - i * 0.025), 0, Math.PI * 2);
    ctx.fill();
  }
  const lift = ball.height * 0.72;
  const scale = 1 + ball.height / 210;
  ctx.fillStyle = 'rgba(0,35,18,0.38)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 3, ball.y + 8, BALL.radius * scale, 4.5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(ball.x, ball.y - lift);
  ctx.scale(scale, scale);
  const body = ctx.createRadialGradient(-3, -4, 1, 0, 0, BALL.radius + 2);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.72, '#f4f7f8');
  body.addColorStop(1, '#b9c7cc');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(0, 0, BALL.radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,35,45,0.55)';
  ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#17242e';
  for (let i = 0; i < 5; i++) {
    const angle = ball.spin + i * Math.PI * 2 / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * 5.4, Math.sin(angle) * 5.4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (ball.height > 18) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '800 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RISING SHOT', ball.x, ball.y - lift - 18);
  }
}
export function ballSpeed(ball) { return Math.hypot(ball.vx, ball.vy); }
