import { WorldBase } from './WorldBase.js';
export default new WorldBase({
  id: 'granja', name: 'Granja', emoji: '🌿',
  description: 'El mundo de inicio, tranquilo y familiar',
  cost: 0, difficulty: 1, speedMultiplier: 1.0, unlocked: true,
  colors: {
    grass: '#4a7c39', grassDark: '#3d6830',
    road: '#555',     roadLine: '#ff0',
    river: '#1a6eb5', rail: '#4a3728',
    sky: '#87CEEB'
  }
});