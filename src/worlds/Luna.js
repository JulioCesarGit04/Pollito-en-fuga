import { WorldBase } from './WorldBase.js';
export default new WorldBase({
  id: 'luna', name: 'Luna', emoji: '🌙',
  description: 'Gravedad reducida, saltos más lentos y largos',
  cost: 2000, difficulty: 4, speedMultiplier: 2.0,
  colors: {
    grass: '#9999aa', grassDark: '#888899',
    road: '#666677',  roadLine: '#ccccff',
    river: '#334466', rail: '#444455',
    sky: '#111133'
  }
});