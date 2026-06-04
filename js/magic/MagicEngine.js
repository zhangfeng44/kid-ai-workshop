import { ThemeManager } from './ThemeManager.js';
import { ImageLoader } from '../assets/ImageLoader.js';

/**
 * 魔法变身编排：解析 → 换肤 → 更新 UI
 */

export class MagicEngine {
  /**
   * @param {{ themeManager: ThemeManager, imageLoader: ImageLoader, onThemeApplied: (theme: object) => void, onError?: (msg: string) => void }} deps
   */
  constructor(deps) {
    this.themeManager = deps.themeManager;
    this.imageLoader = deps.imageLoader;
    this.onThemeApplied = deps.onThemeApplied;
    this.onError = deps.onError ?? (() => {});
  }

  /**
   * @param {string} promptText
   * @param {{ useUnsplash?: boolean }} options
   */
  async transform(promptText, options = {}) {
    if (!promptText?.trim()) {
      this.onError('先说出或输入你的创意吧～');
      return null;
    }

    this.imageLoader.setUnsplashMode(!!options.useUnsplash);
    const theme = this.themeManager.applyMagic(promptText);
    const { assets } = theme;

    await Promise.all([
      this.imageLoader.loadForAsset(assets.player, 'player'),
      this.imageLoader.loadForAsset(assets.score, 'score'),
      this.imageLoader.loadForAsset(assets.obstacle, 'obstacle'),
    ]);

    this.onThemeApplied(theme);
    return theme;
  }
}
