// The flooded city: sky that follows the clock, sunk buildings, the spot's landmark, the water
// with reflections and ripples, and the rooftop the angler stands on.
import { WATER_Y } from './fishing.js';
import { makeRng } from './rng.js';

const W = 1280, H = 800;

// Sky keyframes by hour: top colour, horizon colour, water tint, light level.
const SKY = [
  [5, '#1b2140', '#c46a5a', '#1f3346', 0.35],
  [8, '#5b86b8', '#f2c48a', '#2f5a6e', 0.8],
  [13, '#4f9bd6', '#bfe3f2', '#2c6a80', 1],
  [17.5, '#3b5c9a', '#f0a86a', '#2a4c66', 0.8],
  [19.5, '#2a2550', '#e0705a', '#22344c', 0.55],
  [21.5, '#0d1230', '#3a3a6a', '#101c30', 0.25],
  [25, '#070a1c', '#1c2246', '#0a1424', 0.18],
];

const mix = (a, b, k) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
};

export function skyAt(hour) {
  let i = 0;
  while (i < SKY.length - 2 && hour > SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1];
  const k = Math.max(0, Math.min(1, (hour - a[0]) / (b[0] - a[0])));
  return { top: mix(a[1], b[1], k), horizon: mix(a[2], b[2], k), water: mix(a[3], b[3], k), light: a[4] + (b[4] - a[4]) * k };
}

function drawSky(ctx, sky, hour, t) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, sky.top);
  g.addColorStop(1, sky.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_Y);
  // stars at night
  if (sky.light < 0.5) {
    const r = makeRng(7);
    ctx.fillStyle = `rgba(255,255,240,${(0.5 - sky.light) * 1.6})`;
    for (let i = 0; i < 90; i++) ctx.fillRect(r.next() * W, r.next() * WATER_Y * 0.7, 1.6, 1.6);
  }
  // sun or moon on an arc across the day
  const day = hour < 20.5;
  const k = day ? (hour - 6) / 14.5 : (hour - 20.5) / 4;
  const x = 140 + k * 1000, y = WATER_Y - 40 - Math.sin(Math.min(1, Math.max(0, k)) * Math.PI) * 340;
  ctx.save();
  ctx.shadowColor = day ? '#ffd890' : '#cfd8ff';
  ctx.shadowBlur = 60;
  ctx.fillStyle = day ? (hour > 17 ? '#ffb070' : '#fff2c0') : '#e8ecff';
  ctx.beginPath(); ctx.arc(x, y, day ? 38 : 26, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // drifting clouds
  ctx.fillStyle = `rgba(255,255,255,${0.12 + sky.light * 0.18})`;
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 + t * 6) % (W + 300)) - 150, cy = 70 + (i % 3) * 55;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 90, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 50, cy - 10, 60, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Sunk buildings on the horizon, a seeded skyline with lit windows after dusk.
function drawSkyline(ctx, sky, seed) {
  const r = makeRng(seed);
  const layers = [[0.55, 330, 190], [0.8, 400, 120]];
  for (const [shade, base, tall] of layers) {
    let x = 330;
    while (x < W) {
      const w = r.range(50, 120), h = r.range(tall * 0.4, tall);
      ctx.fillStyle = mix('#1a2232', '#3c4a60', shade * sky.light);
      ctx.fillRect(x, WATER_Y - (WATER_Y - base) - h + 40, w, h + (WATER_Y - base));
      const lit = sky.light < 0.6;
      for (let wy = WATER_Y - (WATER_Y - base) - h + 52; wy < WATER_Y - 8; wy += 18) {
        for (let wx = x + 8; wx < x + w - 10; wx += 16) {
          const on = r.next() < (lit ? 0.35 : 0.0);
          ctx.fillStyle = on ? 'rgba(255,214,120,0.85)' : `rgba(10,15,25,${0.35 + 0.2 * shade})`;
          ctx.fillRect(wx, wy, 8, 10);
        }
      }
      x += w + r.range(6, 30);
    }
  }
}

