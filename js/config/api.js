/**
 * 大模型 API 配置（OpenAI 兼容接口，默认 gpt-4o-mini）
 * 密钥存 localStorage，勿提交到仓库
 */

export const API_STORAGE_KEY = 'kid_ai_openai_key';

export const LLM_CONFIG = {
  endpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-4o-mini',
  temperature: 0.2,
};

/** @returns {string} */
export function getApiKey() {
  return localStorage.getItem(API_STORAGE_KEY)?.trim() || '';
}

/** @param {string} key */
export function setApiKey(key) {
  if (key) localStorage.setItem(API_STORAGE_KEY, key.trim());
  else localStorage.removeItem(API_STORAGE_KEY);
}

export function hasApiKey() {
  return !!getApiKey();
}
