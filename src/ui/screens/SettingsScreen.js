export class SettingsScreen {
  show({ onBack }) {
    this._onBack = onBack;
    this._render();
  }

  _render() {
    document.querySelector('.menuCard').innerHTML = `
      <h1 class="gameTitle">⚙️ Ajustes</h1>

      <div class="settingsList">

        <label>🎵 Música
          <input type="range" id="sMusicVol" min="0" max="1" step="0.05"
            value="${this._getMusicVol()}">
        </label>

        <label>🔊 Efectos
          <input type="range" id="sSfxVol" min="0" max="1" step="0.05"
            value="${this._getSfxVol()}">
        </label>

        <label>🌍 Idioma
          <select id="sLang">
            <option value="es" ${this._getLang()==='es'?'selected':''}>Español</option>
            <option value="en" ${this._getLang()==='en'?'selected':''}>English</option>
          </select>
        </label>

        <label>📳 Vibración
          <input type="checkbox" id="sVibration"
            ${this._getVibration() ? 'checked' : ''}>
        </label>

        <label>🎮 Tamaño dpad
          <select id="sDpadSize">
            <option value="small"  ${this._getDpadSize()==='small' ?'selected':''}>Pequeño</option>
            <option value="normal" ${this._getDpadSize()==='normal'?'selected':''}>Normal</option>
            <option value="large"  ${this._getDpadSize()==='large' ?'selected':''}>Grande</option>
          </select>
        </label>

        <label>🔄 Restaurar ajustes
          <button id="sBtnReset" class="menuBtn">Predeterminado</button>
        </label>

      </div>

      <br>

      <!-- Cómo jugar -->
      <div style="background:#fff7cc;border-radius:12px;padding:14px;border:2px dashed #e0b400;margin-bottom:12px;text-align:left">
        <p style="font-weight:bold;color:#8a6400;margin-bottom:8px">❓ Cómo jugar</p>
        <p style="font-size:14px;color:#555;line-height:1.7">
          🚗 Evita los coches<br>
          🚂 Cuidado con el tren<br>
          🌊 No caigas al río<br>
          🪙 Recoge monedas en el camino<br>
          📱 Desliza con el dedo o usa los botones
        </p>
      </div>

      <!-- Créditos y versión -->
      <div style="background:#fff7cc;border-radius:12px;padding:14px;border:2px dashed #e0b400;margin-bottom:16px;text-align:center">
        <p style="font-weight:bold;color:#8a6400;margin-bottom:6px">ℹ️ Información</p>
        <p style="font-size:14px;color:#555">🎮 Pollito en Fuga</p>
        <p style="font-size:13px;color:#888">Versión 1.0.0</p>
        <p style="font-size:13px;color:#888;margin-top:6px">By <strong>KodyDev</strong> 🐥</p>
      </div>

      <button id="btnBackFromSettings" class="menuBtn">← Menú</button>
    `;

    document.getElementById('overlay').style.display = 'flex';

    document.getElementById('sMusicVol') .addEventListener('input',  e => this._setMusicVol(+e.target.value));
    document.getElementById('sSfxVol')   .addEventListener('input',  e => this._setSfxVol(+e.target.value));
    document.getElementById('sLang')     .addEventListener('change', e => this._setLang(e.target.value));
    document.getElementById('sVibration').addEventListener('change', e => this._setVibration(e.target.checked));
    document.getElementById('sDpadSize') .addEventListener('change', e => this._setDpadSize(e.target.value));

    document.getElementById('sBtnReset').addEventListener('click', () => {
      this._setMusicVol(0.7);
      this._setSfxVol(1.0);
      this._setLang('es');
      this._setVibration(true);
      this._setDpadSize('normal');
      this._render();
    });

    document.getElementById('btnBackFromSettings').addEventListener('click', () => {
      document.getElementById('overlay').style.display = 'none';
      this._onBack();
    });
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
    const sizes = { small: '44px', normal: '60px', large: '80px' };
    const fontSize = { small: '18px', normal: '26px', large: '36px' };
    document.querySelectorAll('.dpad').forEach(btn => {
      btn.style.width    = sizes[val];
      btn.style.height   = sizes[val];
      btn.style.fontSize = fontSize[val];
    });
  }
}