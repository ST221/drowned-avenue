// Keyboard and mouse: "hold" is Space or the left mouse button, used for casting and reeling.
// Clicks are queued with their canvas position so menus can hit-test them.
export function createInput(canvas, toLogical) {
  const state = { holding: false, pressed: false, released: false, clicks: [], keys: [], mouse: { x: 0, y: 0 } };
  const down = () => { if (!state.holding) state.pressed = true; state.holding = true; };
  const up = () => { if (state.holding) state.released = true; state.holding = false; };

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) down(); return; }
    state.keys.push(e.key);
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space') up(); });
  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    const p = toLogical(e.clientX, e.clientY);
    state.clicks.push(p);
    down();
  });
  window.addEventListener('mouseup', (e) => { if (e.button === 0) up(); });
  canvas.addEventListener('mousemove', (e) => { state.mouse = toLogical(e.clientX, e.clientY); });
  window.addEventListener('blur', up);

  // Call once per frame after the game has read the edges.
  state.endFrame = () => { state.pressed = false; state.released = false; state.clicks.length = 0; state.keys.length = 0; };
  return state;
}
