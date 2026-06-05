export const CELL = 48, COLS = 11, ROWS_VIS = 13;

export const COLORES = {
  grass:'#4a7c39', grassDark:'#3d6830',
  road:'#555',     roadLine:'#ff0',
  river:'#1a6eb5',
  rail:'#4a3728',  railTie:'#3a2a1d',
  log:'#8B6914',   logDark:'#7a5c0f',
  train:'#888',    trainDark:'#666',
};

function randInt(a,b){ return Math.floor(Math.random()*(b-a))+a; }
function randOf(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

let lastCoinY = 0;          // worldY del último carril con moneda
const MIN_COIN_GAP = 6;     // mínimo de carriles de separación entre monedas

export function resetCoinSpacing() {
  lastCoinY = 0;
}

export function createLane(type, worldY) {
  const lane = { type, y:worldY, entities:[], coins:[] };

  if(type==='road') {
    const dir = Math.random()<0.5 ? 1 : -1;
    const spd = (Math.random()*1.5+0.8)*(Math.abs(worldY)*0.02+1);
    const cols = ['#e74c3c','#3498db','#f39c12','#9b59b6','#e67e22'];
    for(let i=0;i<randInt(2,4);i++)
      lane.entities.push({ type:'car', x:randInt(0,COLS*CELL), dir, speed:spd*(0.8+Math.random()*0.5), color:randOf(cols), w:CELL*1.4, h:CELL*0.65 });
  }

  if(type==='river') {
    const dir = Math.random()<0.5 ? 1 : -1;
    for(let i=0;i<randInt(2,4);i++)
      lane.entities.push({ type:'log', x:randInt(0,COLS*CELL), dir, speed:(Math.random()*0.7+0.4), w:CELL*randInt(2,4), h:CELL*0.55 });
  }

  if(type==='rail') {
    const dir = Math.random()<0.5 ? 1 : -1;
    const trainW = CELL*6;
    lane.entities.push({ type:'train', x:dir===1?-trainW-CELL*2:COLS*CELL+CELL*2, dir, speed:0, w:trainW, h:CELL*0.7, waiting:true, waitTimer:randInt(120,400), warnTimer:0 });
    lane.warning = false;
  }

  // ── Moneda: una sola, con separación mínima garantizada ──────────────────
  // Condiciones para que aparezca una moneda:
  //   1. El tipo de carril es grass o road
  //   2. Han pasado al menos MIN_COIN_GAP carriles desde la última moneda
  //   3. Supera un umbral de azar (20%) → hace que sean escasas
  const distFromLast = lastCoinY - worldY;  // positivo porque worldY es negativo
  const enoughGap    = distFromLast >= MIN_COIN_GAP;

  if ((type === 'grass' || type === 'road') && enoughGap && Math.random() < 0.20) {
    // Columna entre 1 y COLS-2 para evitar bordes
    const col = randInt(1, COLS - 1);
    lane.coins.push({
      col,
      collected:   false,
      animTimer:   0,
      floatOffset: Math.random() * Math.PI * 2
    });
    lastCoinY = worldY;   // actualiza el registro
  }

  return lane;
}

export function ensureLanes(g) {
  const minY = Math.floor(g.cameraY) - 2;
  const top  = g.lanes.reduce((m,l) => Math.min(m,l.y), 0);
  if (top > minY - 5)
    for (let y = top-1; y >= minY-8; y--)
      g.lanes.push(createLane(randOf(['road','road','road','river','grass','rail']), y));
}

export function updateEntities(lane, speedMultiplier = 1.0) {
  const W = COLS * CELL;
  for (const e of lane.entities) {
    if (e.type==='train') {
      if (e.waiting) {
        e.waitTimer--;
        if (e.waitTimer<=60){ lane.warning=true; e.warnTimer++; }
        if (e.waitTimer<=0) { e.waiting=false; lane.warning=false; e.speed=6 * speedMultiplier; }
      } else {
        e.x += e.dir * e.speed;
        if (e.x > W+CELL*3 || e.x < -e.w-CELL*3) {
          e.x = e.dir===1 ? -e.w-CELL*2 : W+CELL*2;
          e.waiting=true; e.speed=0; e.waitTimer=randInt(180,500); e.warnTimer=0; lane.warning=false;
        }
      }
    } else {
      e.x += e.dir * e.speed * speedMultiplier;
      if (e.x >  W+e.w+CELL) e.x = -e.w-CELL;
      if (e.x < -e.w-CELL)   e.x =  W+CELL;
    }
  }
}

export function updateCoins(g) {
  for (const lane of g.lanes)
    for (const coin of lane.coins)
      if (coin.collected && coin.animTimer < 20) coin.animTimer++;
}