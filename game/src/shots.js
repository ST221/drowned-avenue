// Seeded ?shot= scenes for the screenshots: each builds a game state by hand and the page
// renders it once, so the same query always paints the same frame.
import { SPOTS, hourAt, clockText } from './spots.js';
import { byId, fishValue } from './species.js';
import { newCast, WATER_Y } from './fishing.js';
import { makeRng } from './rng.js';

const spot = (id) => SPOTS.find((s) => s.id === id);

// A plausible day's creel, rolled from the seed.
function fillCreel(g, picks, rng) {
  let hour = 6.4;
  for (const id of picks) {
    const s = byId(id);
    const kg = +rng.range(s.kg[0], s.kg[1]).toFixed(2);
    hour += rng.range(0.6, 1.6);
    g.catches.push({ species: s, kg, value: fishValue(s, kg), time: clockText(hour), spot: g.spot.name });
    if (!g.journal.includes(id)) g.journal.push(id);
  }
  g.tackle.coins = 180 + g.catches.reduce((sum, c) => sum + c.value, 0);
}

function setClock(g, hour) {
  g.clock = ((hour - 6) / 18) * 300;
  g.hour = hourAt(g.clock);
  g.phase = hour < 9 ? 'dawn' : hour < 17 ? 'noon' : hour < 20 ? 'dusk' : 'night';
}

export function shotFromQuery(name, seed, newGame) {
  const g = newGame(seed);
  const rng = makeRng(seed * 977 + 13);
  g.mode = 'fish';
  g.t = 4.2;
  g.tackle.rods.push('antenna');
  g.tackle.lures.push('spoon', 'feather');
  g.day = 3;

  if (name === 'fight') {
    g.spot = spot('clock');
    setClock(g, 18.7);
    g.tackle.rod = 'antenna'; g.tackle.lure = 'spoon';
    fillCreel(g, ['gutter-perch', 'billboard-bream', 'gutter-perch', 'copper-carp', 'billboard-bream'], rng);
    const c = newCast();
    c.phase = 'reeling'; c.bobberX = 1010; c.castDepth = 0.78;
    c.species = byId('signal-pike'); c.kg = 4.36;
    c.fish = { dist: 0.62, tension: 0.81, stamina: 0.6, pull: 0.8, burst: 0.8, burstTimer: 0.5, slack: 0, depth: 0.55, sway: 2.1 };
    g.cast = c;
  } else if (name === 'card') {
    g.spot = spot('garden');
    setClock(g, 11.2);
    fillCreel(g, ['gutter-perch', 'billboard-bream'], rng);
    const c = newCast();
    c.phase = 'landed'; c.species = byId('copper-carp'); c.kg = 3.82; c.value = fishValue(c.species, c.kg);
    g.cast = c;
    g.mode = 'card'; g.cardNew = true; g.cardT = 1.2;
  } else if (name === 'ledger') {
    g.spot = spot('subway');
    setClock(g, 23.9);
    g.tackle.lures.push('glow');
    g.tackle.lure = 'glow';
    fillCreel(g, ['gutter-perch', 'glass-minnow', 'billboard-bream', 'copper-carp', 'signal-pike', 'signal-pike', 'turnstile-catfish', 'lamplight-eel', 'lamplight-eel', 'mayors-sturgeon'], rng);
    g.mode = 'ledger'; g.dayOver = true;
  } else if (name === 'bite') {
    g.spot = spot('subway');
    setClock(g, 22.3);
    g.tackle.rod = 'antenna'; g.tackle.lures.push('glow'); g.tackle.lure = 'glow';
    fillCreel(g, ['lamplight-eel', 'turnstile-catfish', 'signal-pike'], rng);
    const c = newCast();
    c.phase = 'waiting'; c.bobberX = 660; c.bobberY = WATER_Y; c.dip = 9; c.bite = 'take';
    g.cast = c;
  } else {
    g.mode = 'title';
    setClock(g, 7.5);
  }
  return g;
}
