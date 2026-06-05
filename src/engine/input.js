export function initInput(canvas, onMove, onPause) {
  document.addEventListener('keydown', e => {
    if(e.key==='Escape'||e.key==='p'){ onPause(); return; }
    if(e.key==='ArrowUp'   ||e.key==='w'){e.preventDefault();onMove(0,-1);}
    if(e.key==='ArrowDown' ||e.key==='s'){e.preventDefault();onMove(0,1);}
    if(e.key==='ArrowLeft' ||e.key==='a'){e.preventDefault();onMove(-1,0);}
    if(e.key==='ArrowRight'||e.key==='d'){e.preventDefault();onMove(1,0);}
  });
  document.getElementById('btn-up')   .addEventListener('click',()=>onMove(0,-1));
  document.getElementById('btn-down') .addEventListener('click',()=>onMove(0,1));
  document.getElementById('btn-left') .addEventListener('click',()=>onMove(-1,0));
  document.getElementById('btn-right').addEventListener('click',()=>onMove(1,0));

  let touchStartX=0, touchStartY=0;
  canvas.addEventListener('touchstart',e=>{touchStartX=e.touches[0].clientX;touchStartY=e.touches[0].clientY;e.preventDefault();},{passive:false});
  canvas.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-touchStartX, dy=e.changedTouches[0].clientY-touchStartY;
    if(Math.abs(dx)>Math.abs(dy)){dx>20?onMove(1,0):onMove(-1,0);}
    else{dy>20?onMove(0,1):onMove(0,-1);}
    e.preventDefault();
  },{passive:false});
}