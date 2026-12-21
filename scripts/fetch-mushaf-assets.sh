#!/usr/bin/env bash
set -euo pipefail

SOURCE_REPO="https://github.com/AhmedAbuelenin/quran-svg-with-aya-clickable-layer.git"
WORK_DIR="/tmp/noor-mushaf-source"

rm -rf "$WORK_DIR"
git clone --depth 1 --filter=blob:none --sparse "$SOURCE_REPO" "$WORK_DIR"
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
if git -C "$WORK_DIR" cat-file -e HEAD:NOTICE.md 2>/dev/null; then
  git -C "$WORK_DIR" show HEAD:NOTICE.md > public/mushaf/licenses/NOTICE.md
fi

HAFS_COUNT=$(find public/mushaf/hafs/svg -maxdepth 1 -regextype posix-extended -regex '.*/[0-9]{3}\.svg' | wc -l)
WARSH_COUNT=$(find public/mushaf/warsh/svg -maxdepth 1 -regextype posix-extended -regex '.*/[0-9]{3}\.svg' | wc -l)
if [ "$HAFS_COUNT" -ne 604 ] || [ "$WARSH_COUNT" -ne 604 ]; then
  echo "Expected 604 pages for Hafs and Warsh; got Hafs=$HAFS_COUNT Warsh=$WARSH_COUNT"
  exit 1
fi
echo "Bundled verified Madinah page sets: Hafs=$HAFS_COUNT, Warsh=$WARSH_COUNT"
du -sh public/mushaf
