import { getCoins, spendCoins, addCoins, unlockCharacter, getUnlockedCharacters, ALL_CHARACTERS } from '../../services/storage.js';

const ROULETTE_COST = 100;

const CHARACTER_PRIZES = ALL_CHARACTERS
  .filter(c => !c.unlocked)
  .map(c => ({ type: 'character', id: c.id, label: `${c.emoji} ${c.name}`, weight: 1 })); // ← personajes siguen en 1

const PRIZE_POOL = [
  ...CHARACTER_PRIZES,
  { type: 'coins',    id: 'coins_50',  label: '🪙 +50 monedas',  amount: 50,  weight: 4 },
  { type: 'coins',    id: 'coins_100', label: '💰 +100 monedas', amount: 100, weight: 2 },
  { type: 'coins',    id: 'coins_200', label: '🤑 +200 monedas', amount: 200, weight: 1 },
  { type: 'freespin', id: 'freespin',  label: '⭐ Giro gratis',  weight: 2 },
  { type: 'nothing',  id: 'nothing',   label: '😅 Próxima vez',  weight: 10 }, // ← subí de 5 a 10
];

function weightedRandom(pool) {
  const unlocked = getUnlockedCharacters().filter(c => c.unlocked).map(c => c.id);
  const available = pool.filter(p => p.type !== 'character' || !unlocked.includes(p.id));
  if (available.filter(p => p.type === 'character').length === 0)
    return pool.find(p => p.type === 'nothing');
  const total = available.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  for (const p of available) { r -= p.weight; if (r <= 0) return p; }
  return available[available.length - 1];
}

export class RouletteScreen {
  constructor() {
    this._freeSpins = 0;
  }

  show({ onClose }) {
    this._onClose = onClose;
    this._render();
  }

  _render() {
    const coins    = getCoins();
    const canSpin  = coins >= ROULETTE_COST || this._freeSpins > 0;
    const unlocked = getUnlockedCharacters().filter(c => c.unlocked).map(c => c.id);
    const pending  = PRIZE_POOL.filter(p => p.type === 'character' && !unlocked.includes(p.id));

    document.querySelector('.menuCard').innerHTML = `
      <h1 class="gameTitle">🎰 Ruleta</h1>
      <p style="color:#8a6400;font-size:14px;margin-bottom:8px">
        Cuesta <strong>${ROULETTE_COST} monedas</strong> por giro
      </p>

      ${this._freeSpins > 0 ? `
        <p style="background:#4dff88;border-radius:10px;padding:6px 12px;font-size:14px;font-weight:bold;color:#1a7a3a;margin-bottom:8px">
          ⭐ Tienes ${this._freeSpins} giro${this._freeSpins > 1 ? 's' : ''} gratis!
        </p>` : ''}

      <div id="rouletteWheel" style="
        display:flex; flex-wrap:wrap; justify-content:center;
        gap:6px; margin:10px 0; padding:10px;
        background:#fff7cc; border-radius:14px; border:2px dashed #e0b400;">
        ${PRIZE_POOL.map(p => {
          const alreadyOwned = p.type === 'character' && unlocked.includes(p.id);
          const bgColor = p.type === 'coins' ? '#fff0aa' :
                          p.type === 'freespin' ? '#e8f5ff' :
                          p.type === 'nothing' ? '#f5f5f5' :
                          alreadyOwned ? '#ddd' : '#ffeaa0';
          const borderColor = p.type === 'coins' ? '#f0c800' :
                              p.type === 'freespin' ? '#4da6ff' :
                              p.type === 'nothing' ? '#ccc' :
                              alreadyOwned ? '#bbb' : '#e0b400';
          return `
          <div class="rouletteSlot" data-id="${p.id}" style="
            width:64px; height:64px; border-radius:12px;
            background:${bgColor};
            border:2px solid ${borderColor};
            display:flex; flex-direction:column;
            align-items:center; justify-content:center;
            font-size:22px; transition:all 0.15s;
            opacity:${alreadyOwned ? '0.45' : '1'};">
            <span>${p.label.split(' ')[0]}</span>
            <span style="font-size:9px;color:#8a6400;margin-top:2px;text-align:center;line-height:1.2;padding:0 2px">
              ${p.label.split(' ').slice(1).join(' ')}
            </span>
          </div>`;
        }).join('')}
      </div>

      <div id="rouletteResult" style="min-height:36px;margin:8px 0;font-size:16px;font-weight:bold;color:#8a6400"></div>

      <p style="font-size:14px;margin:4px 0">
        💰 <strong id="coinDisplay">${coins}</strong> monedas
        &nbsp;|&nbsp; Faltan: <strong>${pending.length}</strong> personajes
      </p>

      ${canSpin
        ? `<button id="btnSpin" style="
            background:${this._freeSpins > 0 ? '#4dff88' : '#ffcc00'};
            border:none;padding:14px 36px;font-size:20px;font-weight:bold;
            border-radius:30px;cursor:pointer;
            box-shadow:0 5px 0 ${this._freeSpins > 0 ? '#27ae60' : '#caa000'};
            margin:8px 0;font-family:inherit">
            ${this._freeSpins > 0 ? '⭐ Giro gratis!' : '¡Girar!'}
          </button>`
        : `<p style="color:#c0392b;font-weight:bold;margin:8px 0">
            Necesitas ${ROULETTE_COST} monedas 🪙
           </p>`
      }
      <br>
      <button id="btnCloseRoulette" class="menuBtn">← Volver</button>
    `;

    document.getElementById('overlay').style.display = 'flex';

    document.getElementById('btnCloseRoulette').addEventListener('click', () => {
      document.getElementById('overlay').style.display = 'none';
      this._onClose();
    });

    if (canSpin) {
      document.getElementById('btnSpin').addEventListener('click', () => this._spin());
    }
  }

