export class PauseScreen {
  show({ onResume, onMenu }) {
    document.querySelector('.menuCard').innerHTML = `
      <h1 class="gameTitle">⏸ PAUSA</h1>
      <br>
      <div class="settingsList">

        <label>🎵 Música
          <input type="range" id="pMusicVol" min="0" max="1" step="0.05"
            value="${this._getMusicVol()}">
        </label>

        <label>🔊 Efectos
          <input type="range" id="pSfxVol" min="0" max="1" step="0.05"
            value="${this._getSfxVol()}">
        </label>

        <label>🌍 Idioma
          <select id="pLang">
            <option value="es" ${this._getLang()==='es'?'selected':''}>Español</option>
            <option value="en" ${this._getLang()==='en'?'selected':''}>English</option>
          </select>
        </label>

        <label>📳 Vibración
          <input type="checkbox" id="pVibration"
            ${this._getVibration() ? 'checked' : ''}>
        </label>

        <label>🎮 Tamaño dpad
          <select id="pDpadSize">
            <option value="small"  ${this._getDpadSize()==='small' ?'selected':''}>Pequeño</option>
            <option value="normal" ${this._getDpadSize()==='normal'?'selected':''}>Normal</option>
            <option value="large"  ${this._getDpadSize()==='large' ?'selected':''}>Grande</option>
          </select>
        </label>

      </div>
      <br>
      <button id="btnResume">▶ CONTINUAR</button>
      <br><br>
      <button id="btnMenu" class="menuBtn">← Menú</button>
    `;

    document.getElementById('overlay').style.display = 'flex';
    document.getElementById('btnResume')  .addEventListener('click', onResume);
    document.getElementById('btnMenu')    .addEventListener('click', onMenu);
    document.getElementById('pMusicVol')  .addEventListener('input',  e => this._setMusicVol(+e.target.value));
    document.getElementById('pSfxVol')    .addEventListener('input',  e => this._setSfxVol(+e.target.value));
    document.getElementById('pLang')      .addEventListener('change', e => this._setLang(e.target.value));
    document.getElementById('pVibration') .addEventListener('change', e => this._setVibration(e.target.checked));
    document.getElementById('pDpadSize')  .addEventListener('change', e => this._setDpadSize(e.target.value));
  }

  hide() { document.getElementById('overlay').style.display = 'none'; }

  // ── Getters ───────────────────────────────────────────────────────────────
  _getMusicVol()  { return parseFloat(localStorage.getItem('pollito_musicVol') ?? '0.7'); }
  _getSfxVol()    { return parseFloat(localStorage.getItem('pollito_sfxVol')   ?? '1.0'); }
  _getLang()      { return localStorage.getItem('pollito_lang')      ?? 'es'; }
  _getVibration() { return localStorage.getItem('pollito_vibration') !== 'false'; }
  _getDpadSize()  { return localStorage.getItem('pollito_dpadSize')  ?? 'normal'; }

  // ── Setters ───────────────────────────────────────────────────────────────
  _setMusicVol(val) {
    localStorage.setItem('pollito_musicVol', String(val));
    document.getElementById('bgMusic').volume    = val;
    document.getElementById('deathMusic').volume = val;
  }

  _setSfxVol(val) {
    localStorage.setItem('pollito_sfxVol', String(val));
    document.getElementById('deathSound').volume = val;
    document.getElementById('jumpSound').volume  = val;
    document.getElementById('carSound').volume   = val;
    document.getElementById('trainSound').volume = val;
  }

  _setLang(val)      { localStorage.setItem('pollito_lang', val); }
  _setVibration(val) { localStorage.setItem('pollito_vibration', String(val)); }

  _setDpadSize(val) {
    localStorage.setItem('pollito_dpadSize', val);
    const sizes    = { small: '44px', normal: '60px', large: '80px' };
    const fontSize = { small: '18px', normal: '26px', large: '36px' };
    document.querySelectorAll('.dpad').forEach(btn => {
      btn.style.width    = sizes[val];
      btn.style.height   = sizes[val];
      btn.style.fontSize = fontSize[val];
    });
  }
}