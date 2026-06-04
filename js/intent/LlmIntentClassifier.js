import { getApiKey, LLM_CONFIG } from '../config/api.js';
import { parseIntentJson } from './IntentSchema.js';

const SYSTEM_PROMPT = `你是少儿游戏创意意图分类器。先识别「玩法动词」，再填槽位。

【动词 → 模板】
- 打/射击/消灭 → SHOOT（例：奥特曼打怪兽 → player奥特曼, enemy怪兽）
- 跑/开(车)/飞/躲/赛车 → RUN（例：小猪开汽车 → player小猪，不是接金币）
- 接/捡/收集/吃(食物) → CATCH（例：小熊接苹果 → player小熊, target苹果）
- 喂/养/点 → CLICK（例：喂小猫吃鱼 → player小猫, target鱼）

【槽位规则 A+动词+B】
- SHOOT: player=A, enemy=B, target=子弹
- RUN: player=A（开汽车时 A=小猪，汽车是道具不是 CATCH 的得分物）
- CATCH: player=A, target=B
- CLICK: player=被喂的宠物, target=食物

【默认仅在孩子没提到时用】CATCH小熊/苹果/炸弹；RUN小车/金币/路障；SHOOT炮台/子弹/怪兽；CLICK小猫/小鱼/炸弹

player/target/enemy/background 必须来自原文具体名词。只输出 JSON：

你必须只输出一个 JSON 对象，不要 markdown，不要解释，字段如下：
{
  "template": "CATCH" | "RUN" | "SHOOT" | "CLICK",
  "gameTitle": "孩子话语提炼出的酷炫游戏名字",
  "player": "主角关键词",
  "target": "得分点或子弹关键词",
  "enemy": "障碍物或敌人关键词",
  "background": "背景环境关键词"
}`;

export class LlmIntentClassifier {
  /**
   * @param {string} childSpeech
   */
  async classify(childSpeech) {
    const apiKey = getApiKey();
    if (!apiKey) {
      throw new Error('NO_API_KEY');
    }

    const res = await fetch(LLM_CONFIG.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: LLM_CONFIG.model,
        temperature: LLM_CONFIG.temperature,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: childSpeech },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`LLM ${res.status}: ${errText.slice(0, 120)}`);
    }

    const body = await res.json();
    const content = body?.choices?.[0]?.message?.content;
    if (!content) throw new Error('LLM 返回为空');
    return parseIntentJson(content);
  }
}
