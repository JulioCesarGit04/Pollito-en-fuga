import { CELL, COLS, ROWS_VIS, createLane, ensureLanes, updateEntities, updateCoins, resetCoinSpacing } from './lanes.js';
import { checkCollisions } from './collisions.js';
import { ALL_WORLDS } from '../worlds/index.js';

function randOf(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

export function getWorldData(worldId = 'granja') {
  return ALL_WORLDS.find(w => w.id === worldId) || ALL_WORLDS[0];
}

export function initGame(worldId = 'granja') {
  resetCoinSpacing();
  const world = getWorldData(worldId);

  const lanes = [];
  lanes.push(createLane('grass', 0));
  for(let i=1;i<60;i++)
    lanes.push(createLane(randOf(['road','road','road','river','river','grass','rail']), -i));

  return {
    lanes,
    world,                // ← mundo activo
    player: {
      x: Math.floor(COLS/2),
      worldY: 0,
      dead: false,
      deathTimer: 0,
      onLog: null,
      facing: 1,
      lastFacing: 1,
      hop: 0
    },
    cameraY: 0,
    score: 0,
    maxY: 0,
    running: true,
    tick: 0,
    coinsThisRun: 0
  };
}

export function playerHop(g, dx, dy, onJump) {
  if(!g||!g.running||g.player.dead||g.player.hop>0) return;
  const nx=g.player.x+dx, ny=g.player.worldY+dy;
  if(nx<0||nx>=COLS||!g.lanes.find(l=>l.y===ny)) return;
  g.player.x=nx; g.player.worldY=ny; g.player.hop=10;
  onJump();
  if(dx>0)g.player.facing=0; if(dx<0)g.player.facing=3;
  if(dy<0)g.player.facing=1; if(dy>0)g.player.facing=2;
  if(ny<g.maxY){ g.maxY=ny; g.score=-ny; }
}

export function updateGame(g, onDeath, onCoinCollected) {
  g.tick++;
  if(g.player.hop>0) g.player.hop--;
  const targetCam=g.player.worldY-Math.floor(ROWS_VIS*0.6);
  g.cameraY+=(targetCam-g.cameraY)*0.12;
  ensureLanes(g);
  // ── Aplicar velocidad del mundo ────────────────────────────────────────
  for(const lane of g.lanes) updateEntities(lane, g.world.speedMultiplier);
  updateCoins(g);
  if(g.player.onLog) g.player.x+=g.player.onLog.dir*g.player.onLog.speed/CELL;
  if(!g.player.dead) {
    checkCollisions(g,
      () => { if(!g.player.dead){ g.player.dead=true; g.player.deathTimer=0; onDeath(); } },
      () => { g.coinsThisRun++; onCoinCollected(); }
    );
  }
  if(g.player.dead){ g.player.deathTimer++; if(g.player.deathTimer>80) g.running=false; }
}