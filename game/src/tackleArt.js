// What hangs off the rod: the line (slack curve or taut), the bobber with its dips and splash
// rings, and the hooked fish fighting under the surface.
import { WATER_Y } from './fishing.js';
import { drawFish } from './fishArt.js';

// Where the hooked fish is on screen for a given fight state.
export function fishPoint(cast) {
  const f = cast.fish;
  const x = 330 + (cast.bobberX - 330) * Math.max(0, f.dist);
  const y = WATER_Y + 40 + f.depth * 150 * Math.max(0.2, f.dist);
  return { x, y };
}

export function drawLine(ctx, tip, cast, t) {
  let end;
  let sag;
  if (cast.phase === 'reeling') {
    end = fishPoint(cast);
    sag = (1 - Math.min(1, cast.fish.tension)) * 70;
  } else {
    end = { x: cast.bobberX, y: cast.bobberY + (cast.dip || 0) };
    sag = cast.phase === 'flying' ? 10 : 55;
  }
  const hot = cast.phase === 'reeling' && cast.fish.tension > 0.8;
  ctx.strokeStyle = hot ? '#ff6a5a' : 'rgba(240,240,230,0.9)';
  ctx.lineWidth = hot ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const shake = hot ? Math.sin(t * 60) * 3 : 0;
  ctx.quadraticCurveTo((tip.x + end.x) / 2 + shake, Math.max(tip.y, end.y) + sag - 40, end.x, end.y);
  ctx.stroke();
  return end;
}

export function drawBobber(ctx, cast, t) {
  if (!['flying', 'waiting'].includes(cast.phase)) return;
  const x = cast.bobberX;
  const bob = cast.phase === 'waiting' ? Math.sin(t * 2.4) * 2 : 0;
  const y = cast.bobberY + (cast.dip || 0) + bob;
  // the fish's shadow rising under the float: faint on a nibble, close on the take
  if (cast.phase === 'waiting' && cast.bite) {
    const take = cast.bite === 'take';
    ctx.save();
    ctx.fillStyle = take ? 'rgba(4,8,14,0.55)' : 'rgba(4,8,14,0.3)';
    ctx.beginPath();
    ctx.ellipse(x + 18, WATER_Y + (take ? 34 : 60), take ? 46 : 36, take ? 12 : 9, 0.15, 0, Math.PI * 2);
    ctx.moveTo(x + 64, WATER_Y + (take ? 36 : 62));
    ctx.lineTo(x + 84, WATER_Y + (take ? 24 : 52)); ctx.lineTo(x + 84, WATER_Y + (take ? 48 : 72));
    ctx.fill();
    ctx.restore();
  }
  // rings when the fish touches the bait
  if (cast.phase === 'waiting') {
    const n = cast.bite === 'take' ? 3 : cast.bite === 'nibble' ? 1 : 1;
    for (let i = 0; i < n; i++) {
      const r = ((t * (cast.bite ? 60 : 14) + i * 20) % 60) + 8;
      ctx.strokeStyle = `rgba(255,255,255,${(1 - r / 68) * (cast.bite === 'take' ? 0.9 : 0.4)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, WATER_Y + 4, r * 1.6, r * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 1280, WATER_Y + 4); ctx.clip();
  ctx.fillStyle = '#f2f0e8';
  ctx.beginPath(); ctx.ellipse(x, y + 4, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e0362a';
  ctx.beginPath(); ctx.ellipse(x, y - 4, 9, 9, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 1.5, y - 20, 3, 12);
  ctx.restore();
  if (cast.bite === 'take') drawSplash(ctx, x, WATER_Y, t);
}

function drawSplash(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(230,245,255,0.9)';
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    const r = 20 + ((t * 80 + i * 7) % 18);
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r, 3, 0, Math.PI * 2); ctx.fill();
  }
}

// The hooked fish, thrashing harder while it runs; spray where the line cuts the surface.
export function drawHookedFish(ctx, cast, t) {
  const f = cast.fish;
  const p = fishPoint(cast);
  const len = Math.min(270, 80 + Math.sqrt(cast.kg) * 70);
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12;
  drawFish(ctx, cast.species, p.x + len * 0.35, p.y, len, -1, f.sway);
  ctx.restore();
  if (f.burst > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = ((t * 70 + i * 15) % 45) + 6;
      ctx.beginPath(); ctx.ellipse(p.x + 10, WATER_Y + 3, r * 1.8, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}
