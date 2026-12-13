// The rules of one cast: charge, fly, wait, read the bobber, strike, reel, land or lose.
// Pure state + update(dt, hold edges); drawing lives in scene.js and hud.js.
import { rollSpecies } from './spots.js';
import { fishValue } from './species.js';

export const WATER_Y = 500;
export const ROD_TIP = { x: 300, y: 300 };
export const CAST_NEAR = 380;
export const CAST_FAR = 1200;

export function newCast() {
  return { phase: 'ready', power: 0, powerDir: 1, t: 0, bobberX: 0, bobberY: WATER_Y, dip: 0, events: [], message: '' };
}

// Hold to charge (the meter swings up and down), release to cast.
function updateCharge(c, dt, input, rod) {
  c.power += c.powerDir * dt * 1.15;
  if (c.power >= 1) { c.power = 1; c.powerDir = -1; }
  if (c.power <= 0) { c.power = 0; c.powerDir = 1; }
  // A tap can press and release inside one frame, so "not held" casts too.
  if (input.released || !input.holding) {
    c.phase = 'flying';
    c.t = 0;
    c.targetX = CAST_NEAR + (CAST_FAR - CAST_NEAR) * c.power * rod.reach;
    c.castDepth = (c.targetX - CAST_NEAR) / (CAST_FAR - CAST_NEAR);
  }
}

// Plan what happens under the bobber: some nibbles, then one real take (or nothing if no fish fits).
function planBites(c, rng, ctx) {
  c.species = rollSpecies(rng, ctx.spot, ctx.phase, ctx.lure.id, c.castDepth);
  c.events = [];
  if (!c.species) { c.message = 'Nothing here takes that lure at this hour.'; return; }
  let at = rng.range(1.6, 4.5);
  const nibbles = rng.int(1, 3);
  for (let i = 0; i < nibbles; i++) { c.events.push({ kind: 'nibble', at, len: 0.35 }); at += rng.range(0.8, 1.8); }
  c.events.push({ kind: 'take', at, len: 0.95 });
  c.kg = +(rng.range(c.species.kg[0], c.species.kg[1])).toFixed(2);
}

function activeEvent(c) {
  return c.events.find((e) => c.t >= e.at && c.t < e.at + e.len) || null;
}

function startFight(c, rng, rod) {
  const s = c.species;
  const heft = (c.kg - s.kg[0]) / Math.max(0.01, s.kg[1] - s.kg[0]);
  c.phase = 'reeling';
  c.fish = {
    dist: c.castDepth * 0.85 + 0.15, // 1 = at the cast spot, 0 = in the net
    tension: 0.35, stamina: s.fight.stamina * (0.8 + 0.6 * heft), pull: s.fight.pull * (0.8 + 0.5 * heft),
    burst: 0, burstTimer: rng.range(0.6, 1.6), slack: 0, depth: 0.5, sway: 0,
  };
  c.strength = rod.strength;
  c.reelSpeed = rod.reelSpeed;
}

// The fight: holding reels in and builds tension; the fish runs in bursts that spike it.
function updateFight(c, dt, input, rng) {
  const f = c.fish;
  f.burstTimer -= dt;
  if (f.burstTimer <= 0) {
    if (f.burst > 0) { f.burst = 0; f.burstTimer = rng.range(0.9, 2.2) / (0.5 + c.species.fight.burst); }
    else { f.burst = rng.range(0.6, 1.3); f.burstTimer = f.burst; }
  }
  const running = f.burst > 0 && f.stamina > 0;
  const tired = Math.max(0.25, Math.min(1, f.stamina / c.species.fight.stamina));
  const pull = f.pull * tired * (running ? 2.6 : 0.6);
  if (input.holding) {
    f.tension += (0.45 + pull * 1.1) * dt / c.strength;
    f.dist -= (running ? 0.02 : 0.11) * c.reelSpeed * dt;
    f.slack = 0;
  } else {
    f.tension -= 0.7 * dt;
    f.dist += (running ? 0.09 : 0.015) * pull * dt;
    f.slack += dt;
  }
  if (f.tension > 0.45) f.stamina -= dt * f.tension * 0.8;
  f.tension = Math.max(0, f.tension);
  f.dist = Math.min(1.05, f.dist);
  f.sway += dt * (running ? 9 : 3);
  f.depth = 0.35 + 0.25 * Math.sin(f.sway * 0.4) + (running ? 0.2 : 0);

  if (f.tension >= 1) return lose(c, 'snap', 'SNAP! The line broke.');
  if (f.slack > 2.2 && f.dist > 0.08) return lose(c, 'slip', 'Too slack: it shook the hook.');
  if (f.dist > 1.04) return lose(c, 'run', 'It ran out past your line.');
  if (f.dist <= 0) {
    c.phase = 'landed';
    c.t = 0;
    c.value = fishValue(c.species, c.kg);
  }
  return null;
}

function lose(c, why, message) {
  c.phase = 'lost';
  c.lostWhy = why;
  c.message = message;
  c.t = 0;
  return why;
}

// Advances the cast by dt. ctx = { spot, phase, lure, rod, rng }. Returns an event name for sound/HUD.
export function updateCast(c, dt, input, ctx) {
  const { rng, rod } = ctx;
  c.t += dt;
  switch (c.phase) {
    case 'ready':
      if (input.pressed) { c.phase = 'charging'; c.power = 0; c.powerDir = 1; }
      return null;
    case 'charging':
      updateCharge(c, dt, input, rod);
      return c.phase === 'flying' ? 'cast' : null;
    case 'flying': {
      const k = Math.min(1, c.t / 0.8);
      c.bobberX = ROD_TIP.x + (c.targetX - ROD_TIP.x) * k;
      c.bobberY = ROD_TIP.y + (WATER_Y - ROD_TIP.y) * k - Math.sin(k * Math.PI) * 160;
      if (k >= 1) { c.phase = 'waiting'; c.t = 0; c.bobberY = WATER_Y; planBites(c, rng, ctx); return 'splash'; }
      return null;
    }
    case 'waiting': {
      const e = activeEvent(c);
      c.dip = e ? (e.kind === 'take' ? 22 : 6) * Math.sin(Math.min(1, (c.t - e.at) / 0.12) * Math.PI / 2) : c.dip * 0.8;
      c.bite = e ? e.kind : null;
      if (input.pressed) {
        if (e && e.kind === 'take') { startFight(c, rng, rod); return 'hook'; }
        if (e && e.kind === 'nibble') { lose(c, 'spook', 'Too early: that was a nibble. It swam off.'); return 'spook'; }
        c.phase = 'ready'; c.message = 'Reeled in to recast.';
        return 'recast';
      }
      const last = c.events[c.events.length - 1];
      if (last && c.t > last.at + last.len) { lose(c, 'missed', 'Missed the take. Strike when the float plunges.'); return 'missed'; }
      if (!last && c.t > 6) { c.phase = 'ready'; return 'nothing'; }
      return e && Math.abs(c.t - e.at) < dt ? e.kind : null;
    }
    case 'reeling':
      return updateFight(c, dt, input, rng);
    case 'landed':
    case 'lost':
      if (c.t > 0.5 && input.pressed) { c.phase = 'done'; }
      return null;
    default:
      return null;
  }
}
