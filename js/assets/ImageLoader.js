/**
 * 图片加载缓存 — 支持本地 emoji 画布与 Unsplash（方案 B）
 */

export class ImageLoader {
  constructor() {
    /** @type {Map<string, HTMLImageElement | 'emoji'>} */
    this._cache = new Map();
    this.useUnsplash = false;
  }

  /** @param {string} role */
  _normRole(role) {
    if (role === 'score') return 'target';
    if (role === 'obstacle') return 'enemy';
    return role;
  }

  /**
   * @param {import('./AssetPack.js').AssetEntry} entry
   * @param {'player'|'target'|'enemy'|'score'|'obstacle'} role
   */
  async loadForAsset(entry, role) {
    const key = `${entry.id}-${this._normRole(role)}`;
    if (this._cache.has(key)) return this._cache.get(key);

    if (!this.useUnsplash) {
      this._cache.set(key, 'emoji');
      return 'emoji';
    }

    const url = (await import('./AssetPack.js')).getUnsplashUrl(entry);
    try {
      const img = await this._loadImage(url);
      this._cache.set(key, img);
      return img;
    } catch {
      this._cache.set(key, 'emoji');
      return 'emoji';
    }
  }

  /** @param {string} url */
  _loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load ${url}`));
      img.src = url;
    });
  }

  /**
   * @param {import('./AssetPack.js').AssetEntry} entry
   * @param {string} role
   */
  getCached(entry, role) {
    return this._cache.get(`${entry.id}-${this._normRole(role)}`);
  }

  clear() {
    this._cache.clear();
  }

  setUnsplashMode(enabled) {
    this.useUnsplash = enabled;
    this.clear();
  }
}
