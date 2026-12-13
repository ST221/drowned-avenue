// The eight fish of the flooded city: how each looks, where and when it bites, and how it fights.
// shape: body length to height; fight: pull strength, burst rate, stamina; value: coins per kg.
export const SPECIES = [
  {
    id: 'gutter-perch', name: 'Gutter Perch', blurb: 'Lives in drainpipes. Stripes like a crosswalk.',
    kg: [0.2, 0.9], value: 14, depth: [0, 0.5], times: ['dawn', 'noon', 'dusk'], lures: ['spoon', 'worm'],
    look: { len: 1, tall: 0.42, body: '#9fae5a', belly: '#e8e2a8', fin: '#d0632f', pattern: 'bars', patternColor: '#3c4a22' },
    fight: { pull: 0.35, burst: 0.25, stamina: 0.6 },
  },
  {
    id: 'billboard-bream', name: 'Billboard Bream', blurb: 'Flat, shiny and always facing you.',
    kg: [0.4, 1.6], value: 12, depth: [0.1, 0.6], times: ['noon', 'dusk'], lures: ['spoon', 'feather'],
    look: { len: 1, tall: 0.62, body: '#b9c2c9', belly: '#eef2f4', fin: '#7d8a96', pattern: 'scales', patternColor: '#8e9aa5' },
    fight: { pull: 0.45, burst: 0.2, stamina: 0.7 },
  },
  {
    id: 'copper-carp', name: 'Copper Carp', blurb: 'Grew fat on the old mint. Worth its weight.',
    kg: [1.2, 4.5], value: 16, depth: [0.3, 0.8], times: ['dawn', 'dusk'], lures: ['worm', 'dough'],
    look: { len: 1, tall: 0.5, body: '#c26a2c', belly: '#f0bb6a', fin: '#8a3c16', pattern: 'scales', patternColor: '#9a4a1c', whiskers: true },
    fight: { pull: 0.6, burst: 0.3, stamina: 1.2 },
  },
  {
    id: 'signal-pike', name: 'Signal Pike', blurb: 'Hunts by the red light that never turns green.',
    kg: [1.5, 5.5], value: 18, depth: [0.4, 0.9], times: ['dawn', 'dusk', 'night'], lures: ['feather', 'spoon'],
    look: { len: 1, tall: 0.26, body: '#4f7a3a', belly: '#d9dfa2', fin: '#b23a2a', pattern: 'spots', patternColor: '#c9d47a', snout: true },
    fight: { pull: 0.8, burst: 0.55, stamina: 1.0 },
  },
  {
    id: 'glass-minnow', name: 'Glass Minnow', blurb: 'You can read a parking ticket through it.',
    kg: [0.05, 0.2], value: 40, depth: [0, 0.4], times: ['noon', 'night'], lures: ['feather', 'dough'],
    look: { len: 1, tall: 0.3, body: 'rgba(190,235,240,0.55)', belly: 'rgba(240,255,255,0.7)', fin: 'rgba(160,220,230,0.7)', pattern: 'spine', patternColor: '#e8fbff' },
    fight: { pull: 0.15, burst: 0.7, stamina: 0.3 },
  },
  {
    id: 'lamplight-eel', name: 'Lamplight Eel', blurb: 'Glows where the streetlights used to be.',
    kg: [0.8, 3.2], value: 24, depth: [0.6, 1], times: ['night'], lures: ['glow', 'worm'],
    look: { len: 1, tall: 0.14, body: '#2a3550', belly: '#f6d36b', fin: '#3d4d73', pattern: 'lamps', patternColor: '#ffe27a', eel: true },
    fight: { pull: 0.7, burst: 0.45, stamina: 1.4 },
  },
  {
    id: 'turnstile-catfish', name: 'Turnstile Catfish', blurb: 'Lives in the subway. Never paid a fare.',
    kg: [2.5, 9], value: 15, depth: [0.7, 1], times: ['dusk', 'night'], lures: ['dough', 'glow'],
    look: { len: 1, tall: 0.36, body: '#5b5246', belly: '#c8b89a', fin: '#463e34', pattern: 'mottle', patternColor: '#3a332a', whiskers: true },
    fight: { pull: 0.9, burst: 0.25, stamina: 1.8 },
  },
  {
    id: 'mayors-sturgeon', name: "The Mayor's Sturgeon", blurb: 'Still wears the chain of office. Rare.',
    kg: [8, 18], value: 30, depth: [0.85, 1], times: ['night'], lures: ['glow'],
    look: { len: 1, tall: 0.24, body: '#46566a', belly: '#b9c4cf', fin: '#2e3a48', pattern: 'scutes', patternColor: '#d8b74a', snout: true, chain: true },
    fight: { pull: 1.0, burst: 0.6, stamina: 2.4 }, rare: true,
  },
];

export const byId = (id) => SPECIES.find((s) => s.id === id);

// Coins for one fish: weight times the species rate, with a small bonus for the upper end of its range.
export function fishValue(species, kg) {
  const span = species.kg[1] - species.kg[0];
  const trophy = span > 0 ? (kg - species.kg[0]) / span : 0;
  return Math.round(kg * species.value * (1 + 0.5 * trophy) + 3);
}
