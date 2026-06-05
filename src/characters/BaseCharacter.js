export class BaseCharacter {
  constructor({ id, name, emoji, color, unlocked = false }) {
    this.id       = id;
    this.name     = name;
    this.emoji    = emoji;
    this.color    = color;
    this.unlocked = unlocked;
  }
}