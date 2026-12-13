// The end-of-day Ledger (every catch, weights, coins, best fish, the day's total) beside the
// Tackle Shop, plus the map for choosing a spot. Each screen returns clickable buttons.
import { panel, text } from './hud.js';
import { drawFish } from './fishArt.js';
import { RODS, LURES } from './gear.js';
import { SPOTS } from './spots.js';
import { SPECIES } from './species.js';

function button(ctx, buttons, x, y, w, h, label, action, enabled = true, hot = false) {
  ctx.fillStyle = !enabled ? 'rgba(80,80,80,0.5)' : hot ? '#e0a33a' : '#2f5d7a';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2, 16, enabled ? '#fff' : '#bbb', 'center', '700');
  if (enabled) buttons.push({ x, y, w, h, action });
}

export function drawLedger(ctx, g) {
  const buttons = [];
  ctx.fillStyle = 'rgba(6,10,18,0.6)';
  ctx.fillRect(0, 0, 1280, 800);

  // left: the paper ledger of the day
  ctx.fillStyle = '#f1e6cc';
  ctx.beginPath(); ctx.roundRect(40, 40, 640, 720, 14); ctx.fill();
  ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, `Day ${g.day} Ledger`, 70, 84, 32, '#5a2e12', 'left', '800');
  text(ctx, g.spot.name, 650, 84, 18, '#7a5a34', 'right', '700');
  ctx.strokeStyle = 'rgba(90,46,18,0.25)'; ctx.lineWidth = 1;
  for (let y = 130; y < 640; y += 40) { ctx.beginPath(); ctx.moveTo(70, y); ctx.lineTo(650, y); ctx.stroke(); }
  text(ctx, 'TIME', 70, 116, 14, '#8a6a46', 'left', '700');
  text(ctx, 'FISH', 210, 116, 14, '#8a6a46', 'left', '700');
  text(ctx, 'KG', 520, 116, 14, '#8a6a46', 'right', '700');
  text(ctx, 'COINS', 650, 116, 14, '#8a6a46', 'right', '700');
  const rows = g.catches.slice(-12);
  rows.forEach((c, i) => {
    const y = 150 + i * 40;
    text(ctx, c.time, 70, y, 17, '#3a2a1a', 'left', '600');
    drawFish(ctx, c.species, 170, y, 52, 1, 0);
    text(ctx, c.species.name, 210, y, 18, '#2a2016', 'left', '700');
    text(ctx, c.kg.toFixed(2), 520, y, 18, '#2a4a60', 'right', '700');
    text(ctx, `${c.value}¢`, 650, y, 18, '#9a6a10', 'right', '800');
  });
  if (!rows.length) text(ctx, 'No fish today. The water keeps its secrets.', 360, 300, 18, '#7a6a56', 'center');
  const total = g.catches.reduce((s, c) => s + c.value, 0);
  const best = g.catches.reduce((b, c) => (!b || c.value > b.value ? c : b), null);
  ctx.strokeStyle = '#5a2e12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(70, 660); ctx.lineTo(650, 660); ctx.stroke();
  text(ctx, `${g.catches.length} fish · ${g.catches.reduce((s, c) => s + c.kg, 0).toFixed(1)} kg`, 70, 690, 20, '#3a2a1a', 'left', '700');
  text(ctx, `Day worth: ${total}¢`, 650, 690, 26, '#8a3c16', 'right', '800');
  if (best) text(ctx, `Best: ${best.species.name}, ${best.kg.toFixed(2)} kg`, 70, 728, 17, '#5a4a36', 'left', '600');
  const found = new Set(g.journal);
  text(ctx, `Species found ${found.size}/${SPECIES.length}`, 650, 728, 17, '#5a4a36', 'right', '600');

  // right: the shop
  panel(ctx, 710, 40, 530, 720, 0.9);
  text(ctx, 'Tackle Shop', 740, 84, 30, '#ffd98a', 'left', '800');
  text(ctx, `Purse ${g.tackle.coins}¢`, 1210, 84, 22, '#ffffff', 'right', '700');
  text(ctx, 'RODS: reach and line strength', 740, 124, 15, '#9fb4c8', 'left', '700');
  RODS.forEach((r, i) => {
    const y = 140 + i * 70;
    const owned = g.tackle.rods.includes(r.id);
    text(ctx, r.name, 740, y + 20, 19, '#f4ecd8', 'left', '700');
    text(ctx, r.note, 740, y + 46, 15, '#b8c6d4');
    if (owned) button(ctx, buttons, 1090, y + 10, 120, 40, g.tackle.rod === r.id ? 'In hand' : 'Use', { kind: 'use-rod', id: r.id }, g.tackle.rod !== r.id, g.tackle.rod === r.id);
    else button(ctx, buttons, 1090, y + 10, 120, 40, `Buy ${r.price}¢`, { kind: 'buy-rod', id: r.id }, g.tackle.coins >= r.price);
  });
  text(ctx, 'LURES: who bites', 740, 362, 15, '#9fb4c8', 'left', '700');
  LURES.forEach((l, i) => {
    const y = 378 + i * 62;
    const owned = g.tackle.lures.includes(l.id);
    ctx.fillStyle = l.color; ctx.beginPath(); ctx.arc(752, y + 24, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, l.name, 772, y + 16, 18, '#f4ecd8', 'left', '700');
    text(ctx, l.note, 772, y + 40, 14, '#b8c6d4');
    if (owned) button(ctx, buttons, 1090, y + 8, 120, 36, g.tackle.lure === l.id ? 'Tied on' : 'Use', { kind: 'use-lure', id: l.id }, g.tackle.lure !== l.id, g.tackle.lure === l.id);
    else button(ctx, buttons, 1090, y + 8, 120, 36, `Buy ${l.price}¢`, { kind: 'buy-lure', id: l.id }, g.tackle.coins >= l.price);
  });
  button(ctx, buttons, 740, 696, 470, 46, g.dayOver ? `Sleep: start Day ${g.day + 1}` : 'Back to the water', { kind: g.dayOver ? 'next-day' : 'close' }, true, true);
  return buttons;
}

export function drawMap(ctx, g) {
  const buttons = [];
  ctx.fillStyle = 'rgba(6,10,18,0.7)';
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 240, 120, 800, 560, 0.92);
  text(ctx, 'Where to fish?', 640, 170, 32, '#ffd98a', 'center', '800');
  text(ctx, 'Deeper spots need a longer rod to reach the good water. Rowing costs time. Esc: stay.', 640, 206, 16, '#b8c6d4', 'center');
  SPOTS.forEach((s, i) => {
    const y = 240 + i * 130;
    panel(ctx, 280, y, 720, 110, 0.6);
    text(ctx, s.name, 310, y + 34, 24, '#f4ecd8', 'left', '800');
    text(ctx, s.note, 310, y + 66, 16, '#b8c6d4');
    text(ctx, `depth ${'▮'.repeat(Math.round(s.depth * 5))}`, 310, y + 92, 14, '#7fd0ff');
    button(ctx, buttons, 850, y + 32, 120, 44, g.spot.id === s.id ? 'Here' : 'Row there', { kind: 'spot', id: s.id }, g.spot.id !== s.id, g.spot.id === s.id);
  });
  return buttons;
}

export function hitButton(buttons, p) {
  return buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) || null;
}
