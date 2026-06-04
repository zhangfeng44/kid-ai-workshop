import { LocalIntentClassifier } from './LocalIntentClassifier.js';
import { LlmIntentClassifier } from './LlmIntentClassifier.js';
import { hasApiKey } from '../config/api.js';

/**
 * 意图分类与模板匹配引擎：优先大模型，失败则本地规则
 */
export class IntentClassifier {
  constructor() {
    this.llm = new LlmIntentClassifier();
    this.local = new LocalIntentClassifier();
    /** @type {'llm'|'local'} */
    this.lastSource = 'local';
  }

  /**
   * @param {string} childSpeech
   * @param {{ forceLocal?: boolean }} options
   * @returns {Promise<import('./IntentSchema.js').GameIntent & { source: string }>}
   */
  async classify(childSpeech, options = {}) {
    const text = childSpeech?.trim();
    if (!text) throw new Error('请先说出或输入你的游戏创意');

    if (!options.forceLocal && hasApiKey()) {
      try {
        const intent = await this.llm.classify(text);
        this.lastSource = 'llm';
        return { ...intent, source: 'llm' };
      } catch (err) {
        console.warn('[IntentClassifier] LLM fallback:', err);
      }
    }

    const intent = this.local.classify(text);
    this.lastSource = 'local';
    return { ...intent, source: 'local' };
  }
}
