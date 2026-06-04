import { CatchEngine } from './templates/CatchEngine.js';
import { RunEngine } from './templates/RunEngine.js';
import { ShootEngine } from './templates/ShootEngine.js';
import { ClickEngine } from './templates/ClickEngine.js';

const ENGINE_MAP = {
  CATCH: CatchEngine,
  RUN: RunEngine,
  SHOOT: ShootEngine,
  CLICK: ClickEngine,
};

/**
 * 根据意图 JSON 的 template 字段切换并启动对应 Canvas 引擎
 */
export class GameOrchestrator {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import('../assets/ImageLoader.js').ImageLoader} imageLoader
   * @param {{ onGameOver: (result: { score: number, lives?: number }) => void }} callbacks
   */
  constructor(canvas, imageLoader, callbacks) {
    this.canvas = canvas;
    this.imageLoader = imageLoader;
    this.callbacks = callbacks;
    /** @type {import('./templates/CatchEngine.js').CatchEngine | RunEngine | ShootEngine | ClickEngine | null} */
    this.active = null;
    this.activeTemplate = null;
  }

  getActiveTemplate() {
    return this.activeTemplate;
  }

  stop() {
    this.active?.stop();
  }

  /**
   * @param {import('../intent/IntentSchema.js').GameIntent} intent
   * @param {import('../assets/SkinMatcher.js').GameSkin} skin
   */
  async mountAndPlay(intent, skin) {
    this.stop();
    this.active = null;
    const EngineClass = ENGINE_MAP[intent.template] ?? CatchEngine;
    this.activeTemplate = intent.template;
    this.active = new EngineClass(this.canvas, this.imageLoader, this.callbacks);
    this.active.applySkin(skin);
    this.active.preview?.();
    this.active.start();
    return this.active;
  }

  restart() {
    this.active?.start();
  }
}
