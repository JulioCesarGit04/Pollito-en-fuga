import { CELL, COLS } from './lanes.js';

export function checkCollisions(g, killPlayer, onCoinCollected) {
  const p    = g.player;
  const lane = g.lanes.find(l => l.y === p.worldY);
  if (!lane) return;

  const px = p.x * CELL + CELL / 2;
  const pw = CELL * 0.55;
  p.onLog  = null;

  // ── Obstáculos ──────────────────────────────────────────────────────────
  for (const e of lane.entities) {
    const hit = px + pw / 2 > e.x && px - pw / 2 < e.x + e.w;
    if (hit) {
      if (e.type === 'car' || (e.type === 'train' && !e.waiting)) killPlayer();
      if (e.type === 'log') p.onLog = e;
    }
  }
  if (lane.type === 'river' && !p.onLog) killPlayer();
  if (p.x < 0 || p.x >= COLS) killPlayer();

  // ── Monedas ──────────────────────────────────────────────────────────────
  // p.x puede ser decimal cuando el pollito está sobre un tronco en movimiento,
  // por eso redondeamos antes de comparar con coin.col (que siempre es entero).
  const playerCol = Math.round(p.x);

  for (const coin of lane.coins) {
    if (!coin.collected && coin.col === playerCol) {
      coin.collected = true;
      if (onCoinCollected) onCoinCollected();
    }
  }
}