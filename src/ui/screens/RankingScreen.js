import { getHistory, getBestScore } from '../../services/storage.js';

export class RankingScreen {
  show({ onBack }) {
    this._onBack = onBack;
    this._render();
  }

  _render() {
    // Ordenar de mayor a menor
    const history = [...getHistory()].sort((a, b) => b - a);
    const best    = getBestScore();

    document.querySelector('.menuCard').innerHTML = `
      <h1 class="gameTitle">🏆 Ranking</h1>
      <p style="color:#8a6400;font-size:14px;margin-bottom:14px">
        Tus mejores 10 partidas
      </p>

      <div style="background:#fff7cc;border-radius:12px;padding:14px;border:2px dashed #e0b400;margin-bottom:16px">
        ${history.length === 0
          ? `<p style="color:#999;font-size:14px">Aún no has jugado ninguna partida</p>`
          : history.map((score, i) => `
              <div style="
                display:flex;justify-content:space-between;align-items:center;
                padding:8px 0;border-bottom:1px dashed #e0b400;
                color:${i === 0 ? '#caa000' : '#8a6400'};
                font-weight:${i === 0 ? 'bold' : 'normal'}">
                <span style="width:40px">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</span>
                <span>${score} pasos</span>
                <span style="width:60px;text-align:right">${score === best ? '🏆' : ''}</span>
              </div>`).join('')
        }
      </div>

      <p style="font-size:16px;color:#8a6400;margin-bottom:16px">
        🏆 Mejor puntaje: <strong>${best}</strong>
      </p>

      <button id="btnBackFromRanking" class="menuBtn">← Menú</button>
    `;

    document.getElementById('overlay').style.display = 'flex';
    document.getElementById('btnBackFromRanking').addEventListener('click', () => {
      document.getElementById('overlay').style.display = 'none';
      this._onBack();
    });
  }

  hide() { document.getElementById('overlay').style.display = 'none'; }
}