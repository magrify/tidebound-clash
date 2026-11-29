// The harbour stage at dusk: parallax sky, cranes, water and dock, all drawn in canvas.

export function drawStage(ctx, w, h, floorY, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#2b2a55'); sky.addColorStop(0.6, '#8a4a6b'); sky.addColorStop(1, '#e08a4c');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, floorY);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(770, 108, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 22; i++) {
    const sx = (i * 173) % w, sy = 24 + ((i * 57) % 110);
    ctx.fillRect(sx, sy, 2, 2);
  }
  drawSkyline(ctx, w, floorY, 0.12, '#3a3566', 150, time);
  drawSkyline(ctx, w, floorY, 0.3, '#272448', 105, time);
  ctx.strokeStyle = '#191736'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(90, floorY); ctx.lineTo(90, 170); ctx.lineTo(330, 170); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(300, 170); ctx.lineTo(300, 218); ctx.stroke();
  ctx.fillStyle = '#191736'; ctx.fillRect(282, 218, 36, 16);
  ctx.fillStyle = '#123043'; ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = 'rgba(140,220,255,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = floorY + 16 + i * 13;
    const off = Math.sin(time / 40 + i) * 8;
    ctx.beginPath(); ctx.moveTo(40 + i * 30 + off, y); ctx.lineTo(150 + i * 30 + off, y); ctx.stroke();
  }
  ctx.fillStyle = '#5a4030'; ctx.fillRect(0, floorY - 14, w, 16);
  ctx.fillStyle = '#77563c';
  for (let x = 8; x < w; x += 64) ctx.fillRect(x, floorY - 14, 3, 16);
}

function drawSkyline(ctx, w, floorY, par, color, baseH, time) {
  ctx.fillStyle = color;
  const shift = Math.sin(time / 900) * par * 10;
  for (let i = 0; i < 9; i++) {
    const bw = 78 + ((i * 37) % 50);
    const bh = baseH + ((i * 53) % 70);
    const x = i * 112 - 20 + shift;
    ctx.fillRect(x, floorY - bh, bw, bh);
  }
}
