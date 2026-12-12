// Pre-projected Blender geometry. Coordinates are in the 1920 x 1080 artwork space.
const points = new Float32Array(11);
const dark = ['#393238', '#793322', '#100e15', '#45211a'];
const lit = ['#453432', '#9f3013', '#120f12', '#ff550e'];
let lens;

function faces(ctx, glint) {
  const p = points;
  const palette = glint ? lit : dark;
  for (let i = 0; i < 4; i++) {
    const j = ((i + 1) % 4) * 2;
    ctx.fillStyle = palette[i];
    ctx.beginPath();
    ctx.moveTo(p[2 * i], p[2 * i + 1]);
    ctx.lineTo(p[j], p[j + 1]);
    ctx.lineTo(p[8], p[9]);
    ctx.closePath();
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(p[6], p[7]);
  ctx.lineTo(p[0], p[1]);
  ctx.strokeStyle = glint ? '#ffab55' : '#d15b28';
  ctx.lineWidth = 1.15;
  ctx.stroke();
}

export function drawShards(ctx, data, seconds) {
  if (seconds <= 0) return;
  const tick = Math.min(data.duration, seconds) * data.fps;
  const index = Math.floor(tick);
  const u = tick - index;
  ctx.save();
  const alpha = ctx.globalAlpha;
  for (const { blur, glint, frames } of data.shards) {
    const a = frames[index];
    const b = frames[index + 1] || a;
    if (!a[10] && !b[10]) continue;
    for (let k = 0; k < 11; k++) points[k] = a[k] + (b[k] - a[k]) * u;
    ctx.globalAlpha = alpha * points[10];
    if (blur > 1 && 'filter' in ctx) {
      // Rasterize locally to blur just the foreground sliver, once per flake.
      if (!lens) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 280;
        lens = canvas.getContext('2d');
      }
      const x = (points[0] + points[4]) / 2 - 140;
      const y = (points[1] + points[5]) / 2 - 140;
      lens.clearRect(0, 0, 280, 280);
      lens.save();
      lens.translate(-x, -y);
      faces(lens, glint);
      lens.restore();
      ctx.save();
      ctx.filter = 'blur(' + blur * Math.hypot(ctx.getTransform().a, ctx.getTransform().b) + 'px)';
      ctx.drawImage(lens.canvas, x, y);
      ctx.restore();
    } else {
      faces(ctx, glint);
    }
  }
  ctx.restore();
}
