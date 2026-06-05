const bgMusic    = document.getElementById('bgMusic');
const deathSound = document.getElementById('deathSound');
const jumpSound  = document.getElementById('jumpSound');
const deathMusic = document.getElementById('deathMusic');
const carSound   = document.getElementById('carSound');
const trainSound = document.getElementById('trainSound');

export function playJump() {
  jumpSound.currentTime = 0;
  jumpSound.play();
}

export function playDeath() {
  deathSound.currentTime = 0;
  deathSound.volume = 1;
  deathSound.play();
  bgMusic.pause();
  carSound.pause();
  trainSound.pause();
  deathMusic.currentTime = 0;
  deathMusic.play();
}

export function startBgMusic() {
  deathMusic.pause();
  deathMusic.currentTime = 0;
  bgMusic.currentTime = 0;
  bgMusic.play();
}

export function toggleMusic() {
  if (bgMusic.paused) {
    bgMusic.play();
    return true;
  } else {
    bgMusic.pause();
    return false;
  }
}

export function updateAmbientSounds(game) {
  const lane = game.lanes.find(l => l.y === game.player.worldY);
  const laneAbove = game.lanes.find(l => l.y === game.player.worldY - 1);
  const laneBelow = game.lanes.find(l => l.y === game.player.worldY + 1);

  const nearCar   = [lane, laneAbove, laneBelow].some(l => l?.type === 'road');
  const nearTrain = [lane, laneAbove, laneBelow].some(l => l?.type === 'rail');

  if (nearCar && carSound.paused) {
    carSound.volume = 0.4;
    carSound.play().catch(() => {});
  } else if (!nearCar && !carSound.paused) {
    carSound.pause();
  }

  if (nearTrain && trainSound.paused) {
    trainSound.volume = 0.4;
    trainSound.play().catch(() => {});
  } else if (!nearTrain && !trainSound.paused) {
    trainSound.pause();
  }
}