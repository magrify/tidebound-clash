// Heads up display: health bars, names, round pips, timer and announcements.

export function drawHealthBar(ctx, fighter, x, y, w, flip) {
  ctx.fillStyle = '#10131f'; ctx.fillRect(x - 3, y - 3, w + 6, 26);
  ctx.fillStyle = '#5c1620'; ctx.fillRect(x, y, w, 20);
  const pct = Math.max(0, fighter.health) / 100;
  ctx.fillStyle = pct > 0.3 ? '#57d95e' : '#e83a3a';
  if (flip) ctx.fillRect(x + w * (1 - pct), y, w * pct, 20);
  else ctx.fillRect(x, y, w * pct, 20);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillText(fighter.def.name + '  ' + fighter.health, flip ? x + w : x, y - 8);
  ctx.fillStyle = '#ffd23f';
  for (let i = 0; i < fighter.roundsWon; i++) {
    ctx.beginPath(); ctx.arc(flip ? x + w - 12 - i * 22 : x + 12 + i * 22, y + 36, 7, 0, Math.PI * 2); ctx.fill();
  }
  if (fighter.specialCooldown > 0) {
    ctx.fillStyle = '#9aa5c4'; ctx.font = '11px Verdana, sans-serif';
    ctx.fillText('special charging', flip ? x + w : x, y + 52);
  } else {
    ctx.fillStyle = '#7df0e6'; ctx.font = '11px Verdana, sans-serif';
    ctx.fillText('SPECIAL READY', flip ? x + w : x, y + 52);
  }
}

export function drawHud(ctx, fighters, secondsLeft, roundNumber, aiOn) {
  drawHealthBar(ctx, fighters[0], 28, 34, 380, false);
  drawHealthBar(ctx, fighters[1], 552, 34, 380, true);
  ctx.fillStyle = '#10131f'; ctx.fillRect(442, 18, 76, 52);
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; ctx.strokeRect(442, 18, 76, 52);
  ctx.fillStyle = secondsLeft <= 10 ? '#ff5a5a' : '#ffffff';
  ctx.font = 'bold 30px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, secondsLeft)), 480, 56);
  ctx.font = '12px Verdana, sans-serif'; ctx.fillStyle = '#cdd6ee';
  ctx.fillText('ROUND ' + roundNumber + (aiOn ? '   AI: P2' : ''), 480, 88);
}

export function drawCenterText(ctx, big, small) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,12,24,0.55)'; ctx.fillRect(0, 190, 960, 130);
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 62px Verdana, sans-serif';
  ctx.fillText(big, 480, 258);
  if (small) { ctx.fillStyle = '#ffffff'; ctx.font = '19px Verdana, sans-serif'; ctx.fillText(small, 480, 292); }
}
