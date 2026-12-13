// Everything drawn over the scene while fishing: the top bar (spot, clock, creel count, coins),
// the cast power meter, the tension and distance gauges on the rooftop, prompts, and the catch card.
import { clockText } from './spots.js';
import { drawFish } from './fishArt.js';

export function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(12,18,28,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,170,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function text(ctx, s, x, y, size = 20, color = '#f4ecd8', align = 'left', weight = '600') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

export function drawTopBar(ctx, g) {
  panel(ctx, 16, 14, 360, 60);
  text(ctx, g.spot.name, 34, 34, 22, '#ffd98a', 'left', '700');
  text(ctx, `Day ${g.day} · ${clockText(g.hour)} · ${g.phase}`, 34, 58, 17, '#d8e2ee');

  panel(ctx, 500, 14, 280, 60);
  text(ctx, 'CREEL', 520, 44, 16, '#9fb4c8', 'left', '700');
  text(ctx, `${g.catches.length} fish`, 590, 44, 26, '#ffffff', 'left', '700');
  text(ctx, `${g.catches.reduce((s, c) => s + c.kg, 0).toFixed(1)} kg`, 762, 44, 18, '#bfe3c0', 'right');

  panel(ctx, 904, 14, 360, 60);
  const dayCoins = g.catches.reduce((s, c) => s + c.value, 0);
  text(ctx, 'TODAY', 922, 34, 15, '#9fb4c8', 'left', '700');
  text(ctx, `+${dayCoins}¢`, 922, 57, 22, '#ffd86a', 'left', '700');
  text(ctx, 'PURSE', 1100, 34, 15, '#9fb4c8', 'left', '700');
  text(ctx, `${g.tackle.coins}¢`, 1100, 57, 22, '#ffffff', 'left', '700');
}

// Bottom-left gauges sit on the rooftop, never over the water.
export function drawGauges(ctx, g, rod, lure) {
  const c = g.cast;
  panel(ctx, 16, 600, 300, 184);
  text(ctx, `${rod.name}`, 32, 624, 17, '#ffd98a', 'left', '700');
  ctx.fillStyle = lure.color;
  ctx.beginPath(); ctx.arc(38, 650, 7, 0, Math.PI * 2); ctx.fill();
  text(ctx, lure.name, 52, 650, 17, '#e8eef4');

  if (c.phase === 'reeling') {
    const f = c.fish;
    text(ctx, 'LINE TENSION', 32, 684, 17, '#9fb4c8', 'left', '700');
    const x = 32, y = 698, w = 268, h = 22;
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#3a7bd5'); grad.addColorStop(0.25, '#3fbf6a'); grad.addColorStop(0.7, '#e3c23a'); grad.addColorStop(0.88, '#e5482f');
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 0.35; ctx.fillStyle = grad; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1;
    ctx.fillStyle = grad; ctx.fillRect(x, y, w * Math.min(1, f.tension), h);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + w * Math.min(1, f.tension) - 2, y - 4, 4, h + 8);
    text(ctx, 'DISTANCE', 32, 738, 17, '#9fb4c8', 'left', '700');
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, 752, w, 12);
    ctx.fillStyle = '#7fd0ff'; ctx.fillRect(x, 752, w * Math.max(0, Math.min(1, f.dist)), 12);
    text(ctx, f.burst > 0 ? 'RUNNING!' : 'tiring', 300, 738, 17, f.burst > 0 ? '#ff8a6a' : '#bfe3c0', 'right', '700');
  } else if (c.phase === 'charging') {
    text(ctx, 'CAST POWER', 32, 684, 15, '#9fb4c8', 'left', '700');
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(32, 698, 268, 22);
    ctx.fillStyle = '#ffd86a'; ctx.fillRect(32, 698, 268 * c.power * rod.reach, 22);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.strokeRect(32 + 268 * rod.reach, 694, 1, 30);
    text(ctx, 'rod reach', 32 + 268 * rod.reach - 4, 738, 13, '#c8d4e0', 'right');
  } else {
    text(ctx, 'Hold Space / mouse: cast', 32, 690, 16, '#d8e2ee');
    text(ctx, 'Strike on the plunge, not the nibble', 32, 716, 16, '#d8e2ee');
    text(ctx, 'Reel, but ease off when it runs', 32, 742, 16, '#d8e2ee');
    text(ctx, 'M: map   T: tackle   E: end day', 32, 768, 14, '#9fb4c8');
  }
}

// A short centred cue above the water line, e.g. "!" on the take.
export function drawCue(ctx, g, t) {
  const c = g.cast;
  if (c.phase === 'waiting' && c.bite === 'take') {
    const s = 1 + Math.sin(t * 30) * 0.08;
    ctx.save(); ctx.translate(c.bobberX, 420); ctx.scale(s, s);
    panel(ctx, -34, -40, 68, 70, 0.85);
    text(ctx, '!', 0, -4, 54, '#ffdf5a', 'center', '800');
    ctx.restore();
    text(ctx, 'STRIKE NOW', c.bobberX, 470, 18, '#ffffff', 'center', '800');
  } else if (c.phase === 'waiting' && c.bite === 'nibble') {
    text(ctx, 'nibble…', c.bobberX, 448, 17, 'rgba(255,255,255,0.8)', 'center', '600');
  } else if (c.phase === 'lost') {
    panel(ctx, 440, 300, 400, 80, 0.85);
    text(ctx, c.message, 640, 328, 18, '#ffb4a0', 'center', '700');
    text(ctx, 'click to cast again', 640, 356, 15, '#c8d4e0', 'center');
  } else if (c.message && c.phase === 'ready') {
    text(ctx, c.message, 640, 450, 17, '#e8eef4', 'center');
  }
}

// The landed fish, held up on a card with weight, value and a first-catch stamp.
export function drawCatchCard(ctx, cast, isNew, t) {
  ctx.fillStyle = 'rgba(5,8,14,0.45)';
  ctx.fillRect(0, 0, 1280, 800);
  const x = 340, y = 150, w = 600, h = 430;
  ctx.fillStyle = '#f3e9d2';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(122,90,52,0.35)'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
  text(ctx, 'LANDED!', x + w / 2, y + 48, 34, '#8a3c16', 'center', '800');
  const sp = cast.species;
  const drop = Math.max(0, 1 - t * 3);
  const len = Math.min(440, 170 + Math.sqrt(cast.kg) * 80);
  drawFish(ctx, sp, x + w / 2, y + 170 - drop * 60, len, 1, t * 2);
  text(ctx, sp.name, x + w / 2, y + 278, 30, '#2a2016', 'center', '800');
  text(ctx, sp.blurb, x + w / 2, y + 312, 17, '#5a4a36', 'center', '600');
  text(ctx, `${cast.kg.toFixed(2)} kg`, x + 170, y + 362, 30, '#2a4a60', 'center', '800');
  text(ctx, `+${cast.value}¢`, x + w - 170, y + 362, 30, '#9a6a10', 'center', '800');
  text(ctx, 'click to keep fishing', x + w / 2, y + 404, 15, '#7a6a56', 'center');
  if (isNew) {
    ctx.save(); ctx.translate(x + w - 90, y + 70); ctx.rotate(0.25);
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-70, -24, 140, 48, 8); ctx.stroke();
    text(ctx, 'NEW SPECIES', 0, 0, 18, '#c0392b', 'center', '800');
    ctx.restore();
  }
}
