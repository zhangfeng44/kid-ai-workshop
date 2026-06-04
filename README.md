# 少儿 AI 游戏魔法工坊

单页应用：语音/文字创意 → **意图分类 (gpt-4o-mini 或本地规则)** → 四类 Canvas 模板 → 换皮开玩。

## 本地运行

```bash
cd "/Users/zhangfeng/Desktop/kid AI"
python3 -m http.server 3456
```

打开 http://localhost:3456

## 推送到 GitHub

本地已完成 `git init` 与首次提交。本机未安装 GitHub CLI，请按下面 **3 步** 完成推送（只需做一次 SSH 配置）：

1. **添加 SSH 公钥**  
   打开 https://github.com/settings/ssh/new ，将下面命令输出的整行粘贴到 Key 框：

   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```

2. **在 GitHub 新建空仓库**（不要勾选 README）  
   https://github.com/new?name=kid-ai-workshop

3. **一键推送**（把 `你的用户名` 换成 GitHub 登录名）：

   ```bash
   cd "/Users/zhangfeng/Desktop/kid AI"
   bash scripts/github-publish.sh 你的用户名 kid-ai-workshop
   ```

推送成功后访问：`https://github.com/你的用户名/kid-ai-workshop`

## 意图分类 JSON（大模型严格输出）

```json
{
  "template": "CATCH | RUN | SHOOT | CLICK",
  "gameTitle": "酷炫游戏名",
  "player": "主角关键词",
  "target": "得分点或子弹",
  "enemy": "障碍或敌人",
  "background": "背景环境"
}
```

## 模板路由

| template | 触发词示例 | 玩法 |
|----------|------------|------|
| CATCH | 接住、收集、捡起 | 底部篮子接掉落物 |
| RUN | 跑、赛车、冲刺、躲 | 跳跃跑酷吃金币 |
| SHOOT | 打、射击、保卫 | 炮台发射打怪兽 |
| CLICK | 喂、养宠物、点 | 点击小鱼喂养宠物 |

## 配置 OpenAI

在创作面板填写 **API Key**（仅存 `localStorage`）。有密钥时调用 `gpt-4o-mini` + `response_format: json_object`；无密钥或失败时走 `LocalIntentClassifier` 关键词打分。

## 核心模块

```
js/intent/IntentClassifier.js   # LLM + 本地兜底
js/intent/TemplateRouter.js      # 模板元数据与提示文案
js/assets/SkinMatcher.js          # 关键词 → 素材换皮
js/game/GameOrchestrator.js       # 按 template 切换引擎
js/app/WorkshopController.js      # 隐藏创作区、启动游戏
```

## 体验话术示例

- `我要太空猫接小鱼，躲避火星石头` → **CATCH**
- `开赛车在公路上跑，躲路障捡金币` → **RUN**
- `用炮台射击消灭怪兽保卫城堡` → **SHOOT**
- `喂小猫吃小鱼，不要点到炸弹` → **CLICK**
