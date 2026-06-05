export class WorldBase {
  constructor({ id, name, emoji, description, cost, difficulty, speedMultiplier, colors, unlocked = false }) {
    this.id             = id;
    this.name           = name;
    this.emoji          = emoji;
    this.description    = description;
    this.cost           = cost;
    this.difficulty     = difficulty;
    this.speedMultiplier = speedMultiplier;
    this.colors         = colors;
    this.unlocked       = unlocked;
  }
}