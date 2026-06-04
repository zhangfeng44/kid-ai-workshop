import { GAME_CONFIG } from '../../config/defaults.js';
import { CanvasSkin } from '../shared/CanvasSkin.js';

/**
 * RUN 横版跑酷：跳跃躲障、吃金币
 */
export class RunEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import('../../assets/ImageLoader.js').ImageLoader} imageLoader
   * @param {{ onGameOver: (r: { score: number }) => void }} callbacks
   */
  constructor(canvas, imageLoader, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = GAME_CONFIG.canvasWidth;
    this.height = GAME_CONFIG.canvasHeight;
    this.skinDraw = new CanvasSkin(this.ctx, imageLoader);
    this.onGameOver = callbacks.onGameOver;
    this.templateId = 'RUN';

    this.groundY = this.height * 0.78;
    this.player = { x: 90, y: this.groundY, w: 64, h: 48, vy: 0, onGround: true };
    this.obstacles = [];
    this.coins = [];
    this.scroll = 0;
    this.score = 0;
    this.lives = GAME_CONFIG.initialLives;
    this.state = 'idle';
    this.startTime = 0;
    this.lastSpawn = 0;
    this.rafId = 0;
    this.keys = { jump: false };

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.key === 'ArrowUp') this._jump();
    });
    canvas.addEventListener('click', () => this._jump());
    this._loop = this._loop.bind(this);
  }

  /** @param {import('../../assets/SkinMatcher.js').GameSkin} skin */
  applySkin(skin) {
    this.skinDraw.setSkin(skin);
  }

  preview() {
    this._draw();
  }

  start() {
    this.score = 0;
    this.lives = GAME_CONFIG.initialLives;
    this.obstacles = [];
    this.coins = [];
    this.player.y = this.groundY;
    this.player.vy = 0;
    this.state = 'playing';
    this.startTime = performance.now();
    this.lastSpawn = this.startTime;
    this._syncHud();
    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    this.state = 'idle';
    cancelAnimationFrame(this.rafId);
    this._draw();
  }

  _jump() {
    if (this.state !== 'playing' || !this.player.onGround) return;
    this.player.vy = -13;
    this.player.onGround = false;
  }

  _loop(now) {
    if (this.state !== 'playing') return;
    if (now - this.startTime > GAME_CONFIG.gameDurationMs || this.lives <= 0) {
      this._end();
      return;
    }

    this.scroll += 4;
    const g = 0.55;
    this.player.vy += g;
    this.player.y += this.player.vy;
    if (this.player.y >= this.groundY) {
      this.player.y = this.groundY;
      this.player.vy = 0;
      this.player.onGround = true;
    }

    if (now - this.lastSpawn > 1400) {
      if (Math.random() < 0.55) {
        this.obstacles.push({ x: this.width + 30, w: 44, h: 40 });
      } else {
        this.coins.push({ x: this.width + 20, y: this.groundY - 70 - Math.random() * 60, r: 18 });
      }
      this.lastSpawn = now;
    }

    for (const o of this.obstacles) o.x -= 5;
    for (const c of this.coins) c.x -= 5;
    this.obstacles = this.obstacles.filter((o) => o.x > -60);
    this.coins = this.coins.filter((c) => c.x > -40);

    const px = this.player.x + this.player.w / 2;
    const py = this.player.y - this.player.h / 2;
    for (const o of this.obstacles) {
      if (Math.abs(px - (o.x + o.w / 2)) < 40 && Math.abs(py - (this.groundY - o.h / 2)) < 36) {
        this.lives -= 1;
        o.x = -999;
        this._syncHud();
      }
    }
    for (const c of this.coins) {
      if (Math.hypot(px - c.x, py - c.y) < 36) {
        this.score += GAME_CONFIG.scorePerCatch;
        c.x = -999;
        this._syncHud();
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.x > -60);
    this.coins = this.coins.filter((c) => c.x > -40);

    this._draw();
    this.rafId = requestAnimationFrame(this._loop);
  }

  _end() {
    this.state = 'idle';
    cancelAnimationFrame(this.rafId);
    this.onGameOver({ score: this.score, lives: this.lives });
  }

  _draw() {
    const { ctx, width, height, skinDraw } = this;
    const skin = skinDraw.skin;
    skinDraw.drawBackground(width, height);

    ctx.fillStyle = '#495057';
    ctx.fillRect(0, this.groundY + 20, width, height - this.groundY);

    for (const c of this.coins) {
      if (skin) skinDraw.drawSprite(skin.target, 'target', c.x, c.y, c.r * 2);
    }
    for (const o of this.obstacles) {
      if (skin) skinDraw.drawSprite(skin.enemy, 'enemy', o.x + o.w / 2, this.groundY - 10, 44);
    }
    if (skin) {
      skinDraw.drawSprite(skin.player, 'player', this.player.x + this.player.w / 2, this.player.y - this.player.h / 2, 52);
    }
  }

  _syncHud() {
    const s = document.getElementById('score-value');
    const l = document.getElementById('lives-value');
    if (s) s.textContent = String(this.score);
    if (l) l.textContent = String(this.lives);
  }
}
