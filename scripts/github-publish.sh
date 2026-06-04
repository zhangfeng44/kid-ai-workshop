#!/usr/bin/env bash
# 将本地仓库推送到 GitHub（需先添加 SSH 公钥并创建空仓库）
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

GITHUB_USER="${1:-}"
REPO_NAME="${2:-kid-ai-workshop}"

if [[ -z "$GITHUB_USER" ]]; then
  echo "用法: bash scripts/github-publish.sh <你的GitHub用户名> [仓库名]"
  echo "示例: bash scripts/github-publish.sh zhangfeng kid-ai-workshop"
  exit 1
fi

PUBKEY_FILE="${HOME}/.ssh/id_ed25519.pub"
if [[ ! -f "$PUBKEY_FILE" ]]; then
  echo "未找到 SSH 公钥，正在生成…"
  mkdir -p "${HOME}/.ssh" && chmod 700 "${HOME}/.ssh"
  ssh-keygen -t ed25519 -N "" -f "${HOME}/.ssh/id_ed25519" -C "kid-ai-workshop" -q
  chmod 600 "${HOME}/.ssh/id_ed25519"
fi

ssh-keyscan -t ed25519 github.com >> "${HOME}/.ssh/known_hosts" 2>/dev/null || true

echo ""
echo "========== 第 1 步：添加 SSH 公钥到 GitHub（只需做一次）=========="
echo "打开: https://github.com/settings/ssh/new"
echo "Title 随意，Key 粘贴下面整行："
echo ""
cat "$PUBKEY_FILE"
echo ""
echo "========== 第 2 步：在 GitHub 创建空仓库 =========="
echo "打开: https://github.com/new?name=${REPO_NAME}&description=少儿+AI+游戏创作工坊+Demo"
echo "不要勾选「Add a README」；创建后回到终端按回车继续…"
read -r -p "已在 GitHub 创建仓库 ${GITHUB_USER}/${REPO_NAME} ？(回车继续) " _

REMOTE="git@github.com:${GITHUB_USER}/${REPO_NAME}.git"
if git remote get-url origin &>/dev/null; then
  git remote set-url origin "$REMOTE"
else
  git remote add origin "$REMOTE"
fi

echo "正在推送到 ${REMOTE} …"
git branch -M main
git push -u origin main

echo ""
echo "完成！仓库地址:"
echo "  https://github.com/${GITHUB_USER}/${REPO_NAME}"
echo ""
echo "可选 GitHub Pages: 仓库 Settings → Pages → Branch: main / root"
