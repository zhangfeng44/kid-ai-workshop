import { GAME_CONFIG } from '../config/defaults.js';
import { DEFAULT_ASSETS } from '../assets/AssetPack.js';

/**
 * Canvas 绘制：背景、主角、掉落物（emoji / 图片）
 */
export class Renderer {
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../assets/ImageLoader.js').ImageLoader} imageLoader
   */
  constructor(ctx, imageLoader) {
    this.ctx = ctx;
    this.imageLoader = imageLoader;
    this.themeAssets = {
      player: DEFAULT_ASSETS.player,
      score: DEFAULT_ASSETS.score,
      obstacle: DEFAULT_ASSETS.obstacle,
    };
    this.bgColors = { top: '#B8E8FC', mid: '#DFF6FF', bottom: '#FFF5E4' };
  }

  /** @param {{ top: string, mid: string, bottom: string }} colors */
  setBackgroundColors(colors) {
    this.bgColors = colors;
  }

  /**
   * @param {{ player: object, score: object, obstacle: object }} assets
   */
  setThemeAssets(assets) {
    if (assets?.player) this.themeAssets.player = assets.player;
    if (assets?.score) this.themeAssets.score = assets.score;
    if (assets?.obstacle) this.themeAssets.obstacle = assets.obstacle;
  }

  drawBackground(w, h) {
    const c = this.bgColors;
    const g = this.ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, c.top);
    g.addColorStop(0.5, c.mid);
    g.addColorStop(1, c.bottom);
    this.ctx.fillStyle = g;
    this.ctx.fillRect(0, 0, w, h);

    this.ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 6; i++) {
      const cx = (w / 6) * i + 30;
      const cy = 80 + (i % 3) * 40;
      this.drawCloud(cx, cy, 28 + i * 4);
    }
  }

  /** @param {import('./Player.js').Player} player */
  drawPlayer(player) {
    const { ctx } = this;
    const asset = this.themeAssets.player;
    const cx = player.x + player.width / 2;
    const cy = player.y + player.height / 2;

    ctx.save();
    ctx.fillStyle = 'rgba(139, 90, 43, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, player.y + player.height + 4, player.width / 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const useBasket = asset?.id === 'bear' || asset?.id === 'basket';
    if (useBasket) this._drawBasketBody(player);
    this._drawSprite(asset, 'player', cx, cy - 4, useBasket ? player.width * 0.55 : player.width * 0.72);
    ctx.restore();
  }

  /** @param {import('./Player.js').Player} player */
  _drawBasketBody(player) {
    const { ctx } = this;
    const x = player.x;
    const y = player.y;
    const w = player.width;
    const h = player.height;

    ctx.fillStyle = '#C68642';
    ctx.strokeStyle = '#8B5A2B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + h * 0.35);
    ctx.lineTo(x + w - 6, y + h * 0.35);
    ctx.lineTo(x + w - 2, y + h);
    ctx.lineTo(x + 2, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 5; i++) {
      const lx = x + 14 + i * ((w - 28) / 4);
      ctx.beginPath();
      ctx.moveTo(lx, y + h * 0.35);
      ctx.lineTo(lx - 4, y + h);
      ctx.strokeStyle = 'rgba(139,90,43,0.5)';
      ctx.stroke();
    }
  }

  /**
   * @param {import('./FallingItem.js').FallingItem} item
   */
  drawItem(item) {
    const { ctx } = this;
    const asset = item.type === 'score' ? this.themeAssets.score : this.themeAssets.obstacle;
    const role = item.type === 'score' ? 'score' : 'obstacle';

    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.rotation);

    if (item.type === 'obstacle') {
      ctx.shadowColor = 'rgba(230,57,70,0.4)';
      ctx.shadowBlur = 12;
    } else {
      ctx.shadowColor = 'rgba(254,228,64,0.5)';
      ctx.shadowBlur = 10;
    }

    this._drawSprite(asset, role, 0, 0, item.radius * 1.85);
    ctx.restore();
  }

  /**
   * @param {import('../assets/AssetPack.js').AssetEntry} asset
   * @param {'player'|'score'|'obstacle'} role
   */
  _drawSprite(asset, role, x, y, size) {
    const { ctx } = this;
    const cached = this.imageLoader.getCached(asset, role);

    if (cached && cached !== 'emoji' && cached instanceof HTMLImageElement) {
      ctx.drawImage(cached, x - size / 2, y - size / 2, size, size);
      return;
    }

    ctx.font = `${size}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(asset.emoji, x, y);

    if (role !== 'player') {
      ctx.beginPath();
      ctx.arc(x, y, size * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = asset.color + '33';
      ctx.fill();
    }
  }

  drawCloud(x, y, r) {
    const { ctx } = this;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.arc(x + r * 0.9, y - r * 0.2, r * 0.75, 0, Math.PI * 2);
    ctx.arc(x + r * 1.7, y, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPausedOverlay(w, h) {
    this.ctx.fillStyle = 'rgba(0,0,0,0.35)';
    this.ctx.fillRect(0, 0, w, h);
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 28px Comic Sans MS, PingFang SC, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('点击「开始游戏」', w / 2, h / 2 - 10);
    this.ctx.font = '16px sans-serif';
    this.ctx.fillText('先魔法变身更有趣哦 ✨', w / 2, h / 2 + 28);
  }
}
