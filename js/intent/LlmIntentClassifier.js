import { getApiKey, LLM_CONFIG } from '../config/api.js';
import { parseIntentJson } from './IntentSchema.js';

const SYSTEM_PROMPT = `你是少儿游戏创意意图分类器。根据孩子的口述/文字，判断最适合的游戏模板，并提取换皮关键词。

【四类模板 — 只能选其一】
- CATCH：接住、掉落、收集、捡起、篮子里接东西
- RUN：跑、飞、赛车、躲避障碍、冲刺、跑酷
- SHOOT：打、开枪、保卫、射击、魔法消灭、炮台
- CLICK：喂、点碎、消除、养宠物、点击喂养

【默认元素参考 — 仅当孩子没提到具体事物时才用】
CATCH: 小熊 / 苹果 / 炸弹
RUN: 小车 / 金币 / 路障
SHOOT: 主角用孩子说的角色（如小猪），enemy 用被打的物体（如气球），target 用子弹/箭
CLICK: 小猫 / 小鱼 / 炸弹

【重要】player、target、enemy、background 必须从原文提取具体中文名词。
例：「小猪打气球」→ template:SHOOT, player:小猪, enemy:气球, target:子弹, gameTitle:小猪打气球大作战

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
