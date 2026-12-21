#!/usr/bin/env bash
set -euo pipefail

SOURCE_REPO="https://github.com/quran-ws/quran-svg.git"
SOURCE_COMMIT="ad3dfc17a2853635e3ed566ebce9f6d3cad8d478"
WORK_DIR="/tmp/noor-mushaf-source"

rm -rf "$WORK_DIR"
git clone --depth 1 --filter=blob:none --sparse "$SOURCE_REPO" "$WORK_DIR"
git -C "$WORK_DIR" fetch --depth 1 origin "$SOURCE_COMMIT"
git -C "$WORK_DIR" checkout --detach FETCH_HEAD
git -C "$WORK_DIR" sparse-checkout set \
  mushafs/hafs/kfqc/svg \
  mushafs/hafs/kfqc/json \
  mushafs/warsh/kfqc/svg \
  mushafs/warsh/kfqc/json

mkdir -p public/mushaf/hafs public/mushaf/warsh public/mushaf/licenses
cp -R "$WORK_DIR/mushafs/hafs/kfqc/svg" public/mushaf/hafs/
cp "$WORK_DIR/mushafs/hafs/kfqc/json/surah.json" public/mushaf/hafs/surah.json
cp -R "$WORK_DIR/mushafs/warsh/kfqc/svg" public/mushaf/warsh/
cp "$WORK_DIR/mushafs/warsh/kfqc/json/surah.json" public/mushaf/warsh/surah.json
git -C "$WORK_DIR" show HEAD:LICENSE > public/mushaf/licenses/LICENSE
mkdir -p public/mushaf/licenses/LICENSES
if git -C "$WORK_DIR" cat-file -e HEAD:LICENSES/CC-BY-4.0.txt 2>/dev/null; then
  git -C "$WORK_DIR" show HEAD:LICENSES/CC-BY-4.0.txt > public/mushaf/licenses/LICENSES/CC-BY-4.0.txt
fi
if git -C "$WORK_DIR" cat-file -e HEAD:NOTICE.md 2>/dev/null; then
  git -C "$WORK_DIR" show HEAD:NOTICE.md > public/mushaf/licenses/NOTICE.md
fi

HAFS_COUNT=$(find public/mushaf/hafs/svg -maxdepth 1 -regextype posix-extended -regex '.*/[0-9]{3}\.svg' | wc -l)
WARSH_COUNT=$(find public/mushaf/warsh/svg -maxdepth 1 -regextype posix-extended -regex '.*/[0-9]{3}\.svg' | wc -l)
if [ "$HAFS_COUNT" -ne 604 ] || [ "$WARSH_COUNT" -ne 604 ]; then
  echo "Expected 604 pages for Hafs and Warsh; got Hafs=$HAFS_COUNT Warsh=$WARSH_COUNT"
  exit 1
fi
for RIWAYA in hafs warsh; do
  for PAGE in $(seq -w 1 604); do
    FILE="public/mushaf/$RIWAYA/svg/$PAGE.svg"
    if [ ! -s "$FILE" ] || ! grep -q "<svg" "$FILE" || ! grep -q "ayahPolygon" "$FILE"; then
      echo "Invalid Mushaf page: $FILE"
      exit 1
    fi
  done
  INDEX="public/mushaf/$RIWAYA/surah.json"
  if [ "$(node -e "const d=require('./' + process.argv[1]);process.stdout.write(String(d.length))" "$INDEX")" -ne 114 ]; then
    echo "Invalid surah index for $RIWAYA"
    exit 1
  fi
done
echo "Bundled pinned KFQC Madinah page sets: Hafs=$HAFS_COUNT, Warsh=$WARSH_COUNT, source=$SOURCE_COMMIT"
du -sh public/mushaf
