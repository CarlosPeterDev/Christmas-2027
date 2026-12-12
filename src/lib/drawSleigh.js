// Horses pulling Santa's sleigh (shared by the sleigh game and the intro animation).
// Two horses pulling Santa's sleigh. (x, y) is the centre of the whole team.
export function drawTeam(ctx, x, y, u, t, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  const run = Math.sin(t * 14);
  const horse = (ox, oy, coat, mane) => {
    ctx.save(); ctx.translate(ox, oy);
    ctx.strokeStyle = coat; ctx.lineWidth = u * 0.34; ctx.lineCap = 'round';
    [[-1.0, 1], [-0.55, -1], [0.7, -1], [1.15, 1]].forEach(([lx, ph]) => { ctx.beginPath(); ctx.moveTo(lx * u, u * 0.5); ctx.lineTo(lx * u + run * ph * u * 0.5, u * 1.5); ctx.stroke(); });
    ctx.fillStyle = coat; ctx.beginPath(); ctx.ellipse(0, 0, u * 1.55, u * 0.78, 0, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.moveTo(u * 1.1, -u * 0.3); ctx.lineTo(u * 1.75, -u * 1.45); ctx.lineTo(u * 2.35, -u * 1.15); ctx.lineTo(u * 2.45, -u * 0.55); ctx.lineTo(u * 1.7, -u * 0.1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mane; ctx.beginPath(); ctx.moveTo(u * 1.05, -u * 0.5); ctx.quadraticCurveTo(u * 1.2, -u * 1.7, u * 1.8, -u * 1.55); ctx.lineTo(u * 1.7, -u * 1.15); ctx.quadraticCurveTo(u * 1.4, -u * 1.0, u * 1.2, -u * 0.2); ctx.fill();
    ctx.beginPath(); ctx.arc(-u * 1.55, -u * 0.1, u * 0.3, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(u * 2.05, -u * 0.85, u * 0.1, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#d7263d'; ctx.fillRect(u * 0.5, -u * 0.8, u * 0.45, u * 0.9); // harness
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(u * 0.72, -u * 0.35, u * 0.14, 0, 6.3); ctx.fill();
    ctx.restore();
  };
  horse(u * 3.6, -u * 0.35, '#b9743c', '#3b2412');
  horse(u * 2.3, u * 0.1, '#f3ebe0', '#c9b69a');
  // reins
  ctx.strokeStyle = '#8a6218'; ctx.lineWidth = Math.max(1.5, u * 0.1);
  ctx.beginPath(); ctx.moveTo(u * 0.4, u * 0.2); ctx.lineTo(u * 3.0, -u * 0.25); ctx.stroke();
  // sleigh
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = u * 0.28; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 3.3, u * 1.55); ctx.lineTo(u * 0.9, u * 1.55); ctx.quadraticCurveTo(u * 1.5, u * 1.55, u * 1.35, u * 1.0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-u * 2.4, u * 1.55); ctx.lineTo(-u * 2.4, u * 0.9); ctx.moveTo(u * 0.1, u * 1.55); ctx.lineTo(u * 0.1, u * 0.9); ctx.stroke();
  ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(-u * 3.3, -u * 0.5); ctx.quadraticCurveTo(-u * 3.5, u * 1.0, -u * 2.6, u * 1.0); ctx.lineTo(u * 0.9, u * 1.0); ctx.quadraticCurveTo(u * 1.5, u * 0.9, u * 1.3, -u * 0.4); ctx.lineTo(u * 0.4, -u * 0.1); ctx.lineTo(-u * 2.5, -u * 0.1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-u * 3.2, u * 0.45, u * 4.4, u * 0.2);
  // gift sack
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.ellipse(-u * 2.3, -u * 0.5, u * 0.9, u * 0.8, 0, 0, 6.3); ctx.fill();
  // Santa
  ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.arc(-u * 0.6, -u * 0.55, u * 0.85, Math.PI, 0); ctx.lineTo(-u * 0.6 + u * 0.85, 0); ctx.lineTo(-u * 0.6 - u * 0.85, 0); ctx.fill();
  ctx.fillStyle = '#ffd9b3'; ctx.beginPath(); ctx.arc(-u * 0.6, -u * 1.25, u * 0.5, 0, 6.3); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-u * 0.6, -u * 1.0, u * 0.5, u * 0.38, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(-u * 1.12, -u * 1.45); ctx.lineTo(-u * 0.6, -u * 2.45); ctx.lineTo(-u * 0.08, -u * 1.45); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-u * 1.15, -u * 1.55, u * 1.1, u * 0.2); ctx.beginPath(); ctx.arc(-u * 0.6, -u * 2.5, u * 0.18, 0, 6.3); ctx.fill();
  ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(-u * 0.45, -u * 1.3, u * 0.06, 0, 6.3); ctx.arc(-u * 0.78, -u * 1.3, u * 0.06, 0, 6.3); ctx.fill();
  ctx.restore();
}
