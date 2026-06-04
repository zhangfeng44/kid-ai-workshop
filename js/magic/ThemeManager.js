import { DEFAULT_THEME } from '../config/defaults.js';
import { parsePrompt, buildAdventureTitle } from './KeywordParser.js';

/**
 * 管理当前游戏主题状态（文案 + 素材引用）
 */

export class ThemeManager {
  constructor() {
    /** @type {import('../config/defaults.js').GameTheme & { assets?: object }} */
    this.current = { ...DEFAULT_THEME, assets: null };
    this.creativePrompt = '';
  }

  reset() {
    this.current = { ...DEFAULT_THEME, assets: null };
    this.creativePrompt = '';
  }

  /**
   * @param {string} promptText
   */
  applyMagic(promptText) {
    this.creativePrompt = promptText.trim() || this.creativePrompt;
    const parsed = parsePrompt(this.creativePrompt || DEFAULT_THEME.title);
    const title = buildAdventureTitle(parsed);

    this.current = {
      player: parsed.player,
      scoreItem: parsed.scoreItem,
      obstacle: parsed.obstacle,
      title,
      assets: {
        player: parsed.playerAsset,
        score: parsed.scoreAsset,
        obstacle: parsed.obstacleAsset,
      },
    };

    return { ...this.current, parsed };
  }

  getPosterThemeLine() {
    const name = this.creativePrompt
      ? `「${this.creativePrompt.slice(0, 24)}${this.creativePrompt.length > 24 ? '…' : ''}」`
      : `「${this.current.title}」`;
    return name;
  }
}
