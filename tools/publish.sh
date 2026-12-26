#!/bin/bash
# 確認して公開する。使い方：
#   tools/publish.sh "変えた内容"              全部の画面を確認してから公開
#   tools/publish.sh "変えた内容" room bank    その画面だけ確認して公開（小さな変更）
#   tools/publish.sh "変えた内容" --none       確認しないで公開（説明書だけの変更）
#   --dry  公開の手前で止める
set -euo pipefail; cd "$(dirname "$0")/.."
msg="${1:?変えた内容を書いてください}"; shift; dry=0; a=(); for x in "$@"; do [ "$x" = --dry ] && dry=1 || a+=("$x"); done
git fetch -q origin main
[ "$(git rev-list --count HEAD..origin/main)" = 0 ] || { echo "GitHubのほうが新しい。先に git pull --rebase をする"; exit 1; }
for f in $(git diff --name-only HEAD -- '*.js'; git ls-files -o --exclude-standard -- '*.js'); do [ -f "$f" ] && node --check "$f"; done
[ "${a[0]:-}" = --none ] || python3 tools/check.py "${a[@]}"
m=$(git diff --name-only HEAD -- data.js make.js bank.js); [ -z "$m" ] || echo "お金に関わるファイルを変えた：" $m "→ 収支への影響を先生に報告する"
[ $dry = 0 ] || { echo "ここまで（公開していない）"; exit 0; }
if [ -n "$(git diff --name-only HEAD -- '*.js' index.html; git ls-files -o --exclude-standard -- '*.js')" ]; then sed -i -E "s/\?v=[0-9]+/?v=$(TZ=Asia/Tokyo date +%m%d%H%M)/g" index.html; fi
git add -A; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "$msg"; git push -q origin HEAD:main
echo "公開した：$(git log -1 --format='%h %s')"; echo "ページに出るまで数分、長いと10分ほどかかる。待たずに報告してよい"