function drawLandmark(ctx, spot, sky, hour) {
  const shade = mix('#1c2433', '#55657c', sky.light);
  ctx.fillStyle = shade;
  if (spot.landmark === 'clock') {
    ctx.fillRect(860, 150, 120, WATER_Y - 150);
    ctx.beginPath(); ctx.moveTo(850, 152); ctx.lineTo(920, 80); ctx.lineTo(990, 152); ctx.fill();
    ctx.fillStyle = '#efe6c8';
    ctx.beginPath(); ctx.arc(920, 215, 42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 4;
    const a = ((hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(920, 215); ctx.lineTo(920 + Math.cos(a) * 24, 215 + Math.sin(a) * 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(920, 215); ctx.lineTo(920, 180); ctx.stroke();
  } else if (spot.landmark === 'subway') {
    ctx.fillRect(760, 410, 300, 90);
    ctx.fillStyle = '#0a0d14';
    ctx.beginPath(); ctx.ellipse(910, 500, 110, 70, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#c33a2e'; ctx.fillRect(820, 380, 180, 30);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('CENTRAL  LINE', 910, 402);
  } else {
    ctx.fillRect(700, 430, 160, 70);
    ctx.fillStyle = mix('#1e3a24', '#4a8a4a', sky.light);
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(715 + i * 26, 430, 22, Math.PI, 0); ctx.fill(); }
  }
  // a half-sunk street sign and a lamp post near the shore
  ctx.fillStyle = shade;
  ctx.fillRect(560, 400, 6, 100);
  ctx.fillStyle = '#2f6b45';
  ctx.fillRect(520, 395, 90, 26);
  ctx.fillStyle = '#e8f0e8'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('5th AVE', 565, 413);
  ctx.fillStyle = shade;
  ctx.fillRect(1120, 330, 6, 170);
  ctx.fillStyle = sky.light < 0.6 ? '#ffe2a0' : '#8a97a8';
  if (sky.light < 0.6) { ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 40; }
  ctx.beginPath(); ctx.arc(1123, 326, 11, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
}

function drawWater(ctx, sky, t) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, sky.water);
  g.addColorStop(1, '#050a12');
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // reflected horizon glow and wave lines
  ctx.fillStyle = sky.horizon;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(0, WATER_Y, W, 6);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = `rgba(255,255,255,${0.08 + sky.light * 0.1})`;
  ctx.lineWidth = 2;
  for (let row = 0; row < 14; row++) {
    const y = WATER_Y + 10 + row * row * 1.9;
    const len = 30 + row * 6;
    for (let i = 0; i < 9; i++) {
      const x = ((i * 157 + row * 71 + t * (12 + row)) % (W + 100)) - 50;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    }
  }
  drawSunkStreet(ctx, sky);
  // god rays / light shafts into the water
  ctx.fillStyle = `rgba(200,230,255,${0.03 + sky.light * 0.04})`;
  for (let i = 0; i < 4; i++) {
    const x = 420 + i * 220;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 60, WATER_Y); ctx.lineTo(x + 140, H); ctx.lineTo(x + 30, H); ctx.fill();
  }
}

// The drowned street under the surface: a sunk car, a bus-stop sign, a traffic light still blinking
// red, weed swaying from the kerb. Faded by depth so the fish stay readable.
function drawSunkStreet(ctx, sky) {
  ctx.save();
  ctx.globalAlpha = 0.5;
  const dim = mix('#0c1824', '#29465a', sky.light);
  // the road surface far below
  ctx.fillStyle = dim;
  ctx.fillRect(330, 742, 950, 58);
  ctx.fillStyle = 'rgba(220,210,120,0.35)';
  for (let x = 360; x < 1280; x += 90) ctx.fillRect(x, 768, 46, 5);
  // a sunk hatchback
  ctx.fillStyle = mix('#3a1e22', '#7a3a3a', sky.light);
  ctx.beginPath(); ctx.roundRect(470, 702, 170, 44, 10); ctx.fill();
  ctx.beginPath(); ctx.roundRect(505, 674, 100, 36, 12); ctx.fill();
  ctx.fillStyle = 'rgba(150,200,220,0.35)';
  ctx.fillRect(516, 682, 36, 22); ctx.fillRect(560, 682, 36, 22);
  ctx.fillStyle = '#0a0f16';
  ctx.beginPath(); ctx.arc(505, 746, 15, 0, Math.PI * 2); ctx.arc(605, 746, 15, 0, Math.PI * 2); ctx.fill();
  // bus stop sign
  ctx.fillStyle = dim; ctx.fillRect(788, 640, 6, 110);
  ctx.fillStyle = mix('#1a3a5a', '#3a7ab0', sky.light); ctx.beginPath(); ctx.arc(791, 640, 18, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#e8f0f8'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('BUS', 791, 641);
  ctx.globalAlpha = 0.5;
  // the traffic light that never turns green
  ctx.fillStyle = dim; ctx.fillRect(1040, 600, 8, 150);
  ctx.fillStyle = '#10161e'; ctx.beginPath(); ctx.roundRect(1026, 560, 36, 82, 6); ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.shadowColor = '#ff3a2a'; ctx.shadowBlur = 24;
  ctx.fillStyle = '#ff4a3a'; ctx.beginPath(); ctx.arc(1044, 578, 9, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#3a2a10'; ctx.beginPath(); ctx.arc(1044, 601, 9, 0, Math.PI * 2); ctx.arc(1044, 624, 9, 0, Math.PI * 2); ctx.fill();
  // weed
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = mix('#1c3a24', '#3f7a4a', sky.light); ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x = 360 + i * 105 + (i % 2) * 30;
    ctx.beginPath(); ctx.moveTo(x, 760); ctx.quadraticCurveTo(x + 18, 720, x - 6, 680 - (i % 3) * 18); ctx.stroke();
  }
  ctx.restore();
}

// Lit windows and the lamp reflected as broken streaks on the surface at night.
function drawReflections(ctx, sky, t) {
  if (sky.light > 0.6) return;
  const r = makeRng(11);
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const x = 340 + r.next() * 930, w = 6 + r.next() * 8;
    ctx.fillStyle = `rgba(255,210,120,${0.12 + r.next() * 0.18})`;
    for (let k = 0; k < 4; k++) {
      const y = WATER_Y + 8 + k * 14 + r.next() * 6;
      ctx.fillRect(x + Math.sin(t * 2 + i + k) * 4, y, w * (1 - k * 0.18), 3);
    }
  }
  ctx.restore();
}

// The rooftop in the foreground with planters, a bucket, and the angler.
function drawRooftop(ctx, sky, castPhase, power, tension) {
  ctx.fillStyle = mix('#2a2a30', '#6a6258', sky.light);
  ctx.fillRect(0, 470, 330, H - 470);
  ctx.fillStyle = mix('#1c1c22', '#4a443c', sky.light);
  ctx.fillRect(0, 462, 340, 14);
  ctx.fillStyle = mix('#14141a', '#3a342e', sky.light);
  for (let i = 0; i < 8; i++) ctx.fillRect(i * 44, 476, 2, H - 476);
  // planter with herbs
  ctx.fillStyle = '#7a4a2e'; ctx.fillRect(18, 420, 70, 44);
  ctx.fillStyle = '#3f7a3c';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(28 + i * 13, 414, 8, 18, (i - 2) * 0.25, 0, Math.PI * 2); ctx.fill(); }
  // bucket
  ctx.fillStyle = '#3a6a8a'; ctx.beginPath(); ctx.moveTo(240, 430); ctx.lineTo(290, 430); ctx.lineTo(284, 466); ctx.lineTo(246, 466); ctx.fill();
  ctx.strokeStyle = '#2a4a60'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(265, 430, 24, Math.PI, 0); ctx.stroke();
  drawAngler(ctx, castPhase, power, tension);
}

function drawAngler(ctx, castPhase, power, tension) {
  const x = 175, y = 462;
  const lean = castPhase === 'charging' ? -0.25 * power : castPhase === 'reeling' ? 0.18 * tension : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#26303c';
  ctx.fillRect(-16, -60, 12, 60); ctx.fillRect(4, -60, 12, 60);
  ctx.rotate(lean);
  ctx.fillStyle = '#d9822b'; // rain coat
  ctx.beginPath(); ctx.moveTo(-24, -58); ctx.lineTo(24, -58); ctx.lineTo(18, -130); ctx.lineTo(-18, -130); ctx.fill();
  ctx.fillStyle = '#e0b08a';
  ctx.beginPath(); ctx.arc(0, -146, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c33a'; // rain hat
  ctx.beginPath(); ctx.ellipse(0, -156, 28, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -158, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#d9822b';
  ctx.fillRect(10, -122, 40, 11);
  ctx.restore();
}

// Rod from the angler's hands to a tip that bends with the tension; returns the tip point.
export function drawRod(ctx, castPhase, power, tension) {
  const hand = { x: 222, y: 340 };
  const back = castPhase === 'charging' ? power : 0;
  const bend = castPhase === 'reeling' ? tension : 0;
  const tip = { x: 300 - back * 150 + bend * 10, y: 220 + back * 40 + bend * 80 };
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(hand.x - 30, hand.y + 30);
  ctx.quadraticCurveTo(hand.x + 30 + bend * 40, hand.y - 70 + bend * 40, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#9aa0a8'; ctx.beginPath(); ctx.arc(hand.x - 14, hand.y + 16, 7, 0, Math.PI * 2); ctx.fill();
  return tip;
}

export function drawScene(ctx, { hour, t, spot, castPhase, power, tension, seed }) {
  const sky = skyAt(hour);
  drawSky(ctx, sky, hour, t);
  drawSkyline(ctx, sky, seed + spot.id.length * 31);
  drawLandmark(ctx, spot, sky, hour);
  drawWater(ctx, sky, t);
  drawReflections(ctx, sky, t);
  drawRooftop(ctx, sky, castPhase, power, tension);
  return sky;
}
