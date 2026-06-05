import { WorldBase } from './WorldBase.js';
export default new WorldBase({
  id: 'desierto', name: 'Desierto', emoji: '🏜️',
  description: 'Calor extremo, todo va más rápido',
  cost: 500, difficulty: 2, speedMultiplier: 1.4,
  colors: {
    grass: '#c2a155', grassDark: '#a8873a',
    road: '#8B7355',  roadLine: '#ff6600',
    river: '#8B6914', rail: '#6b4c2a',
    sky: '#F4A460'
  }
});