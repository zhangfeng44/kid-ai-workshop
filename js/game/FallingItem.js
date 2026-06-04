import { GAME_CONFIG } from '../config/defaults.js';

let idCounter = 0;

/**
 * 掉落物：得分道具 or 障碍物
 */
export class FallingItem {
  /**
   * @param {number} canvasWidth
   * @param {'score' | 'obstacle'} type
   */
  constructor(canvasWidth, type) {
    this.id = ++idCounter;
    this.type = type;
    this.radius = GAME_CONFIG.itemRadius;
    this.x = this.radius + Math.random() * (canvasWidth - this.radius * 2);
    this.y = -this.radius - Math.random() * 40;
    this.speed = 2.2 + Math.random() * 2.5;
    this.rotation = Math.random() * Math.PI * 2;
    this.spin = (Math.random() - 0.5) * 0.08;
    this.active = true;
  }

  update() {
    this.y += this.speed;
    this.rotation += this.spin;
  }

  isOffScreen(canvasHeight) {
    return this.y - this.radius > canvasHeight + 10;
  }
}

/**
 * @param {number} canvasWidth
 */
export function spawnRandomItem(canvasWidth) {
  const type = Math.random() < 0.72 ? 'score' : 'obstacle';
  return new FallingItem(canvasWidth, type);
}
