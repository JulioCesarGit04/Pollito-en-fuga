import { WorldBase } from './WorldBase.js';
export default new WorldBase({
  id: 'marte', name: 'Marte', emoji: '🔴',
  description: 'Velocidad extrema, solo para expertos',
  cost: 3000, difficulty: 5, speedMultiplier: 2.5,
  colors: {
    grass: '#8B3A2A', grassDark: '#7a2e1f',
    road: '#6b3020',  roadLine: '#ff4400',
    river: '#cc4400', rail: '#4a1a0a',
    sky: '#cc4400'
  }
});