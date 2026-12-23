# ヒーロー「record（レコードの帯）」の組み込み（2026-12-23）

見本（テーマの外で作成、本人の承認済み）を、カスタマイザーで選べるヒーローにする。

- [x] `HeroRecord.vue`: 昼夜の面を `html.dark` に連動させ、切り替わるときに裏返す
- [x] 絵（`record-day.webp` / `record-night.webp`）と書体（Zen Kaku Gothic New、OFL）を置く
- [x] `main.ts`・`customizer.php`・`front.php` につなぐ
- [x] `nav-control.js`: `cielos:set-theme` で外から明暗を切り替えられるようにする
- [x] Definitive のライト用の背景を `record-day.webp` に差し替える
- [ ] Hero Showcase ページを新作だけにする（`feat/hero-showcase-record` で保留。2〜3枚そろってから本番へ）

## 確認したこと

- 画面幅 1440 / 1024 / 820 / 390 / 360 / 844（横向き）の昼夜。横スクロールとはみ出しなし
- 裏返しボタン、ヘッダーの切り替え、OS の設定変更、回転中の逆操作、再読み込み、動きを減らす設定
- ヘッダー5種類、管理バー、長いサイト名とキャッチフレーズ、メニュー12項目
- ほかのヒーロー（definitive / minimal-zen / aurora-wave）が今までどおり出ること
