#!/bin/bash
# 从 Twemoji 下载孕期大小对比图对应的水果/食物 SVG 矢量图标。
set -uo pipefail
cd "$(dirname "$0")/../assets/bump-foods-svg" || exit 1

while IFS=$'\t' read -r name code; do
  [ -z "$name" ] && continue
  if curl -s --max-time 15 -o "${name}.svg" \
    "https://raw.githubusercontent.com/twitter/twemoji/master/assets/svg/${code}.svg"; then
    echo "OK $name $(wc -c < "${name}.svg")"
  else
    echo "ERR $name"
  fi
done <<'EOF'
罂粟籽	1f331
芝麻	1f331
绿豆	1f331
蓝莓	1fad0
樱桃	1f352
橄榄	1f9c6
红枣	1f34e
无花果	1f34a
柠檬	1f34b
豌豆荚	1f331
橙子	1f34a
牛油果	1f951
洋葱	1f9c5
甜椒	1f336
芒果	1f963
香蕉	1f34c
石榴	1f34a
椰子	1f965
葡萄柚	1f34a
玉米	1f33d
花椰菜	1f957
生菜	1f96c
茄子	1f346
南瓜	1f383
白菜	1f96c
哈密瓜	1f348
菠萝	1f34d
蜜瓜	1f348
西瓜	1f349
小冬瓜	1f348
小南瓜	1f383
EOF
