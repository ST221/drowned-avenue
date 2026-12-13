// Fishing spots and the clock. Each spot has its own water depth and fish; the clock turns the day
// from dawn to night, and some fish only come out at certain times.
import { SPECIES } from './species.js';
import { weightedPick } from './rng.js';

export const SPOTS = [
  { id: 'garden', name: 'Rooftop Garden', depth: 0.45, landmark: 'garden', note: 'Shallow, sunny, friendly fish.' },
  { id: 'clock', name: 'Clock Tower', depth: 0.75, landmark: 'clock', note: 'Mid channel. Pike circle the dial.' },
  { id: 'subway', name: 'Subway Mouth', depth: 1.0, landmark: 'subway', note: 'Deep and dark. Big things below.' },
];

// One in-game day: 06:00 to 24:00 over DAY_SECONDS of play.
export const DAY_SECONDS = 300;
export const DAY_START_HOUR = 6;
export const DAY_END_HOUR = 24;

export function hourAt(clock) {
  return DAY_START_HOUR + (DAY_END_HOUR - DAY_START_HOUR) * Math.min(1, clock / DAY_SECONDS);
}

export function phaseAt(hour) {
  if (hour < 9) return 'dawn';
  if (hour < 17) return 'noon';
  if (hour < 20) return 'dusk';
  return 'night';
}

export function clockText(hour) {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour % 1) * 60);
  return `${String(h).padStart(2, '0')}:${String(m - (m % 5)).padStart(2, '0')}`;
}

// Which fish could bite here, now, on this lure, at this cast depth (0 near the roof .. 1 far and deep).
export function biteTable(spot, phase, lureId, castDepth) {
  const depth = castDepth * spot.depth;
  const table = [];
  for (const s of SPECIES) {
    if (!s.times.includes(phase)) continue;
    if (depth < s.depth[0] - 0.08 || depth > s.depth[1] + 0.08) continue;
    let weight = s.rare ? 0.6 : 4;
    if (s.lures.includes(lureId)) weight *= 3; else weight *= 0.25;
    table.push({ item: s, weight });
  }
  return table;
}

export function rollSpecies(rng, spot, phase, lureId, castDepth) {
  const table = biteTable(spot, phase, lureId, castDepth);
  return table.length ? weightedPick(rng, table) : null;
}
