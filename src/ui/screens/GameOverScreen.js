import { getBestScore, getCoins } from '../../services/storage.js';

export class GameOverScreen {
  show({ score, coinsEarned, isRecord, onReplay, onMenu, onRoulette }) {
    const best  = getBestScore();
    const total = getCoins();

    document.querySelector('.menuCard').innerHTML = `
      <h1 class="gameTitle">💀 FIN DEL JUEGO</h1>
      <br>
      ${isRecord ? '<p class="newRecord">🏆 ¡NUEVO RÉCORD!</p>' : ''}
      <p class="best">Puntaje: ${score}</p>
      <p class="best">Mejor: ${best}</p>
      <p style="font-size:16px;color:#8a6400;margin:6px 0">
        🪙 Monedas esta partida: <strong>+${coinsEarned}</strong><br>
        💰 Total: <strong>${total}</strong>
      </p>
      ${total >= 16
        ? `<p style="font-size:14px;color:#27ae60;font-weight:bold">¡Tienes tickets para la ruleta! 🎰</p>`
        : `<p style="font-size:13px;color:#999">Necesitas 16 monedas para la ruleta (te faltan ${16-total})</p>`
      }
      <br>
      <button id="btnReplay">¡VOLVER A JUGAR!</button>
      <br><br>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <button id="btnRoulette" class="menuBtn">🎰 Ruleta</button>
        <button id="btnMenu"     class="menuBtn">← Menú</button>
      </div>
    `;

    document.getElementById('overlay').style.display = 'flex';
    document.getElementById('btnReplay')  .addEventListener('click', onReplay);
    document.getElementById('btnMenu')    .addEventListener('click', onMenu);
    document.getElementById('btnRoulette').addEventListener('click', onRoulette);
  }

  hide() { document.getElementById('overlay').style.display = 'none'; }
}