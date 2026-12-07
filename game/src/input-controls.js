// input-controls.js — keyboard and mouse folded into plain callbacks for the match loop.
export function createInput(canvas, callbacks) {
  const keys = new Set();
  const input = { keys, mouseX: 940, mouseY: 375, mouseDown: false };
  const pressActions = {
    ' ': () => callbacks.pass(false),
    l: () => callbacks.pass(true),
    e: () => callbacks.press(),
    q: () => callbacks.switchPlayer(),
    t: () => callbacks.toggleShape(),
    m: () => callbacks.toggleMute(),
    p: () => callbacks.togglePause(),
    enter: () => callbacks.confirm(),
    r: () => callbacks.restart(),
  };
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
    if (!keys.has(key) && pressActions[key]) pressActions[key]();
    if (key === 'k' && !keys.has(key)) callbacks.shootStart();
    keys.add(key);
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    keys.delete(key);
    if (key === 'k') callbacks.shootRelease();
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) / rect.width * 1280;
    input.mouseY = (event.clientY - rect.top) / rect.height * 720;
  });
  canvas.addEventListener('pointerdown', (event) => {
    input.mouseDown = true;
    callbacks.shootStart();
    event.preventDefault();
  });
  window.addEventListener('pointerup', () => {
    if (input.mouseDown) callbacks.shootRelease();
    input.mouseDown = false;
  });
  return input;
}
export function movementVector(input) {
  let x = 0;
  let y = 0;
  if (input.keys.has('a') || input.keys.has('arrowleft')) x -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) x += 1;
  if (input.keys.has('w') || input.keys.has('arrowup')) y -= 1;
  if (input.keys.has('s') || input.keys.has('arrowdown')) y += 1;
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length, moving: x !== 0 || y !== 0 };
}
export function isSprinting(input) {
  return input.keys.has('shift');
}
