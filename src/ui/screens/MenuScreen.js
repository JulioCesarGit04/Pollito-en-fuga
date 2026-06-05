import { getBestScore, getCoins } from '../../services/storage.js';

export class MenuScreen {
  show({ onPlay, onCharacters, onRoulette, onRanking, onSettings, onWorlds }) {
    const best  = getBestScore();
    const coins = getCoins();

    document.querySelector('.menuCard').innerHTML = `
      <img src="assets/images/pollito_bailando.gif" class="menuGif">
      <h1 class="gameTitle">POLLITO EN FUGA</h1>

      <div class="instructions">
        <p>🚗 Evita los coches &nbsp; 🚂 Cuidado con el tren</p>
        <p>🌊 No caigas al río &nbsp; 🪙 Recoge monedas</p>
        <hr>
        <p>📱 Desliza con el dedo o usa los botones</p>
      </div>

      <p class="best">${best > 0 ? '🏆 Mejor: ' + best : ''}</p>
      <p style="font-size:15px;color:#8a6400;margin:4px 0">💰 Monedas: <strong>${coins}</strong></p>
      <br>
      <button id="startBtn">▶ JUGAR</button>
      <br><br>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:320px;margin:0 auto">
        <button id="btnWorlds"     class="menuBtn">🌍 Mundos</button>
        <button id="btnCharacters" class="menuBtn">🎭 Personajes</button>
        <button id="btnRoulette"   class="menuBtn">🎰 Ruleta</button>
        <button id="btnRanking"    class="menuBtn">🏆 Ranking</button>
        <button id="btnSettings"   class="menuBtn" style="grid-column:span 2">⚙️ Ajustes</button>
      </div>
      <br>
      <hr>
      <h6 class="empresa">By KodyDev</h6>
    `;

    document.getElementById('overlay').style.display = 'flex';
    document.getElementById('startBtn')     .addEventListener('click', onPlay);
    document.getElementById('btnWorlds')    .addEventListener('click', () => { this.hide(); onWorlds(); });
    document.getElementById('btnCharacters').addEventListener('click', () => { this.hide(); onCharacters(); });
    document.getElementById('btnRoulette')  .addEventListener('click', () => { this.hide(); onRoulette(); });
    document.getElementById('btnRanking')   .addEventListener('click', () => { this.hide(); onRanking(); });
    document.getElementById('btnSettings')  .addEventListener('click', () => { this.hide(); onSettings(); });
  }

  hide() { document.getElementById('overlay').style.display = 'none'; }
}