  _spin() {
    const isFree = this._freeSpins > 0;
    if (!isFree && !spendCoins(ROULETTE_COST)) return;
    if (isFree) this._freeSpins--;

    const slots    = document.querySelectorAll('.rouletteSlot');
    const result   = document.getElementById('rouletteResult');
    const btnSpin  = document.getElementById('btnSpin');
    const coinDisp = document.getElementById('coinDisplay');

    btnSpin.disabled = true;
    result.textContent = '';
    coinDisp.textContent = getCoins();

    let i = 0, frame = 0;
    const totalFrames = 30 + Math.floor(Math.random() * 20);

    const interval = setInterval(() => {
      slots.forEach(s => { s.style.background = '#ffeaa0'; s.style.transform = 'scale(1)'; });
      const idx = i % slots.length;
      slots[idx].style.background = '#ffcc00';
      slots[idx].style.transform  = 'scale(1.12)';
      setTimeout(() => { if (slots[idx]) slots[idx].style.transform = 'scale(1)'; }, 100);
      i++; frame++;
      if (frame >= totalFrames) { clearInterval(interval); this._showResult(weightedRandom(PRIZE_POOL)); }
    }, 80 + Math.floor(frame * 1.5));
  }

  _showResult(prize) {
    const result   = document.getElementById('rouletteResult');
    const btnSpin  = document.getElementById('btnSpin');
    const slots    = document.querySelectorAll('.rouletteSlot');
    const coinDisp = document.getElementById('coinDisplay');

    slots.forEach(s => { s.style.background = '#ffeaa0'; s.style.transform = 'scale(1)'; });
    const winner = document.querySelector(`.rouletteSlot[data-id="${prize.id}"]`);
    if (winner) {
      winner.style.background = '#4dff88';
      winner.style.border = '3px solid #27ae60';
      winner.style.transform = 'scale(1.15)';
    }

    if (prize.type === 'character') {
      unlockCharacter(prize.id);
      result.innerHTML = `🎉 ¡Ganaste a <strong>${prize.label}</strong>!`;
    } else if (prize.type === 'coins') {
      addCoins(prize.amount);
      result.innerHTML = `💰 ¡Ganaste <strong>${prize.amount} monedas</strong>!`;
    } else if (prize.type === 'freespin') {
      this._freeSpins++;
      result.innerHTML = `⭐ ¡Ganaste un <strong>giro gratis</strong>!`;
    } else {
      result.textContent = '😅 ¡Para la próxima!';
    }

    setTimeout(() => {
      const coins = getCoins();
      coinDisp.textContent = coins;
      const canSpin = coins >= ROULETTE_COST || this._freeSpins > 0;
      if (canSpin && btnSpin) {
        btnSpin.disabled = false;
        btnSpin.style.background = this._freeSpins > 0 ? '#4dff88' : '#ffcc00';
        btnSpin.style.boxShadow = `0 5px 0 ${this._freeSpins > 0 ? '#27ae60' : '#caa000'}`;
        btnSpin.textContent = this._freeSpins > 0 ? '⭐ Giro gratis!' : '¡Girar!';
      } else if (btnSpin) {
        btnSpin.textContent = 'Sin monedas 😢';
      }
    }, 800);
  }

  hide() { document.getElementById('overlay').style.display = 'none'; }
}