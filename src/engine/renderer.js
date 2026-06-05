import { CELL, COLS, ROWS_VIS } from './lanes.js';
import { getActiveCharacterData } from '../services/storage.js';

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x+r,y); c.lineTo(x+w-r,y); c.arcTo(x+w,y,x+w,y+r,r);
  c.lineTo(x+w,y+h-r); c.arcTo(x+w,y+h,x+w-r,y+h,r);
  c.lineTo(x+r,y+h); c.arcTo(x,y+h,x,y+h-r,r);
  c.lineTo(x,y+r); c.arcTo(x,y,x+r,y,r);
  c.closePath();
}

function drawLane(ctx, g, lane, sy) {
  const t = lane.type;
  const W = COLS * CELL;
  const colors = g.world?.colors || {
    grass: '#4a7c39', grassDark: '#3d6830',
    road: '#555',     roadLine: '#ff0',
    river: '#1a6eb5', rail: '#4a3728',
  };

  if (t==='grass') {
    for(let c=0;c<COLS;c++) {
      ctx.fillStyle=((c+lane.y)%2===0) ? colors.grass : colors.grassDark;
      ctx.fillRect(c*CELL,sy,CELL,CELL);
    }
    for(let c=0;c<COLS;c++) {
      if(Math.sin(lane.y*5.1+c*2.7)>0.65){
        ctx.fillStyle = colors.grassDark;
        ctx.fillRect(c*CELL+8,sy+10,4,12);
        ctx.fillRect(c*CELL+14,sy+7,4,16);
        ctx.fillRect(c*CELL+20,sy+12,3,10);
      }
    }
  }
  if (t==='road') {
    ctx.fillStyle=colors.road; ctx.fillRect(0,sy,W,CELL);
    ctx.fillStyle='#444'; ctx.fillRect(0,sy,W,4); ctx.fillRect(0,sy+CELL-4,W,4);
    ctx.fillStyle=colors.roadLine;
    for(let x=0;x<W;x+=48){
      const off=(g.tick*(lane.entities[0]?.dir||1)*1.5)%48;
      ctx.fillRect(x+off-24,sy+CELL/2-2,24,4);
    }
  }
  if (t==='river') {
    ctx.fillStyle=colors.river; ctx.fillRect(0,sy,W,CELL);
    ctx.strokeStyle='rgba(255,255,255,0.08)'; ctx.lineWidth=2;
    for(let i=0;i<3;i++){
      const wx=((g.tick*0.7+lane.y*31+i*77)%W);
      ctx.beginPath(); ctx.moveTo(wx,sy+8+i*10);
      ctx.quadraticCurveTo(wx+20,sy+4+i*10,wx+40,sy+8+i*10);
      ctx.stroke();
    }
  }
  if (t==='rail') {
    ctx.fillStyle=colors.rail || '#4a3728'; ctx.fillRect(0,sy,W,CELL);
    ctx.fillStyle='#5a4535';
    for(let x=0;x<W;x+=28) ctx.fillRect(x,sy+4,20,CELL-8);
    ctx.fillStyle='#999';
    ctx.fillRect(0,sy+CELL*0.3,W,5);
    ctx.fillRect(0,sy+CELL*0.65,W,5);
    if(lane.warning&&(g.tick%20)<10){
      ctx.fillStyle='rgba(255,50,0,0.25)';
      ctx.fillRect(0,sy,W,CELL);
    }
  }
}

