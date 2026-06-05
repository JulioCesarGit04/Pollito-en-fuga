import { initGame, playerHop, updateGame }              from './engine/game.js';
import { drawFrame }                                     from './engine/renderer.js';
import { initInput }                                     from './engine/input.js';
import { playJump, playDeath, startBgMusic,
         toggleMusic, updateAmbientSounds }              from './services/audio.js';
import { saveScore, getBestScore,
         addCoins, getCoins }                            from './services/storage.js';
import { MenuScreen }                                    from './ui/screens/MenuScreen.js';
import { GameOverScreen }                                from './ui/screens/GameOverScreen.js';
import { PauseScreen }                                   from './ui/screens/PauseScreen.js';
import { RouletteScreen }                                from './ui/screens/RouletteScreen.js';
import { CharacterScreen }                               from './ui/screens/CharacterScreen.js';
import { RankingScreen }                                 from './ui/screens/RankingScreen.js';
import { SettingsScreen }                                from './ui/screens/SettingsScreen.js';
import { CELL, COLS, ROWS_VIS }                          from './engine/lanes.js';
import { WorldScreen } from './ui/screens/WorldScreen.js';

const worldScreen = new WorldScreen();


// ── Canvas ─────────────────────────────────────────────────────────────────
const canvas  = document.getElementById('c');
const ctx     = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl  = document.getElementById('best');
const coinsEl = document.getElementById('coins');
canvas.width  = CELL * COLS;
canvas.height = CELL * ROWS_VIS;

// ── Pantallas ──────────────────────────────────────────────────────────────
const menuScreen      = new MenuScreen();
const gameOverScreen  = new GameOverScreen();
const pauseScreen     = new PauseScreen();
const rouletteScreen  = new RouletteScreen();
const characterScreen = new CharacterScreen();
const rankingScreen   = new RankingScreen();
const settingsScreen  = new SettingsScreen();

// ── Precarga de imágenes ───────────────────────────────────────────────────
function preloadImages() {
  const characters = [
    'pollo', 'cerdo', 'tortuga', 'rana', 'vaca',
    'perro', 'capibara', 'oso', 'mono', 'cocodrilo',
    'gato', 'leon', 'elefante'
  ];
  const directions = ['abajo', 'arriba', 'izquierda', 'derecha'];

  if (!window.characterImages) window.characterImages = {};

  characters.forEach(charId => {
    directions.forEach(dir => {
      const img = new Image();
      img.src = `assets/characters/${charId}-${dir}.png`;
      window.characterImages[`${charId}-${dir}`] = img;
    });
  });
}

preloadImages();


function openWorlds() {
  worldScreen.show({
    onBack: showMenu,
    onPlay: (worldId) => {
      worldScreen.hide();
      startGame(worldId);
    }
  });
}

// ── Vibración ──────────────────────────────────────────────────────────────
function vibrate(ms = 60) {
  const on = localStorage.getItem('pollito_vibration') !== 'false';
  if (!on) return;
  if (window.AndroidBridge) { AndroidBridge.vibrate(ms); return; }
  if (navigator.vibrate) navigator.vibrate(ms);
}

// ── Tamaño dpad ────────────────────────────────────────────────────────────
(function applyDpadSize() {
  const val = localStorage.getItem('pollito_dpadSize') ?? 'normal';
  const sizes    = { small: '44px', normal: '60px', large: '80px' };
  const fontSize = { small: '18px', normal: '26px', large: '36px' };
  document.querySelectorAll('.dpad').forEach(btn => {
    btn.style.width    = sizes[val];
    btn.style.height   = sizes[val];
    btn.style.fontSize = fontSize[val];
  });
})();

// ── Estado ─────────────────────────────────────────────────────────────────
let game   = null;
let animId = null;
let best   = getBestScore();

// ── Moneda recogida ────────────────────────────────────────────────────────
function onCoinCollected() {
  const total = addCoins(1);
  if (coinsEl) coinsEl.textContent = total;
  vibrate(30);
  const snd = document.getElementById('coinSound');
  if (snd) { snd.currentTime = 0; snd.play().catch(() => {}); }
}

// ── Input ──────────────────────────────────────────────────────────────────
initInput(
  canvas,
  (dx, dy) => playerHop(game, dx, dy, playJump),
  () => {
    if (game?.running && !game?.player.dead) {
      cancelAnimationFrame(animId);
      pauseScreen.show({
        onResume: () => { pauseScreen.hide(); loop(); },
        onMenu:   () => { pauseScreen.hide(); showMenu(); }
      });
    }
  }
);

// ── Botón música ───────────────────────────────────────────────────────────
document.getElementById('musicBtn').addEventListener('click', function () {
  const playing = toggleMusic();
  this.textContent = playing ? '🔊' : '🔇';
  this.classList.toggle('playing', playing);
});

// ── Botón pausa ────────────────────────────────────────────────────────────
document.getElementById('pauseBtn').addEventListener('click', () => {
  if (game?.running && !game?.player.dead) {
    cancelAnimationFrame(animId);
    pauseScreen.show({
      onResume: () => { pauseScreen.hide(); loop(); },
      onMenu:   () => { pauseScreen.hide(); showMenu(); }
    });
  }
});

// ── Loop principal ─────────────────────────────────────────────────────────
function loop() {
  if (!game || !game.running) { endGame(); return; }
  updateGame(game, playDeath, onCoinCollected);
  updateAmbientSounds(game);
  drawFrame(ctx, game);
  scoreEl.textContent = game.score;
  bestEl.textContent  = best;
  if (coinsEl) coinsEl.textContent = getCoins();
  animId = requestAnimationFrame(loop);
}

// ── Fin de partida ─────────────────────────────────────────────────────────
function endGame() {
  cancelAnimationFrame(animId);
  vibrate(200);
  const isRecord = saveScore(game.score);
  if (isRecord) best = getBestScore();
  const currentWorldId = game.world.id; // ← guarda el mundo actual
  gameOverScreen.show({
    score:       game.score,
    coinsEarned: game.coinsThisRun,
    isRecord,
    onReplay:    () => startGame(currentWorldId), // ← usa el mundo guardado
    onMenu:      showMenu,
    onRoulette:  () => { gameOverScreen.hide(); openRoulette(() => showMenu()); },
  });
}

// ── Navegación ─────────────────────────────────────────────────────────────
function startGame(worldId = 'granja') {
  gameOverScreen.hide();
  menuScreen.hide();
  if (animId) cancelAnimationFrame(animId);
  startBgMusic();
  document.getElementById('background').classList.add('playing');
  game = initGame(worldId);
  loop();
}

function openRoulette(onClose) {
  rouletteScreen.show({ onClose });
}

function openCharacters() {
  characterScreen.show({
    onBack:         showMenu,
    onOpenRoulette: () => { characterScreen.hide(); openRoulette(() => openCharacters()); },
  });
}

function openRanking() {
  rankingScreen.show({ onBack: showMenu });
}

function openSettings() {
  settingsScreen.show({ onBack: showMenu });
}

function showMenu() {
  game = null;
  if (animId) cancelAnimationFrame(animId);
  document.getElementById('background').classList.remove('playing');
  menuScreen.show({
    onPlay:       startGame,
    onCharacters: openCharacters,
    onRoulette:   () => openRoulette(showMenu),
    onRanking:    openRanking,
    onSettings:   openSettings,
    onWorlds:     openWorlds,  // ← agrega esto

  });
}

showMenu();