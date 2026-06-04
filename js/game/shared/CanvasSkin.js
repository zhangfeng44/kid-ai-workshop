/**
 * 跨模板 Canvas 绘制：背景渐变 + emoji/图片精灵
 */
export class CanvasSkin {
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../../assets/ImageLoader.js').ImageLoader} imageLoader
   */
  constructor(ctx, imageLoader) {
    this.ctx = ctx;
    this.imageLoader = imageLoader;
    /** @type {import('../../assets/SkinMatcher.js').GameSkin | null} */
    this.skin = null;
  }

  /** @param {import('../../assets/SkinMatcher.js').GameSkin} skin */
  setSkin(skin) {
    this.skin = skin;
  }

  /** @param {number} w @param {number} h */
  drawBackground(w, h) {
    const bg = this.skin?.background ?? { top: '#B8E8FC', mid: '#DFF6FF', bottom: '#FFF5E4' };
    const g = this.ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, bg.top);
    g.addColorStop(0.55, bg.mid);
    g.addColorStop(1, bg.bottom);
    this.ctx.fillStyle = g;
    this.ctx.fillRect(0, 0, w, h);

    if (this.skin?.template === 'RUN') this._drawRoadLines(w, h);
    if (this.skin?.template === 'SPACE' || this.skin?.backgroundKeyword?.includes('太空')) {
      this._drawStars(w, h);
    } else if (this.skin?.template !== 'SHOOT') {
      this._drawClouds(w);
    }
  }

  /**
   * @param {import('../../assets/AssetPack.js').AssetEntry} asset
   * @param {'player'|'target'|'enemy'|'score'|'obstacle'} role
   * @param {number} x @param {number} y @param {number} size
   */
  drawSprite(asset, role, x, y, size) {
    const mapRole = role === 'score' ? 'target' : role === 'obstacle' ? 'enemy' : role;
    const cached = this.imageLoader.getCached(asset, mapRole === 'enemy' ? 'enemy' : mapRole === 'target' ? 'target' : 'player');

    if (cached && cached !== 'emoji' && cached instanceof HTMLImageElement) {
      this.ctx.drawImage(cached, x - size / 2, y - size / 2, size, size);
      return;
    }
    this.ctx.font = `${size}px serif`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(asset.emoji, x, y);
  }

  /** @param {number} w */
  _drawClouds(w) {
    this.ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 5; i++) {
      const cx = (w / 5) * i + 40;
      const cy = 70 + (i % 2) * 30;
      this.ctx.beginPath();
      this.ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      this.ctx.arc(cx + 22, cy - 6, 18, 0, Math.PI * 2);
      this.ctx.arc(cx + 44, cy, 20, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  /** @param {number} w @param {number} h */
  _drawRoadLines(w, h) {
    const ground = h * 0.72;
    this.ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    this.ctx.lineWidth = 4;
    this.ctx.setLineDash([20, 16]);
    this.ctx.beginPath();
    this.ctx.moveTo(0, ground + 40);
    this.ctx.lineTo(w, ground + 40);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }

  /** @param {number} w @param {number} h */
  _drawStars(w, h) {
    this.ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 30; i++) {
      const x = (i * 47) % w;
      const y = (i * 31) % (h * 0.5);
      this.ctx.fillRect(x, y, 2, 2);
    }
  }
}
