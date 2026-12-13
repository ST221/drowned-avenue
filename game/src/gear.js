// Rods and lures sold at the Tackle Shop. A rod sets how far the cast reaches and how much tension
// the line holds; a lure decides which species are tempted.
export const RODS = [
  { id: 'broom', name: 'Broom-Handle Rod', price: 0, reach: 0.62, strength: 1.0, reelSpeed: 1.0, note: 'Short cast, light line.' },
  { id: 'antenna', name: 'TV-Antenna Rod', price: 120, reach: 0.82, strength: 1.3, reelSpeed: 1.15, note: 'Casts to the mid channel.' },
  { id: 'crane', name: 'Crane-Cable Rod', price: 340, reach: 1.0, strength: 1.7, reelSpeed: 1.3, note: 'Reaches the deep subway mouth.' },
];

export const LURES = [
  { id: 'worm', name: 'Rooftop Worm', price: 0, color: '#c96b6b', note: 'Perch, carp, eels.' },
  { id: 'spoon', name: 'Bottle-Cap Spoon', price: 40, color: '#e0c050', note: 'Flashes for perch, bream, pike.' },
  { id: 'feather', name: 'Pigeon Feather', price: 60, color: '#d8d8e0', note: 'Pike and glass minnows.' },
  { id: 'dough', name: 'Pretzel Dough', price: 80, color: '#d9a35a', note: 'Carp and catfish.' },
  { id: 'glow', name: 'Glowstick Grub', price: 150, color: '#7dff9a', note: 'Night eels. The Mayor likes it.' },
];

export const rodById = (id) => RODS.find((r) => r.id === id);
export const lureById = (id) => LURES.find((l) => l.id === id);

// The kit a new angler starts with, and what they own; buy() returns false if coins are short.
export function newTackle() {
  return { coins: 0, rods: ['broom'], lures: ['worm'], rod: 'broom', lure: 'worm' };
}

export function buy(tackle, kind, id) {
  const item = kind === 'rod' ? rodById(id) : lureById(id);
  const owned = kind === 'rod' ? tackle.rods : tackle.lures;
  if (!item || owned.includes(id) || tackle.coins < item.price) return false;
  tackle.coins -= item.price;
  owned.push(id);
  if (kind === 'rod') tackle.rod = id; else tackle.lure = id;
  return true;
}
