import { GameEngine } from '../GameEngine.js';

/** CATCH 模板 — 接金币 */
export class CatchEngine extends GameEngine {
  get templateId() {
    return 'CATCH';
  }

  /** @param {import('../../assets/SkinMatcher.js').GameSkin} skin */
  applySkin(skin) {
    this.setSkin(skin);
  }

  preview() {
    this._drawFrame();
  }
}
