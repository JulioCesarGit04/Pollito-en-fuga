import { WorldBase } from './WorldBase.js';
export default new WorldBase({
  id: 'nieve', name: 'Nieve', emoji: '❄️',
  description: 'Hielo por todos lados, cuidado al moverse',
  cost: 1000, difficulty: 3, speedMultiplier: 1.7,
  colors: {
    grass: '#dce9f5', grassDark: '#c5d8ec',
    road: '#8899aa',  roadLine: '#aaddff',
    river: '#a8d8ea', rail: '#556677',
    sky: '#e8f4ff'
  }
});