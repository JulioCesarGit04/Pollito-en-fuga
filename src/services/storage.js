import { ALL_CHARACTERS } from '../characters/index.js';

export { ALL_CHARACTERS }; 

const KEY_BEST    = 'pollo_best';
const KEY_HISTORY = 'pollo_history';
const KEY_COINS   = 'pollo_coins';
const KEY_CHARS   = 'pollo_characters';
const KEY_ACTIVE  = 'pollo_active_char';
localStorage.setItem(KEY_COINS, '10000');


// ── Puntuaciones ──────────────────────────────────────────────────────────

export function getBestScore() {
  return parseInt(localStorage.getItem(KEY_BEST) || '0');
}

export function getHistory() {
  const raw = localStorage.getItem(KEY_HISTORY);
  return raw ? JSON.parse(raw) : [];
}

export function saveScore(score) {
  const history = getHistory();
  history.unshift(score);
  localStorage.setItem(KEY_HISTORY, JSON.stringify(history.slice(0, 10)));
  const best = getBestScore();
  if (score > best) {
    localStorage.setItem(KEY_BEST, String(score));
    return true;
  }
  return false;
}

// ── Monedas ───────────────────────────────────────────────────────────────

export function getCoins() {
  return parseInt(localStorage.getItem(KEY_COINS) || '0');
}

export function addCoins(amount) {
  const total = getCoins() + amount;
  localStorage.setItem(KEY_COINS, String(total));
  return total;
}

export function spendCoins(amount) {
  const current = getCoins();
  if (current < amount) return false;
  localStorage.setItem(KEY_COINS, String(current - amount));
  return true;
}

// ── Personajes ────────────────────────────────────────────────────────────
// Para añadir más: agrega una entrada aquí con un id único, emoji y nombre.
// El personaje con unlocked:true es el que viene desbloqueado de inicio.
// Los demás se ganan en la ruleta.


export function getUnlockedCharacters() {
  const raw = localStorage.getItem(KEY_CHARS);
  const ids  = raw ? JSON.parse(raw) : ['pollo'];
  return ALL_CHARACTERS.map(c => ({ ...c, unlocked: ids.includes(c.id) }));
}

export function unlockCharacter(id) {
  const raw = localStorage.getItem(KEY_CHARS);
  const ids  = raw ? JSON.parse(raw) : ['pollo'];
  if (!ids.includes(id)) {
    ids.push(id);
    localStorage.setItem(KEY_CHARS, JSON.stringify(ids));
  }
}

export function getActiveCharacter() {
  return localStorage.getItem(KEY_ACTIVE) || 'pollo';
}

export function setActiveCharacter(id) {
  localStorage.setItem(KEY_ACTIVE, id);
}

// Devuelve el objeto completo del personaje activo
export function getActiveCharacterData() {
  const id = getActiveCharacter();
  return ALL_CHARACTERS.find(c => c.id === id) || ALL_CHARACTERS[0];
}