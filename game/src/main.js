// Drowned Avenue: the game loop and the screens (title, fishing, catch card, map, ledger + shop).
import { makeRng } from './rng.js';
import { createInput } from './input.js';
import { SPOTS, DAY_SECONDS, hourAt, phaseAt, clockText } from './spots.js';
import { newTackle, rodById, lureById, buy } from './gear.js';
import { newCast, updateCast } from './fishing.js';
import { drawScene, drawRod } from './scene.js';
import { drawLine, drawBobber, drawHookedFish } from './tackleArt.js';
import { drawTopBar, drawGauges, drawCue, drawCatchCard, panel, text } from './hud.js';
import { drawLedger, drawMap, hitButton } from './ledger.js';
import { sfx } from './audio.js';
import { shotFromQuery } from './shots.js';

const W = 1280, H = 800;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  view = { scale, ox: (canvas.width - W * scale) / 2, oy: (canvas.height - H * scale) / 2, dpr };
}
const toLogical = (cx, cy) => ({ x: (cx * view.dpr - view.ox) / view.scale, y: (cy * view.dpr - view.oy) / view.scale });

export function newGame(seed) {
  return {
    seed, rng: makeRng(seed), day: 1, clock: 0, hour: 6, phase: 'dawn', spot: SPOTS[0],
    tackle: newTackle(), catches: [], journal: [], cast: newCast(), mode: 'title', dayOver: false, t: 0, buttons: [],
  };
}

function say(s) { status.textContent = s; }

function onCastEvent(g, ev) {
  if (!ev) return;
  if (sfx[ev]) sfx[ev]();
  if (ev === 'take') say('The float plunges: strike now.');
  if (ev === 'hook') say(`Hooked a fish. Reel, and ease off when it runs.`);
  if (['snap', 'slip', 'run'].includes(ev)) { sfx.snap(); say(g.cast.message); }
}

function landFish(g) {
  const c = g.cast;
  const isNew = !g.journal.includes(c.species.id);
  if (isNew) g.journal.push(c.species.id);
  g.catches.push({ species: c.species, kg: c.kg, value: c.value, time: clockText(g.hour), spot: g.spot.name });
  g.tackle.coins += c.value;
  g.cardNew = isNew;
  g.mode = 'card';
  g.cardT = 0;
  sfx.land();
  say(`Landed a ${c.species.name}, ${c.kg.toFixed(2)} kilograms, worth ${c.value} coins.`);
}

function applyAction(g, a) {
  const t = g.tackle;
  if (a.kind === 'buy-rod' && buy(t, 'rod', a.id)) sfx.coin();
  if (a.kind === 'buy-lure' && buy(t, 'lure', a.id)) sfx.coin();
  if (a.kind === 'use-rod') t.rod = a.id;
  if (a.kind === 'use-lure') t.lure = a.id;
  if (a.kind === 'spot') { g.spot = SPOTS.find((s) => s.id === a.id); g.clock = Math.min(DAY_SECONDS, g.clock + 12); g.mode = 'fish'; g.cast = newCast(); }
  if (a.kind === 'close') g.mode = 'fish';
  if (a.kind === 'next-day') { g.day += 1; g.clock = 0; g.catches = []; g.dayOver = false; g.mode = 'fish'; g.cast = newCast(); }
}

function update(g, dt, input) {
  g.t += dt;
  if (g.mode === 'title') { if (input.pressed || input.keys.length) { g.mode = 'fish'; sfx.splash(); } return; }
  if (g.mode === 'ledger' || g.mode === 'map') {
    for (const p of input.clicks) { const b = hitButton(g.buttons, p); if (b) applyAction(g, b.action); }
    if (input.keys.includes('Escape') && !g.dayOver) g.mode = 'fish';
    if (g.mode === 'fish') g.swallowHold = true; // the click that closed a menu must not start a cast
    return;
  }
  if (g.mode === 'card') { g.cardT += dt; if (g.cardT > 0.6 && input.pressed) { g.mode = 'fish'; g.cast = newCast(); g.swallowHold = true; } return; }
  if (g.swallowHold) {
    if (input.holding) input = { ...input, holding: false, pressed: false, released: false };
    else g.swallowHold = false;
  }

  // fishing
  const busy = ['reeling', 'waiting', 'flying', 'charging'].includes(g.cast.phase);
  if (!busy) {
    const k = input.keys.map((s) => s.toLowerCase());
    if (k.includes('m')) { g.mode = 'map'; return; }
    if (k.includes('t')) { g.mode = 'ledger'; return; }
    if (k.includes('e')) { g.clock = DAY_SECONDS; }
  }
  g.clock += dt;
  g.hour = hourAt(g.clock);
  g.phase = phaseAt(g.hour);
  const rod = rodById(g.tackle.rod), lure = lureById(g.tackle.lure);
  const ev = updateCast(g.cast, dt, input, { spot: g.spot, phase: g.phase, lure, rod, rng: g.rng });
  onCastEvent(g, ev);
  if (g.cast.phase === 'reeling' && input.holding && Math.floor(g.t * 14) !== Math.floor((g.t - dt) * 14)) sfx.reel();
  if (g.cast.phase === 'landed') landFish(g);
  if (g.cast.phase === 'done') g.cast = newCast();
  if (g.clock >= DAY_SECONDS && !busy) { g.dayOver = true; g.mode = 'ledger'; say('Night falls. The ledger is open.'); }
}

export function render(g) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b1018';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  const c = g.cast;
  const tension = c.phase === 'reeling' ? Math.min(1, c.fish.tension) : 0;
  drawScene(ctx, { hour: g.hour, t: g.t, spot: g.spot, castPhase: c.phase, power: c.power, tension, seed: g.seed });
  if (c.phase === 'reeling') drawHookedFish(ctx, c, g.t);
  const tip = drawRod(ctx, c.phase, c.power, tension);
  if (!['ready', 'charging', 'done'].includes(c.phase) && g.mode !== 'card') drawLine(ctx, tip, c, g.t);
  drawBobber(ctx, c, g.t);
  if (g.mode === 'title') drawTitle(ctx, g);
  else {
    drawTopBar(ctx, g);
    drawGauges(ctx, g, rodById(g.tackle.rod), lureById(g.tackle.lure));
    drawCue(ctx, g, g.t);
    if (g.mode === 'card') drawCatchCard(ctx, c, g.cardNew, g.cardT);
    if (g.mode === 'ledger') g.buttons = drawLedger(ctx, g);
    if (g.mode === 'map') g.buttons = drawMap(ctx, g);
  }
  ctx.restore();
}

function drawTitle(ctx, g) {
  panel(ctx, 380, 120, 520, 250, 0.82);
  text(ctx, 'DROWNED AVENUE', 640, 180, 48, '#ffd98a', 'center', '800');
  text(ctx, 'The city flooded to the third floor.', 640, 232, 20, '#e8eef4', 'center');
  text(ctx, 'The fish moved in. You brought a rod.', 640, 262, 20, '#e8eef4', 'center');
  text(ctx, 'click or press Space to start', 640, 326, 18, '#9fd0ff', 'center', '700');
}

function boot() {
  resize();
  window.addEventListener('resize', () => { resize(); });
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed')) || 1;
  const shot = params.get('shot');
  if (shot) {
    const g = shotFromQuery(shot, seed, newGame);
    render(g);
    window.addEventListener('resize', () => render(g));
    return;
  }
  const g = newGame(seed + Math.floor(Date.now() / 1000) % 100000);
  const input = createInput(canvas, toLogical);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(g, dt, input);
    input.endFrame();
    render(g);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

boot();
