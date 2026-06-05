import { ALL_WORLDS } from '../../worlds/index.js';
import { getCoins, spendCoins } from '../../services/storage.js';

export class WorldScreen {
  show({ onBack, onPlay }) {
    this._onBack = onBack;
    this._onPlay = onPlay;
    this._render();
  }

  _render() {
    const coins  = getCoins();
    const worlds = this._getWorldsWithUnlocked();
    const active = this._getActiveWorld();

    document.querySelector('.menuCard').innerHTML = `
      <h1 class="gameTitle">🌍 Mundos</h1>
      <p style="color:#8a6400;font-size:13px;margin-bottom:6px">
        Selecciona un mundo para jugar
      </p>
      <p style="font-size:13px;color:#8a6400;margin-bottom:10px">
        💰 Monedas: <strong>${coins}</strong>
      </p>

      <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px">
        ${worlds.map(w => `
          <div class="worldCard" data-id="${w.id}" style="
            border-radius:12px; padding:10px;
            cursor:${w.unlocked ? 'pointer' : 'default'};
            background:${w.id === active ? '#ffcc00' : w.unlocked ? '#fff7cc' : '#e8e8e8'};
            border:3px solid ${w.id === active ? '#caa000' : w.unlocked ? '#e0b400' : '#ccc'};
            display:flex; align-items:center; gap:8px;
            opacity:${w.unlocked ? '1' : '0.8'};">
            <span style="font-size:24px;flex-shrink:0">${w.emoji}</span>
            <div style="flex:1;text-align:left;min-width:0">
              <div style="font-size:13px;font-weight:bold;color:${w.unlocked ? '#8a6400' : '#999'}">
                ${w.name}
                ${w.id === active ? '<span style="font-size:10px;color:#caa000"> ✓ Activo</span>' : ''}
              </div>
              <div style="font-size:10px;color:${w.unlocked ? '#555' : '#aaa'};line-height:1.2">
                ${w.description}
              </div>
              <div style="font-size:10px;margin-top:2px">
                ${'⭐'.repeat(w.difficulty)}${'☆'.repeat(5-w.difficulty)}
              </div>
            </div>
            <div style="flex-shrink:0">
              ${w.unlocked
                ? `<span style="font-size:10px;color:#27ae60;font-weight:bold">✅</span>`
                : `<button class="btnUnlock" data-id="${w.id}" data-cost="${w.cost}" style="
                    background:${coins >= w.cost ? '#ffcc00' : '#ddd'};
                    border:none; border-radius:10px; padding:5px 7px;
                    font-size:10px; font-weight:bold;
                    color:${coins >= w.cost ? '#8a6400' : '#999'};
                    cursor:${coins >= w.cost ? 'pointer' : 'default'};
                    white-space:nowrap">
                    🔒 ${w.cost}🪙
                  </button>`
              }
            </div>
          </div>`).join('')}
      </div>

      <button id="btnPlayWorld" style="
        background:#ffcc00;border:none;padding:12px 28px;
        font-size:16px;font-weight:bold;border-radius:30px;
        cursor:pointer;box-shadow:0 5px 0 #caa000;margin:4px">
        ▶ JUGAR en ${worlds.find(w => w.id === active)?.emoji} ${worlds.find(w => w.id === active)?.name}
      </button>
      <br><br>
      <button id="btnBackFromWorlds" class="menuBtn" style="margin-bottom:10px">← Menú</button>
    `;

    document.getElementById('overlay').style.display = 'flex';

    document.querySelectorAll('.worldCard').forEach(card => {
      card.addEventListener('click', () => {
        const w = worlds.find(w => w.id === card.dataset.id);
        if (!w?.unlocked) return;
        this._setActiveWorld(w.id);
        this._render();
      });
    });

    document.querySelectorAll('.btnUnlock').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const id   = btn.dataset.id;
        const cost = parseInt(btn.dataset.cost);
        if (getCoins() < cost) return;
        spendCoins(cost);
        this._unlockWorld(id);
        this._render();
      });
    });

    document.getElementById('btnPlayWorld').addEventListener('click', () => {
      document.getElementById('overlay').style.display = 'none';
      this._onPlay(this._getActiveWorld());
    });

    document.getElementById('btnBackFromWorlds').addEventListener('click', () => {
      document.getElementById('overlay').style.display = 'none';
      this._onBack();
    });
  }

  _getWorldsWithUnlocked() {
    const raw = localStorage.getItem('pollito_worlds');
    const ids = raw ? JSON.parse(raw) : ['granja'];
    return ALL_WORLDS.map(w => ({ ...w, unlocked: ids.includes(w.id) || w.cost === 0 }));
  }

  _unlockWorld(id) {
    const raw = localStorage.getItem('pollito_worlds');
    const ids = raw ? JSON.parse(raw) : ['granja'];
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem('pollito_worlds', JSON.stringify(ids));
    }
  }

  _getActiveWorld() {
    return localStorage.getItem('pollito_activeWorld') ?? 'granja';
  }

  _setActiveWorld(id) {
    localStorage.setItem('pollito_activeWorld', id);
  }

  hide() { document.getElementById('overlay').style.display = 'none'; }
}