/**
 * 少儿高频词库素材包 — 方案 A 本地匹配
 * 每个词条含 emoji 兜底、主题色、可选 Unsplash 关键词（方案 B）
 */

/** @typedef {'player'|'score'|'obstacle'} AssetRole */

/** @typedef {{ id: string, label: string, emoji: string, color: string, unsplash?: string, aliases: string[] }} AssetEntry */

/** @type {AssetEntry[]} */
const ENTRIES = [
  { id: 'bear', label: '小熊', emoji: '🐻', color: '#D4A574', aliases: ['小熊', '熊', '篮子熊'] },
  { id: 'cat', label: '猫', emoji: '🐱', color: '#FFB347', aliases: ['猫', '太空猫', '小猫', '猫咪'] },
  { id: 'ultraman', label: '奥特曼', emoji: '🦸', color: '#E63946', aliases: ['奥特曼', '超人'] },
  { id: 'dino', label: '恐龙', emoji: '🦖', color: '#6BCB77', aliases: ['恐龙', '霸王龙'] },
  { id: 'monster', label: '怪兽', emoji: '👾', color: '#9B5DE5', aliases: ['怪兽', '怪物'] },
  { id: 'rabbit', label: '兔子', emoji: '🐰', color: '#FFC8DD', aliases: ['兔子', '小兔'] },
  { id: 'robot', label: '机器人', emoji: '🤖', color: '#90E0EF', aliases: ['机器人', '机甲'] },
  { id: 'princess', label: '公主', emoji: '👸', color: '#FFAFCC', aliases: ['公主', '小仙女'] },
  { id: 'apple', label: '苹果', emoji: '🍎', color: '#E63946', aliases: ['苹果', '红苹果'] },
  { id: 'fish', label: '鱼', emoji: '🐟', color: '#48CAE4', aliases: ['鱼', '小鱼', '金鱼'] },
  { id: 'star', label: '星星', emoji: '⭐', color: '#FEE440', aliases: ['星星', '小星星', '金星'] },
  { id: 'coin', label: '金币', emoji: '🪙', color: '#FFD60A', aliases: ['金币', '元宝', '宝藏'] },
  { id: 'candy', label: '糖果', emoji: '🍬', color: '#FF6B9D', aliases: ['糖果', '糖'] },
  { id: 'gem', label: '宝石', emoji: '💎', color: '#00BBF9', aliases: ['宝石', '钻石'] },
  { id: 'bomb', label: '炸弹', emoji: '💣', color: '#1D3557', aliases: ['炸弹', '地雷'] },
  { id: 'rock', label: '石头', emoji: '🪨', color: '#8D99AE', aliases: ['石头', '火星石头', '陨石', '石块'] },
  { id: 'lightning', label: '闪电', emoji: '⚡', color: '#FFD60A', aliases: ['闪电', '雷电'] },
  { id: 'poop', label: '便便', emoji: '💩', color: '#8B5E3C', aliases: ['便便', '臭臭'] },
  { id: 'fire', label: '火焰', emoji: '🔥', color: '#FF6B35', aliases: ['火焰', '火球', '火星'] },
  { id: 'basket', label: '篮子', emoji: '🧺', color: '#D4A574', aliases: ['篮子', '筐', '小熊篮子'] },
  { id: 'car', label: '小车', emoji: '🚗', color: '#E63946', aliases: ['小车', '汽车', '赛车', '车子'] },
  { id: 'roadblock', label: '路障', emoji: '🚧', color: '#F77F00', aliases: ['路障', '障碍', '路障桶'] },
  { id: 'cannon', label: '炮台', emoji: '🔫', color: '#457B9D', aliases: ['炮台', '大炮', '坦克'] },
  { id: 'bullet', label: '子弹', emoji: '💫', color: '#FFD60A', aliases: ['子弹', '炮弹', '激光'] },
  { id: 'heart', label: '爱心', emoji: '❤️', color: '#FF6B9D', aliases: ['爱心', '红心', '小心心'] },
  { id: 'bone', label: '骨头', emoji: '🦴', color: '#E9ECEF', aliases: ['骨头', '狗粮'] },
  { id: 'space', label: '太空', emoji: '🌌', color: '#1D3557', aliases: ['太空', '宇宙', '星空', '火星'] },
  { id: 'road', label: '公路', emoji: '🛣️', color: '#6C757D', aliases: ['公路', '马路', '赛道'] },
  { id: 'castle', label: '城堡', emoji: '🏰', color: '#9B5DE5', aliases: ['城堡', '王国', '要塞'] },
  { id: 'room', label: '房间', emoji: '🏠', color: '#FFC8DD', aliases: ['房间', '温馨', '小家', '客厅'] },
  { id: 'grass', label: '草地', emoji: '🌿', color: '#6BCB77', aliases: ['草地', '蓝天', '蓝天草地', '草原'] },
];

/** 各模板默认素材 id */
export const TEMPLATE_ASSET_IDS = {
  CATCH: { player: 'bear', target: 'apple', enemy: 'bomb', background: 'grass' },
  RUN: { player: 'car', target: 'coin', enemy: 'roadblock', background: 'road' },
  SHOOT: { player: 'cannon', target: 'bullet', enemy: 'monster', background: 'castle' },
  CLICK: { player: 'cat', target: 'fish', enemy: 'bomb', background: 'room' },
};

/** @param {string} id */
export function getAssetById(id) {
  return ENTRIES.find((e) => e.id === id) ?? null;
}

const byLabel = new Map(ENTRIES.map((e) => [e.label, e]));
const aliasIndex = new Map();
for (const entry of ENTRIES) {
  for (const alias of entry.aliases) {
    if (!aliasIndex.has(alias) || alias.length > (aliasIndex.get(alias)?._aliasLen ?? 0)) {
      aliasIndex.set(alias, { entry, _aliasLen: alias.length });
    }
  }
}

/** @returns {AssetEntry[]} */
export function getAllEntries() {
  return ENTRIES;
}

/**
 * @param {string} text
 * @returns {AssetEntry | null}
 */
export function matchAsset(text) {
  if (!text?.trim()) return null;
  const normalized = text.trim();
  if (byLabel.has(normalized)) return byLabel.get(normalized);

  let best = null;
  let bestLen = 0;
  for (const [alias, { entry }] of aliasIndex) {
    if (normalized.includes(alias) && alias.length > bestLen) {
      best = entry;
      bestLen = alias.length;
    }
  }
  return best;
}

/**
 * @param {string} phrase
 * @param {AssetRole} role
 * @param {string[]} excludeLabels
 */
export function findInPhrase(phrase, role, excludeLabels = []) {
  const exclude = new Set(excludeLabels);
  const candidates = [];
  for (const [alias, { entry }] of aliasIndex) {
    if (exclude.has(entry.label)) continue;
    if (phrase.includes(alias)) {
      candidates.push({ entry, len: alias.length });
    }
  }
  candidates.sort((a, b) => b.len - a.len);
  return candidates[0]?.entry ?? null;
}

/** @param {AssetEntry} entry */
export function getUnsplashUrl(entry) {
  const keyword = entry.unsplash ?? entry.label;
  return `https://source.unsplash.com/96x96/?cartoon,${encodeURIComponent(keyword)}`;
}

export const DEFAULT_ASSETS = {
  player: ENTRIES.find((e) => e.id === 'bear'),
  score: ENTRIES.find((e) => e.id === 'apple'),
  obstacle: ENTRIES.find((e) => e.id === 'bomb'),
};
