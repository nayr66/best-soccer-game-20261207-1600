// effects.js — confetti over the scorer, grass kicked up by a tackle, and the goal banner.
export function createEffects() {
  return { particles: [], banner: null, bannerTimer: 0 };
}
export function burstConfetti(effects, x, y, colours) {
  for (let i = 0; i < 150; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 360;
    effects.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 190,
      life: 1.6 + Math.random() * 1.5, age: 0, size: 3 + Math.random() * 6,
      colour: colours[i % colours.length], spin: Math.random() * 12,
    });
  }
}
export function kickUpGrass(effects, x, y) {
  for (let i = 0; i < 22; i++) {
    effects.particles.push({
      x, y, vx: (Math.random() - 0.5) * 180, vy: -40 - Math.random() * 130,
      life: 0.55, age: 0, size: 2 + Math.random() * 3, colour: '#9be15d', spin: 4,
    });
  }
}
export function showBanner(effects, title, subtitle, colour = '#ffe45e', seconds = 2.6) {
  effects.banner = { title, subtitle, colour };
  effects.bannerTimer = seconds;
}
export function stepEffects(effects, dt) {
  effects.bannerTimer = Math.max(0, effects.bannerTimer - dt);
  for (const particle of effects.particles) {
    particle.age += dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 430 * dt;
    particle.vx *= Math.exp(-0.7 * dt);
  }
  effects.particles = effects.particles.filter((p) => p.age < p.life);
}
export function drawEffects(ctx, effects) {
  for (const particle of effects.particles) {
    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.age * particle.spin);
    ctx.globalAlpha = Math.max(0, 1 - particle.age / particle.life);
    ctx.fillStyle = particle.colour;
    ctx.fillRect(-particle.size / 2, -particle.size / 4, particle.size, particle.size / 2);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (effects.banner && effects.bannerTimer > 0) drawBanner(ctx, effects);
}
function drawBanner(ctx, effects) {
  const { title, subtitle, colour } = effects.banner;
  const scale = effects.bannerTimer > 2.35 ? 1 + (effects.bannerTimer - 2.35) * 0.55 : 1;
  ctx.save();
  ctx.translate(640, 300);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(4,18,28,0.78)';
  ctx.beginPath(); ctx.roundRect(-330, -58, 660, 116, 18); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = colour;
  ctx.font = '900 58px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 0, 8);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText(subtitle, 0, 40);
  ctx.restore();
}
