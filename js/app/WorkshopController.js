import { IntentClassifier } from '../intent/IntentClassifier.js';
import { TemplateRouter } from '../intent/TemplateRouter.js';
import { buildGameSkin } from '../assets/SkinMatcher.js';
import { GameOrchestrator } from '../game/GameOrchestrator.js';
import { getApiKey, setApiKey, hasApiKey } from '../config/api.js';

/**
 * 创作工坊 UI 编排：意图分类 → 换肤 → 隐藏创作区 → 启动对应模板
 */
export class WorkshopController {
  /**
   * @param {object} ui
   */
  constructor(ui) {
    this.ui = ui;
    this.intentClassifier = new IntentClassifier();
    this.templateRouter = new TemplateRouter();
    this.creativePrompt = '';

    ui.btnMagic?.addEventListener('click', () => this.launchFromInput());
    ui.btnStart?.addEventListener('click', () => this.launchFromInput());
    ui.btnBack?.addEventListener('click', () => this.showCreationMode());
    ui.apiKeyInput?.addEventListener('change', () => {
      setApiKey(ui.apiKeyInput.value);
      this._updateApiStatus();
    });

    if (ui.apiKeyInput) ui.apiKeyInput.value = getApiKey();
    this._updateApiStatus();
  }

  /**
   * @param {GameOrchestrator} orchestrator
   * @param {import('../assets/ImageLoader.js').ImageLoader} imageLoader
   * @param {{ onGameOver: Function, onIntentReady?: Function }} hooks
   */
  bindGame(orchestrator, imageLoader, hooks) {
    this.orchestrator = orchestrator;
    this.imageLoader = imageLoader;
    this.hooks = hooks;
  }

  /**
   * 语音结束后自动走意图流水线
   * @param {string} text
   */
  async launchFromSpeech(text) {
    if (!text?.trim()) return;
    this.ui.promptInput.value = text;
    await this.launchFromInput();
  }

  async launchFromInput() {
    const text = this.ui.promptInput?.value?.trim();
    if (!text) {
      this._toast('先说出或输入你的创意吧～');
      return;
    }
    this.creativePrompt = text;
    this._setLoading(true);

    try {
      const raw = await this.intentClassifier.classify(text);
      const intent = this.templateRouter.enrich(raw);
      const skin = await buildGameSkin(intent, this.imageLoader, text);

      this._enterPlayMode(intent, skin, raw.source);
      await this.orchestrator.mountAndPlay(intent, skin);
      this.hooks?.onIntentReady?.(intent, skin);
    } catch (err) {
      console.error(err);
      this._toast(err.message || '魔法失败，请再试一次');
      this._setLoading(false);
    }
  }

  /**
   * @param {import('../intent/IntentSchema.js').GameIntent} intent
   * @param {import('../assets/SkinMatcher.js').GameSkin} skin
   * @param {string} source
   */
  _enterPlayMode(intent, skin, source) {
    this._setLoading(false);
    this.ui.creationPanel?.classList.add('hidden');
    this.ui.workspaceMain?.classList.remove('lg:flex-row');
    this.ui.workspaceMain?.classList.add('justify-center');
    this.ui.gameSection?.classList.add('w-full', 'max-w-lg');
    this.ui.btnBack?.classList.remove('hidden');

    if (this.ui.gameTitle) this.ui.gameTitle.textContent = intent.gameTitle;
    if (this.ui.subtitle) {
      const tag = this.templateRouter.getLabel(intent);
      const via = source === 'llm' ? 'AI 大脑' : '智能匹配';
      this.ui.subtitle.textContent = `${tag} · ${via}已生成`;
    }
    if (this.ui.gameHint) this.ui.gameHint.textContent = this.templateRouter.getHint(intent);
    if (this.ui.templateBadge) {
      this.ui.templateBadge.textContent = intent.template;
      this.ui.templateBadge.classList.remove('hidden');
    }
    if (this.ui.previewPlayer) {
      this.ui.previewPlayer.textContent = `${skin.player.emoji} ${skin.player.label}`;
    }
    if (this.ui.previewScore) {
      this.ui.previewScore.textContent = `${skin.target.emoji} ${skin.target.label}`;
    }
    if (this.ui.previewObstacle) {
      this.ui.previewObstacle.textContent = `${skin.enemy.emoji} ${skin.enemy.label}`;
    }
    document.getElementById('theme-preview')?.classList.remove('hidden');
  }

  showCreationMode() {
    this.orchestrator?.stop();
    this.ui.creationPanel?.classList.remove('hidden');
    this.ui.btnBack?.classList.add('hidden');
    this.ui.templateBadge?.classList.add('hidden');
    this.ui.subtitle.textContent = '说出你的创意，一键魔法变身！';
    this.ui.gameHint.textContent = '← → 方向键或鼠标 · 接住好东西！';
  }

  getCreativePrompt() {
    return this.creativePrompt;
  }

  _setLoading(on) {
    this.ui.loadingOverlay?.classList.toggle('hidden', !on);
    this.ui.btnMagic?.toggleAttribute('disabled', on);
  }

  _updateApiStatus() {
    if (!this.ui.apiStatus) return;
    this.ui.apiStatus.textContent = hasApiKey()
      ? '已配置 OpenAI 密钥 · 将调用 gpt-4o-mini'
      : '未配置密钥 · 使用本地意图匹配（可填密钥启用大模型）';
  }

  /** @param {string} msg */
  _toast(msg) {
    if (this.ui.micStatus) this.ui.micStatus.textContent = msg;
  }
}
