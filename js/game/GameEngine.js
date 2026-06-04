import { GAME_CONFIG } from '../config/defaults.js';
import { Player } from './Player.js';
import { FallingItem, spawnRandomItem } from './FallingItem.js';
import { Renderer } from './Renderer.js';

/**
 * 接金币核心循环：更新、碰撞、结束回调
 */
export class GameEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import('../assets/ImageLoader.js').ImageLoader} imageLoader
   * @param {{ onGameOver: (result: { score: number, lives: number }) => void }} callbacks
   */
  constructor(canvas, imageLoader, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = GAME_CONFIG.canvasWidth;
    this.height = GAME_CONFIG.canvasHeight;
    this.renderer = new Renderer(this.ctx, imageLoader);
    this.player = new Player(this.width, this.height);
    this.onGameOver = callbacks.onGameOver;

    /** @type {FallingItem[]} */
    this.items = [];
    this.score = 0;
    this.lives = GAME_CONFIG.initialLives;
    this.state = 'idle';
    this.lastSpawn = 0;
    this.startTime = 0;
    this.rafId = 0;

    this.player.bindInput();
    this.player.bindMouse(canvas);
    this._loop = this._loop.bind(this);
  }

  setThemeAssets(assets) {
    this.renderer.setThemeAssets(assets);
  }

  /** @param {import('../assets/SkinMatcher.js').GameSkin} skin */
  setSkin(skin) {
    this.renderer.setThemeAssets({
      player: skin.player,
      score: skin.target,
      obstacle: skin.enemy,
    });
    if (skin.background) this.renderer.setBackgroundColors(skin.background);
  }

  start() {
    if (this.state === 'playing') return;
    this.resetSession();
    this.state = 'playing';
    this.startTime = performance.now();
    this.lastSpawn = this.startTime;
    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(this._loop);
  }

  resetSession() {
    this.items = [];
    this.score = 0;
    this.lives = GAME_CONFIG.initialLives;
    this.player.x = (this.width - this.player.width) / 2;
    this._syncHud();
  }

  stop() {
    this.state = 'idle';
    cancelAnimationFrame(this.rafId);
    this._drawFrame();
  }

  _loop(now) {
    if (this.state !== 'playing') return;

    const elapsed = now - this.startTime;
    if (elapsed >= GAME_CONFIG.gameDurationMs || this.lives <= 0) {
      this._endGame();
      return;
    }

    this.player.update();
    if (now - this.lastSpawn > GAME_CONFIG.spawnIntervalMs) {
      this.items.push(spawnRandomItem(this.width));
      this.lastSpawn = now;
    }

    for (const item of this.items) {
      item.update();
    }
    this.items = this.items.filter((it) => !it.isOffScreen(this.height));
    this._checkCollisions();

    this._drawFrame();
    this.rafId = requestAnimationFrame(this._loop);
  }

  _checkCollisions() {
    const b = this.player.getBounds();
    for (const item of this.items) {
      if (!item.active) continue;
      const dx = item.x - (b.left + b.right) / 2;
      const dy = item.y - (b.top + b.bottom) / 2;
      const hitX = Math.abs(dx) < (b.right - b.left) / 2 + item.radius * 0.7;
      const hitY = item.y + item.radius > b.top && item.y - item.radius < b.bottom;
      if (hitX && hitY) {
        item.active = false;
        if (item.type === 'score') {
          this.score += GAME_CONFIG.scorePerCatch;
        } else {
          this.lives -= 1;
          this.score = Math.max(0, this.score - GAME_CONFIG.penaltyScore);
        }
        this._syncHud();
      }
    }
    this.items = this.items.filter((it) => it.active);
  }

  _endGame() {
    this.state = 'idle';
    cancelAnimationFrame(this.rafId);
    this._drawFrame();
    this.onGameOver({ score: this.score, lives: this.lives });
  }

  _drawFrame() {
    const { ctx, width, height, renderer, player, items } = this;
    renderer.drawBackground(width, height);
    for (const item of items) renderer.drawItem(item);
    renderer.drawPlayer(player);
    if (this.state === 'idle') renderer.drawPausedOverlay(width, height);
  }

  _syncHud() {
    const scoreEl = document.getElementById('score-value');
    const livesEl = document.getElementById('lives-value');
    if (scoreEl) scoreEl.textContent = String(this.score);
    if (livesEl) livesEl.textContent = String(this.lives);
  }
}
