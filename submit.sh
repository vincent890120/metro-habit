#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")"

if [[ $# -gt 0 ]]; then
  message="$*"
else
  read -r -p "请输入本次提交说明: " message
fi

if [[ -z "${message//[[:space:]]/}" ]]; then
  echo "提交说明不能为空。"
  exit 1
fi

git add -A

if git diff --cached --quiet; then
  echo "没有需要提交的改动。"
  exit 0
fi

echo "即将提交以下改动："
git status --short

git commit -m "$message"
git push

echo "提交并推送完成。"
