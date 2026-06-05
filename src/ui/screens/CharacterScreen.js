import { getUnlockedCharacters, getActiveCharacter, setActiveCharacter } from '../../services/storage.js';

export class CharacterScreen {
  show({ onBack, onOpenRoulette }) {
    this._onBack = onBack;
    this._onOpenRoulette = onOpenRoulette;
    this._render();
  }

  _render() {
    const chars  = getUnlockedCharacters();
    const active = getActiveCharacter();

    document.querySelector('.menuCard').innerHTML = `
      <h1 class="gameTitle">🎭 Personajes</h1>
      <p style="color:#8a6400;font-size:13px;margin-bottom:12px">
        Toca uno para seleccionarlo. Gana más en la ruleta 🎰
      </p>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px">
        ${chars.map(c => `
          <div class="charCard ${c.unlocked ? '' : 'charLocked'} ${c.id === active ? 'charActive' : ''}"
               data-id="${c.id}"
               style="
                border-radius:12px;
                padding:10px 4px;
                cursor:${c.unlocked ? 'pointer' : 'default'};
                background:${c.id === active ? '#ffcc00' : c.unlocked ? '#fff7cc' : '#e8e8e8'};
                border:3px solid ${c.id === active ? '#caa000' : c.unlocked ? '#e0b400' : '#ccc'};
                text-align:center;">
            <div style="font-size:32px">${c.emoji}</div>
            <div style="font-size:11px;font-weight:bold;color:${c.unlocked ? '#8a6400' : '#999'};margin-top:3px;line-height:1.2">${c.name}</div>
            ${!c.unlocked ? `<div style="font-size:10px;color:#aaa;margin-top:2px">🔒</div>` : ''}
            ${c.id === active ? `<div style="font-size:10px;color:#caa000;margin-top:2px">✓ Activo</div>` : ''}
          </div>`).join('')}
      </div>

      <button id="btnGoRoulette" style="
        background:#ffcc00;border:none;padding:12px 28px;
        font-size:16px;font-weight:bold;border-radius:24px;
        cursor:pointer;box-shadow:0 4px 0 #caa000;margin:4px">
        🎰 Abrir ruleta
      </button>
      <br><br>
      <button id="btnBackFromChars" class="menuBtn">← Menú</button>
    `;

    document.getElementById('overlay').style.display = 'flex';

    document.querySelectorAll('.charCard').forEach(card => {
      const id = card.dataset.id;
      card.addEventListener('click', () => {
        const charData = getUnlockedCharacters().find(c => c.id === id);
        if (!charData?.unlocked) return;
        setActiveCharacter(id);
        this._render();
      });
    });

    document.getElementById('btnGoRoulette').addEventListener('click', () => {
      this._onOpenRoulette();
    });

    document.getElementById('btnBackFromChars').addEventListener('click', () => {
      document.getElementById('overlay').style.display = 'none';
      this._onBack();
    });
  }

  hide() { document.getElementById('overlay').style.display = 'none'; }
}