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
  { id: 'pig', label: '小猪', emoji: '🐷', color: '#FFB5A7', aliases: ['小猪', '猪', '猪猪', '粉猪'] },
  { id: 'balloon', label: '气球', emoji: '🎈', color: '#FF6B9D', aliases: ['气球', '泡泡', '五彩气球', '打气球'] },
  { id: 'dog', label: '小狗', emoji: '🐶', color: '#D4A574', aliases: ['小狗', '狗', '狗狗'] },
  { id: 'panda', label: '熊猫', emoji: '🐼', color: '#E9ECEF', aliases: ['熊猫', '大熊猫'] },
  { id: 'duck', label: '鸭子', emoji: '🦆', color: '#FFD60A', aliases: ['鸭子', '小鸭', '黄鸭'] },
  { id: 'chicken', label: '小鸡', emoji: '🐥', color: '#FFE066', aliases: ['小鸡', '鸡', '母鸡'] },
  { id: 'frog', label: '青蛙', emoji: '🐸', color: '#6BCB77', aliases: ['青蛙', '蛤蟆'] },
  { id: 'bee', label: '蜜蜂', emoji: '🐝', color: '#FFD60A', aliases: ['蜜蜂', '小蜜蜂'] },
  { id: 'flower', label: '花朵', emoji: '🌸', color: '#FFAFCC', aliases: ['花', '花朵', '鲜花', '樱花'] },
  { id: 'cake', label: '蛋糕', emoji: '🎂', color: '#FFB3C6', aliases: ['蛋糕', '奶油蛋糕'] },
  { id: 'icecream', label: '冰淇淋', emoji: '🍦', color: '#FFC8DD', aliases: ['冰淇淋', '雪糕', '冰棍'] },
  { id: 'football', label: '足球', emoji: '⚽', color: '#FFFFFF', aliases: ['足球', '球', '皮球'] },
  { id: 'basketball', label: '篮球', emoji: '🏀', color: '#E85D04', aliases: ['篮球'] },
  { id: 'arrow', label: '箭', emoji: '🏹', color: '#8B5A2B', aliases: ['箭', '弓箭', '箭矢'] },
  { id: 'magic', label: '魔法', emoji: '✨', color: '#9B5DE5', aliases: ['魔法', '魔杖', '法术'] },
  { id: 'cloud', label: '云朵', emoji: '☁️', color: '#E9ECEF', aliases: ['云', '云朵', '白云'] },
  { id: 'rainbow', label: '彩虹', emoji: '🌈', color: '#FF6B9D', aliases: ['彩虹'] },
  { id: 'beach', label: '海滩', emoji: '🏖️', color: '#48CAE4', aliases: ['海滩', '沙滩', '大海'] },
  { id: 'forest', label: '森林', emoji: '🌲', color: '#2D6A4F', aliases: ['森林', '树林', '丛林'] },
];

/** 单字 → emoji 动态兜底 */
const CHAR_EMOJI = {
  猪: '🐷', 猫: '🐱', 狗: '🐶', 熊: '🐻', 兔: '🐰', 鱼: '🐟', 鸟: '🐦', 龙: '🐉',
  球: '⚽', 花: '🌸', 星: '⭐', 糖: '🍬', 果: '🍎', 车: '🚗', 雷: '⚡', 火: '🔥',
  气: '🎈', 泡: '🎈', 蜂: '🐝', 蛙: '🐸', 鸭: '🦆', 鸡: '🐥', 猪: '🐷', 云: '☁️',
};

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
/**
 * 扫描全文，按最长匹配、从左到右去重
 * @param {string} text
 * @returns {{ entry: AssetEntry, alias: string, index: number }[]}
 */
export function scanTextForAssets(text) {
  if (!text?.trim()) return [];
  const hits = [];
  for (const [alias, { entry }] of aliasIndex) {
    let idx = text.indexOf(alias);
    while (idx !== -1) {
      hits.push({ entry, alias, index: idx, len: alias.length });
      idx = text.indexOf(alias, idx + 1);
    }
  }
  hits.sort((a, b) => a.index - b.index || b.len - a.len);

  const used = [];
  const out = [];
  for (const h of hits) {
    const end = h.index + h.len;
    const overlap = used.some(([s, e]) => !(end <= s || h.index >= e));
    if (overlap) continue;
    const dup = out.some((o) => o.entry.id === h.entry.id);
    if (dup) continue;
    used.push([h.index, end]);
    out.push(h);
  }
  return out;
}

/**
 * 词库没有时，按关键字生成动态素材（仍用 emoji 绘制）
 * @param {string} keyword
 * @returns {AssetEntry | null}
 */
export function createDynamicAsset(keyword) {
  const k = (keyword || '').trim().replace(/[的了吗啊呀]/g, '');
  if (!k || k.length > 12) return null;
  const hit = matchAsset(k);
  if (hit) return hit;

  let emoji = '✨';
  for (const ch of k) {
    if (CHAR_EMOJI[ch]) {
      emoji = CHAR_EMOJI[ch];
      break;
    }
  }
  if (k.includes('气球')) emoji = '🎈';
  if (k.includes('猪')) emoji = '🐷';

  const hue = [...k].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return {
    id: `dyn-${k}`,
    label: k,
    emoji,
    color: `hsl(${hue}, 70%, 55%)`,
    aliases: [k],
  };
}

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
