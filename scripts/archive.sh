#!/bin/bash
# 本番用テーマアーカイブ作成スクリプト

set -e

# 変数設定
THEME_DIR="$(cd "$(dirname "$0")/.." && pwd)"
THEME_NAME="cielos"
DATE=$(date +%Y%m%d)
ARCHIVE_DIR="${THEME_DIR}/packaged"
ARCHIVE_NAME="${THEME_NAME}-${DATE}.zip"
TEMP_DIR="${ARCHIVE_DIR}/.temp-${THEME_NAME}"

# 色付きログ
log_info() { echo -e "\033[1;34m[INFO]\033[0m $1"; }
log_success() { echo -e "\033[1;32m[SUCCESS]\033[0m $1"; }
log_error() { echo -e "\033[1;31m[ERROR]\033[0m $1"; }

# 部品の文と PHP の一覧が食い違っていたら、set -e で止める
node "${THEME_DIR}/scripts/check-words.mjs"

# packaged ディレクトリを作成
log_info "packaged ディレクトリを準備中..."
mkdir -p "${ARCHIVE_DIR}"

# 一時ディレクトリをクリーンアップ
rm -rf "${TEMP_DIR}"
mkdir -p "${TEMP_DIR}/${THEME_NAME}"

# 本番用ファイルをコピー
log_info "本番用ファイルをコピー中..."

# PHP ファイル（ルート）
cp "${THEME_DIR}"/*.php "${TEMP_DIR}/${THEME_NAME}/" 2>/dev/null || true

# style.css（テーマ情報）
cp "${THEME_DIR}/style.css" "${TEMP_DIR}/${THEME_NAME}/" 2>/dev/null || true

# readme.txt（WordPress.org の必須ファイル。無ければ set -e で止める）
cp "${THEME_DIR}/readme.txt" "${TEMP_DIR}/${THEME_NAME}/"

# LICENSE（GPL の全文。無ければ set -e で止める）
cp "${THEME_DIR}/LICENSE" "${TEMP_DIR}/${THEME_NAME}/"

# theme.json（グローバルスタイル・レイアウト設定。無いと本番だけ見た目がローカルとずれる）
# 必須ファイルなので || true で握りつぶさず、無ければ set -e で止める
cp "${THEME_DIR}/theme.json" "${TEMP_DIR}/${THEME_NAME}/"

# screenshot.png（あれば）
cp "${THEME_DIR}/screenshot.png" "${TEMP_DIR}/${THEME_NAME}/" 2>/dev/null || true

# nav-control.js（ルートのJS）
cp "${THEME_DIR}/nav-control.js" "${TEMP_DIR}/${THEME_NAME}/" 2>/dev/null || true

# dist/（ビルド成果物）
if [ -d "${THEME_DIR}/dist" ]; then
  cp -R "${THEME_DIR}/dist" "${TEMP_DIR}/${THEME_NAME}/"
  log_info "  - dist/ をコピー"
fi

# library/（PHP モジュール）
if [ -d "${THEME_DIR}/library" ]; then
  cp -R "${THEME_DIR}/library" "${TEMP_DIR}/${THEME_NAME}/"
  rm "${TEMP_DIR}/${THEME_NAME}/library/vite-dev.php" # 開発サーバーを探す処理。配布物には要らない
  log_info "  - library/ をコピー"
fi

# languages/（翻訳ファイル）
if [ -d "${THEME_DIR}/languages" ]; then
  cp -R "${THEME_DIR}/languages" "${TEMP_DIR}/${THEME_NAME}/"
  log_info "  - languages/ をコピー"
fi

# template-parts/（テンプレートパーツ）
if [ -d "${THEME_DIR}/template-parts" ]; then
  cp -R "${THEME_DIR}/template-parts" "${TEMP_DIR}/${THEME_NAME}/"
  log_info "  - template-parts/ をコピー"
fi

# page-templates/（ページテンプレート）
if [ -d "${THEME_DIR}/page-templates" ]; then
  cp -R "${THEME_DIR}/page-templates" "${TEMP_DIR}/${THEME_NAME}/"
  log_info "  - page-templates/ をコピー"
fi

# src/（ソースファイル）
if [ -d "${THEME_DIR}/src" ]; then
  cp -R "${THEME_DIR}/src" "${TEMP_DIR}/${THEME_NAME}/"
  log_info "  - src/ をコピー"
fi

# dist/ の元のファイルとビルドの設定（WordPress.org は、圧縮したファイルの元も求める。無ければ set -e で止める）
for name in preflight shortcuts package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json tsconfig.node.json vite.config.ts uno.config.ts; do
  cp -R "${THEME_DIR}/${name}" "${TEMP_DIR}/${THEME_NAME}/"
done
log_info "  - ビルドの設定と preflight/・shortcuts/ をコピー"

# public/（静的アセット）
if [ -d "${THEME_DIR}/public" ]; then
  cp -R "${THEME_DIR}/public" "${TEMP_DIR}/${THEME_NAME}/"
  log_info "  - public/ をコピー"
fi

# 不要ファイルを削除（念のため）
find "${TEMP_DIR}" -name ".DS_Store" -delete 2>/dev/null || true
find "${TEMP_DIR}" -name "*.map" -delete 2>/dev/null || true

# WordPress.org は隠しファイルを受け付けない
HIDDEN=$(find "${TEMP_DIR}/${THEME_NAME}" -name ".*")
if [ -n "${HIDDEN}" ]; then
  log_error "隠しファイルが入っています:"
  echo "${HIDDEN}"
  exit 1
fi

# ZIP作成
log_info "ZIP アーカイブを作成中..."
cd "${TEMP_DIR}"
# zip -r は既存アーカイブに追記するので、同日2回目だと前回ビルドの古いアセットが残る
rm -f "${ARCHIVE_DIR}/${ARCHIVE_NAME}"
zip -rq "${ARCHIVE_DIR}/${ARCHIVE_NAME}" "${THEME_NAME}"

# 一時ディレクトリをクリーンアップ
rm -rf "${TEMP_DIR}"

# 結果表示
log_success "アーカイブ作成完了！"
echo ""
echo "  📦 ${ARCHIVE_DIR}/${ARCHIVE_NAME}"
echo ""

# ファイルサイズ表示
SIZE=$(du -h "${ARCHIVE_DIR}/${ARCHIVE_NAME}" | cut -f1)
echo "  サイズ: ${SIZE}"
echo ""

# 内容確認
echo "  含まれるファイル:"
unzip -l "${ARCHIVE_DIR}/${ARCHIVE_NAME}" | tail -1