function drawCoins(ctx, g, lane, sy) {
  for (const coin of lane.coins) {
    if (coin.collected) {
      if (coin.animTimer < 20) {
        const progress = coin.animTimer / 20;
        const cx = coin.col * CELL + CELL / 2;
        const cy = sy + CELL / 2 - progress * 24;
        ctx.save();
        ctx.globalAlpha = 1 - progress;
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+1', cx, cy);
        ctx.restore();
      }
      continue;
    }
    const floatY = Math.sin(g.tick * 0.08 + coin.floatOffset) * 3;
    const cx = coin.col * CELL + CELL / 2;
    const cy = sy + CELL / 2 + floatY;
    const r  = 9;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(cx, sy+CELL*0.78, r*0.7, 3, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#F5A800';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#FFD700';
    ctx.beginPath(); ctx.arc(cx, cy, r*0.72, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#B8860B';
    ctx.font = `bold ${r}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('$', cx, cy+1);
    ctx.restore();
  }
}

function drawEntities(ctx, lane, sy) {
  for (const e of lane.entities) {
    if (e.type==='car') {
      const {x,w,h}=e, y=sy+CELL*0.17;
      ctx.save(); ctx.shadowColor='rgba(0,0,0,0.4)'; ctx.shadowBlur=6; ctx.shadowOffsetY=4;
      ctx.fillStyle=e.color; roundRect(ctx,x,y,w,h,8); ctx.fill(); ctx.restore();
      ctx.fillStyle='rgba(255,255,255,0.85)';
      if(e.dir>0){ roundRect(ctx,x+w-14,y+4,10,8,3);ctx.fill(); roundRect(ctx,x+w-14,y+h-12,10,8,3);ctx.fill(); }
      else       { roundRect(ctx,x+4,y+4,10,8,3);ctx.fill(); roundRect(ctx,x+4,y+h-12,10,8,3);ctx.fill(); }
      ctx.fillStyle='rgba(255,220,100,0.9)';
      if(e.dir>0){ roundRect(ctx,x,y+4,8,8,2);ctx.fill(); roundRect(ctx,x,y+h-12,8,8,2);ctx.fill(); }
      else       { roundRect(ctx,x+w-8,y+4,8,8,2);ctx.fill(); roundRect(ctx,x+w-8,y+h-12,8,8,2);ctx.fill(); }
      ctx.fillStyle='rgba(0,0,0,0.15)'; roundRect(ctx,x+(w-w*0.45)/2,y+(h-h*0.45)/2,w*0.45,h*0.45,4); ctx.fill();
    }
    if (e.type==='log') {
      const {x,w,h}=e, y=sy+CELL*0.22;
      ctx.save(); ctx.shadowColor='rgba(0,0,0,0.3)'; ctx.shadowBlur=4; ctx.shadowOffsetY=3;
      ctx.fillStyle='#8B6914'; roundRect(ctx,x,y,w,h,h/2); ctx.fill(); ctx.restore();
      ctx.fillStyle='#7a5c0f'; roundRect(ctx,x+4,y+4,w-8,4,2);ctx.fill(); roundRect(ctx,x+4,y+h-8,w-8,4,2);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.15)'; roundRect(ctx,x+6,y+2,w-12,6,3); ctx.fill();
    }
    if (e.type==='train'&&(!e.waiting||e.warnTimer>0)) {
      const {x,w,h}=e, y=sy+CELL*0.1;
      ctx.save(); ctx.shadowColor='rgba(0,0,0,0.5)'; ctx.shadowBlur=8; ctx.shadowOffsetY=5;
      ctx.fillStyle='#888'; ctx.fillRect(x,y,w,h); ctx.restore();
      ctx.fillStyle='#666'; for(let i=0;i<4;i++) ctx.fillRect(x+i*(w/4)+4,y+4,w/4-8,h*0.35);
      ctx.fillStyle='rgba(255,200,0,0.9)'; const lx=e.dir>0?x+w-12:x; ctx.fillRect(lx,y+6,12,h-12);
    }
  }
}

const characterImages = {};

function loadCharacterImage(charId, direction) {
  const dirSpanish = { 0:'derecha', 1:'arriba', 2:'abajo', 3:'izquierda' };
  const dirName = dirSpanish[direction] || 'abajo';
  const key = `${charId}-${dirName}`;

  if (!characterImages[key]) {
    const img = new Image();
    img.src = `assets/characters/${charId}-${dirName}.png`;
    img.onerror = () => {
      if (dirName !== 'abajo') {
        const fallbackKey = `${charId}-abajo`;
        if (!characterImages[fallbackKey]) {
          const fallbackImg = new Image();
          fallbackImg.src = `assets/characters/${charId}-abajo.png`;
          characterImages[fallbackKey] = fallbackImg;
        }
        characterImages[key] = characterImages[fallbackKey];
      }
    };
    characterImages[key] = img;
  }

  return characterImages[key];
}

function drawPlayer(ctx, g) {
  if(g.player.dead && g.player.deathTimer > 30) return;

  const charData = getActiveCharacterData();
  const p = g.player;
  const direction = p.facing;
  const sy = (p.worldY - g.cameraY) * CELL;
  const hopOff = p.hop > 0 ? -Math.sin(p.hop/10*Math.PI)*16 : 0;
  const px = p.x * CELL + CELL/2;
  const py = sy + CELL/2 + hopOff;
  const scale = p.dead ? (1 + p.deathTimer * 0.04) : 1;
  const alpha = p.dead ? Math.max(0, 1 - p.deathTimer * 0.03) : 1;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px, py);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, CELL * 0.3, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const img = loadCharacterImage(charData.id, direction);

  if (img && img.complete && img.naturalHeight > 0) {
    ctx.drawImage(img, -24, -24 + (p.dead ? 8 : 0), 48, 48);
    if (p.dead) {
      ctx.fillStyle = 'rgba(255,0,0,0.5)';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💀', 0, -10);
    }
  } else {
    ctx.fillStyle = p.dead ? '#e74c3c' : charData.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 22, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000';
    ctx.fillText(charData.emoji, 0, p.dead ? 8 : 0);
    if (p.dead) {
      ctx.fillStyle = 'rgba(255,0,0,0.5)';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('💀', 0, -10);
    }
  }

  ctx.restore();
}

export function drawFrame(ctx, g) {
  ctx.clearRect(0, 0, CELL*COLS, CELL*ROWS_VIS);
  const camY = Math.floor(g.cameraY), visLanes = [];
  for(let row=camY+ROWS_VIS; row>=camY-2; row--){
    const lane = g.lanes.find(l=>l.y===row);
    if(lane) visLanes.push({lane, sy:(row-g.cameraY)*CELL});
  }
  for(const {lane,sy} of visLanes) drawLane(ctx,g,lane,sy);
  for(const {lane,sy} of visLanes) drawCoins(ctx,g,lane,sy);
  for(const {lane,sy} of visLanes) drawEntities(ctx,lane,sy);
  drawPlayer(ctx,g);
}