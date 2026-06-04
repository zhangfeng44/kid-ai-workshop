import { GAME_CONFIG } from '../../config/defaults.js';
import { CanvasSkin } from '../shared/CanvasSkin.js';

/**
 * SHOOT 保卫射击：移动炮台、发射子弹、消灭下落敌人
 */
export class ShootEngine {
  constructor(canvas, imageLoader, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = GAME_CONFIG.canvasWidth;
    this.height = GAME_CONFIG.canvasHeight;
    this.skinDraw = new CanvasSkin(this.ctx, imageLoader);
    this.onGameOver = callbacks.onGameOver;
    this.templateId = 'SHOOT';

    this.turret = { x: this.width / 2, w: 72, h: 48 };
    this.bullets = [];
    this.enemies = [];
    this.score = 0;
    this.lives = GAME_CONFIG.initialLives;
    this.state = 'idle';
    this.startTime = 0;
    this.lastSpawn = 0;
    this.rafId = 0;
    this.keys = { left: false, right: false };

    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') this.keys.left = true;
      if (e.key === 'ArrowRight') this.keys.right = true;
      if (e.code === 'Space') this._fire();
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft') this.keys.left = false;
      if (e.key === 'ArrowRight') this.keys.right = false;
    });
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * this.width;
      if (x < this.width * 0.25) this.keys.left = true;
      else if (x > this.width * 0.75) this.keys.right = true;
      else this._fire();
      setTimeout(() => {
        this.keys.left = false;
        this.keys.right = false;
      }, 120);
    });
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
    this.bullets = [];
    this.enemies = [];
    this.turret.x = this.width / 2;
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

  _fire() {
    if (this.state !== 'playing') return;
    this.bullets.push({ x: this.turret.x, y: this.height - 90, vy: -11 });
  }

  _loop(now) {
    if (this.state !== 'playing') return;
    if (now - this.startTime > GAME_CONFIG.gameDurationMs || this.lives <= 0) {
      this._end();
      return;
    }

    if (this.keys.left) this.turret.x -= 6;
    if (this.keys.right) this.turret.x += 6;
    this.turret.x = Math.max(50, Math.min(this.width - 50, this.turret.x));

    if (now - this.lastSpawn > 1200) {
      this.enemies.push({
        x: 40 + Math.random() * (this.width - 80),
        y: -30,
        vy: 1.5 + Math.random() * 1.2,
        r: 24,
      });
      this.lastSpawn = now;
    }

    for (const b of this.bullets) b.y += b.vy;
    for (const en of this.enemies) en.y += en.vy;

    const skin = this.skinDraw.skin;
    for (const en of this.enemies) {
      for (const b of this.bullets) {
        if (Math.hypot(b.x - en.x, b.y - en.y) < en.r + 8) {
          en.y = 9999;
          b.y = -999;
          this.score += GAME_CONFIG.scorePerCatch;
        }
      }
      if (en.y > this.height - 40) {
        this.lives -= 1;
        en.y = 9999;
        this._syncHud();
      }
    }

    this.bullets = this.bullets.filter((b) => b.y > -20);
    this.enemies = this.enemies.filter((e) => e.y < this.height + 40);

    this._draw();
    this.rafId = requestAnimationFrame(this._loop);
  }

  _end() {
    this.state = 'idle';
    cancelAnimationFrame(this.rafId);
    this.onGameOver({ score: this.score, lives: this.lives });
  }

  _draw() {
    const { ctx, width, height, skinDraw, turret, bullets, enemies } = this;
    const skin = skinDraw.skin;
    skinDraw.drawBackground(width, height);

    for (const en of enemies) {
      if (skin) skinDraw.drawSprite(skin.enemy, 'enemy', en.x, en.y, en.r * 2);
    }
    for (const b of bullets) {
      if (skin) skinDraw.drawSprite(skin.target, 'target', b.x, b.y, 22);
    }
    if (skin) skinDraw.drawSprite(skin.player, 'player', turret.x, height - 56, 56);
  }

  _syncHud() {
    const s = document.getElementById('score-value');
    const l = document.getElementById('lives-value');
    if (s) s.textContent = String(this.score);
    if (l) l.textContent = String(this.lives);
  }
}
