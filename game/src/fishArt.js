// Paints a fish of any species from its look: body outline, belly, fins, tail, pattern, eye.
// (x, y) is the body centre, len the nose-to-tail length in pixels, dir 1 faces right.
export function drawFish(ctx, species, x, y, len, dir = 1, wiggle = 0) {
  const L = species.look;
  const h = len * L.tall;
  const half = len / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.sin(wiggle) * 0.04);

  if (L.eel) return drawEel(ctx, L, len, h, wiggle);

  // tail
  const tw = Math.sin(wiggle * 2) * h * 0.15;
  ctx.fillStyle = L.fin;
  ctx.beginPath();
  ctx.moveTo(-half * 0.82, 0);
  ctx.lineTo(-half * 1.12, -h * 0.55 + tw);
  ctx.quadraticCurveTo(-half * 1.0, tw, -half * 1.12, h * 0.55 + tw);
  ctx.closePath();
  ctx.fill();
  // dorsal and belly fins
  ctx.beginPath();
  ctx.moveTo(-half * 0.3, -h * 0.42);
  ctx.quadraticCurveTo(-half * 0.05, -h * 0.95, half * 0.25, -h * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-half * 0.2, h * 0.4);
  ctx.quadraticCurveTo(-half * 0.05, h * 0.75, half * 0.12, h * 0.42);
  ctx.closePath();
  ctx.fill();

  // body
  const snout = L.snout ? 1.12 : 1;
  const body = new Path2D();
  body.moveTo(half * snout, h * 0.04);
  body.bezierCurveTo(half * 0.7, -h * 0.62, -half * 0.5, -h * 0.58, -half * 0.86, 0);
  body.bezierCurveTo(-half * 0.5, h * 0.58, half * 0.7, h * 0.6, half * snout, h * 0.04);
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, L.body);
  grad.addColorStop(0.55, L.body);
  grad.addColorStop(1, L.belly);
  ctx.fillStyle = grad;
  ctx.fill(body);
  ctx.save();
  ctx.clip(body);
  drawPattern(ctx, L, len, h);
  ctx.restore();
  ctx.strokeStyle = 'rgba(10,15,20,0.45)';
  ctx.lineWidth = Math.max(1, len / 90);
  ctx.stroke(body);

  // gill line, pectoral fin, eye
  ctx.strokeStyle = 'rgba(20,20,20,0.35)';
  ctx.beginPath();
  ctx.arc(half * 0.48, 0, h * 0.38, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = L.fin;
  ctx.beginPath();
  ctx.ellipse(half * 0.3, h * 0.12, half * 0.14, h * 0.08, 0.5, 0, Math.PI * 2);
  ctx.fill();
  drawEye(ctx, half * 0.66, -h * 0.1, Math.max(2, h * 0.11));
  if (L.whiskers) drawWhiskers(ctx, half * snout, h);
  if (L.chain) drawChain(ctx, half * 0.42, h);
  ctx.restore();
}

function drawPattern(ctx, L, len, h) {
  const half = len / 2;
  ctx.fillStyle = L.patternColor;
  ctx.strokeStyle = L.patternColor;
  if (L.pattern === 'bars') {
    for (let i = 0; i < 6; i++) ctx.fillRect(-half * 0.6 + i * len * 0.16, -h, len * 0.06, h * 1.2);
  } else if (L.pattern === 'scales') {
    ctx.lineWidth = Math.max(0.8, len / 160);
    const r = len * 0.05;
    for (let row = -2; row <= 2; row++) for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.arc(-half * 0.7 + i * r * 1.4 + (row % 2) * r * 0.7, row * r * 1.1, r, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
    }
  } else if (L.pattern === 'spots') {
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.ellipse(-half * 0.7 + ((i * 37) % 100) / 100 * len * 0.95, -h * 0.3 + ((i * 53) % 60) / 100 * h, len * 0.025, h * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (L.pattern === 'spine') {
    ctx.lineWidth = Math.max(1, len / 60);
    ctx.beginPath(); ctx.moveTo(-half * 0.8, 0); ctx.lineTo(half * 0.7, 0); ctx.stroke();
    ctx.lineWidth = Math.max(0.6, len / 160);
    for (let i = 0; i < 10; i++) { const x = -half * 0.7 + i * len * 0.13; ctx.beginPath(); ctx.moveTo(x, -h * 0.3); ctx.lineTo(x + len * 0.03, 0); ctx.lineTo(x, h * 0.3); ctx.stroke(); }
  } else if (L.pattern === 'mottle') {
    for (let i = 0; i < 14; i++) {
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(-half * 0.7 + ((i * 41) % 100) / 100 * len * 0.9, -h * 0.35 + ((i * 29) % 50) / 100 * h, len * 0.06, h * 0.12, i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (L.pattern === 'scutes') {
    for (let i = 0; i < 9; i++) {
      const x = -half * 0.7 + i * len * 0.15;
      ctx.beginPath(); ctx.moveTo(x, -h * 0.42); ctx.lineTo(x + len * 0.04, -h * 0.55); ctx.lineTo(x + len * 0.08, -h * 0.4); ctx.fill();
      ctx.beginPath(); ctx.arc(x + len * 0.04, h * 0.05, len * 0.018, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawEel(ctx, L, len, h, wiggle) {
  const half = len / 2;
  ctx.lineCap = 'round';
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const k = i / 24;
    pts.push([half - k * len, Math.sin(wiggle * 2 - k * 7) * h * 0.9 * k]);
  }
  for (const [w, c] of [[h * 1.25, L.fin], [h, L.body]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.stroke();
  }
  ctx.fillStyle = L.patternColor;
  ctx.shadowColor = L.patternColor;
  ctx.shadowBlur = h * 1.2;
  for (let i = 3; i < 24; i += 4) { ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], h * 0.22, 0, Math.PI * 2); ctx.fill(); }
  ctx.shadowBlur = 0;
  drawEye(ctx, half * 0.9, -h * 0.12, Math.max(2, h * 0.22));
  ctx.restore();
}

function drawEye(ctx, x, y, r) {
  ctx.fillStyle = '#f4f1e4';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(x + r * 0.2, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + r * 0.35, y - r * 0.3, r * 0.2, 0, Math.PI * 2); ctx.fill();
}

function drawWhiskers(ctx, x, h) {
  ctx.strokeStyle = 'rgba(30,25,20,0.8)';
  ctx.lineWidth = Math.max(1, h / 30);
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x * 0.96, h * 0.1); ctx.quadraticCurveTo(x * 1.06, h * 0.12 + s * h * 0.1, x * 1.0, h * 0.32 + s * h * 0.06); ctx.stroke();
  }
}

function drawChain(ctx, x, h) {
  ctx.strokeStyle = '#e8c84a';
  ctx.lineWidth = Math.max(1.5, h / 14);
  ctx.beginPath(); ctx.arc(x, -h * 0.1, h * 0.42, 0.9, 2.3); ctx.stroke();
  ctx.fillStyle = '#ffd95a';
  ctx.beginPath(); ctx.arc(x - h * 0.05, h * 0.32, h * 0.1, 0, Math.PI * 2); ctx.fill();
}
