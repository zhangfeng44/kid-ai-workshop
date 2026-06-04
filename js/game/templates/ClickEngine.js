import { GAME_CONFIG } from '../../config/defaults.js';
import { CanvasSkin } from '../shared/CanvasSkin.js';

/**
 * CLICK 点点喂养：点击好物品喂养，避开坏物品
 */
export class ClickEngine {
  constructor(canvas, imageLoader, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = GAME_CONFIG.canvasWidth;
    this.height = GAME_CONFIG.canvasHeight;
    this.skinDraw = new CanvasSkin(this.ctx, imageLoader);
    this.onGameOver = callbacks.onGameOver;
    this.templateId = 'CLICK';

    this.bubbles = [];
    this.score = 0;
    this.lives = GAME_CONFIG.initialLives;
    this.state = 'idle';
    this.startTime = 0;
    this.lastSpawn = 0;
    this.rafId = 0;

    canvas.addEventListener('click', (e) => this._onTap(e));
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
    this.bubbles = [];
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

  /** @param {MouseEvent} e */
  _onTap(e) {
    if (this.state !== 'playing') return;
    const rect = this.canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * this.width;
    const y = ((e.clientY - rect.top) / rect.height) * this.height;

    for (const b of this.bubbles) {
      if (!b.active) continue;
      if (Math.hypot(x - b.x, y - b.y) < b.r + 8) {
        b.active = false;
        if (b.good) this.score += GAME_CONFIG.scorePerCatch;
        else {
          this.lives -= 1;
          this.score = Math.max(0, this.score - GAME_CONFIG.penaltyScore);
        }
        this._syncHud();
        break;
      }
    }
  }

  _loop(now) {
    if (this.state !== 'playing') return;
    if (now - this.startTime > GAME_CONFIG.gameDurationMs || this.lives <= 0) {
      this._end();
      return;
    }

    const interval = Math.max(600, 1400 - (now - this.startTime) / 80);
    if (now - this.lastSpawn > interval) {
      const good = Math.random() < 0.7;
      this.bubbles.push({
        x: 50 + Math.random() * (this.width - 100),
        y: this.height + 20,
        vy: -2 - Math.random() * 2,
        r: 28 + Math.random() * 8,
        good,
        active: true,
      });
      this.lastSpawn = now;
    }

    for (const b of this.bubbles) {
      b.y += b.vy;
      if (b.y < -50 && b.active) {
        b.active = false;
        if (b.good) this.lives -= 1;
        this._syncHud();
      }
    }
    this.bubbles = this.bubbles.filter((b) => b.active && b.y > -80);

    this._draw();
    this.rafId = requestAnimationFrame(this._loop);
  }

  _end() {
    this.state = 'idle';
    cancelAnimationFrame(this.rafId);
    this.onGameOver({ score: this.score, lives: this.lives });
  }

  _draw() {
    const { ctx, width, height, skinDraw, bubbles } = this;
    const skin = skinDraw.skin;
    skinDraw.drawBackground(width, height);

    const cx = width / 2;
    const cy = height * 0.52;
    if (skin) {
      skinDraw.drawSprite(skin.player, 'player', cx, cy, 90);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#9B5DE5';
      ctx.textAlign = 'center';
      ctx.fillText('点击小鱼喂养我～', cx, cy + 70);
    }

    for (const b of bubbles) {
      if (!b.active || !skin) continue;
      const asset = b.good ? skin.target : skin.enemy;
      skinDraw.drawSprite(asset, b.good ? 'target' : 'enemy', b.x, b.y, b.r * 1.6);
    }
  }

  _syncHud() {
    const s = document.getElementById('score-value');
    const l = document.getElementById('lives-value');
    if (s) s.textContent = String(this.score);
    if (l) l.textContent = String(this.lives);
  }
}
