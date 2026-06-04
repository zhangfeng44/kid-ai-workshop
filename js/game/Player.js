import { GAME_CONFIG } from '../config/defaults.js';

/**
 * 底部篮子 / 主角控制器
 */
export class Player {
  /**
   * @param {number} canvasWidth
   * @param {number} canvasHeight
   */
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.width = GAME_CONFIG.playerWidth;
    this.height = GAME_CONFIG.playerHeight;
    this.x = (canvasWidth - this.width) / 2;
    this.y = canvasHeight - this.height - 24;
    this.speed = GAME_CONFIG.playerSpeed;
    this.keys = { left: false, right: false };
    this.followMouse = true;
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') this.keys.left = true;
      if (e.key === 'ArrowRight') this.keys.right = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft') this.keys.left = false;
      if (e.key === 'ArrowRight') this.keys.right = false;
    });
  }

  /**
   * @param {HTMLCanvasElement} canvas
   */
  bindMouse(canvas) {
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = this.canvasWidth / rect.width;
      const targetX = (e.clientX - rect.left) * scaleX - this.width / 2;
      this.x = clamp(targetX, 0, this.canvasWidth - this.width);
    });
    canvas.addEventListener(
      'touchmove',
      (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        const scaleX = this.canvasWidth / rect.width;
        const targetX = (touch.clientX - rect.left) * scaleX - this.width / 2;
        this.x = clamp(targetX, 0, this.canvasWidth - this.width);
      },
      { passive: false }
    );
  }

  update() {
    if (this.keys.left) this.x -= this.speed;
    if (this.keys.right) this.x += this.speed;
    this.x = clamp(this.x, 0, this.canvasWidth - this.width);
  }

  getBounds() {
    return {
      left: this.x + 8,
      right: this.x + this.width - 8,
      top: this.y + 4,
      bottom: this.y + this.height,
    };
  }
}

/** @param {number} v @param {number} min @param {number} max */
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
