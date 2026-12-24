# ヒーロー「weather（夏の天気図）」の組み込み（2026-12-24）

見本（テーマの外で作成、本人の承認済み）を、カスタマイザーで選べるヒーローにする。本番のトップは「record」のまま。

- [x] `HeroWeather.vue` と `hero/weather/`: 題字・太陽・2人を等圧線で囲み、明暗が切り替わると停滞前線が通って昼と夕方が入れ替わる（WebGL2、新しい依存なし）
- [x] 等圧線の計算は Worker で行う。使えない環境では画面側で計算する
- [x] 書体に「前線通」の3字を足す（`scene.css` の `unicode-range` も合わせる）。2人の影絵は「sand」と共用する
- [x] `main.ts`・`customizer.php`・`front.php` につなぎ、Hero Showcase ページを3つにする

## 確認したこと

- 画面幅 1920 / 1440 / 1100 / 1024 / 820 / 390 / 360 / 844（横向き）の昼夕。操作は Chromium・WebKit・Firefox
- 前線、外からの切り替え、途中での逆操作、連打、キーボード、動きを減らす設定、画面の外での切り替え
- WebGL2 なし、Worker なし、途中で WebGL が取り上げられて戻ったとき、canvas の読み取りを妨げる設定（Firefox の指紋対策）
- ヘッダー5種類、下位メニュー、メニュー12項目、長いサイト名とキャッチフレーズ
- 漢字の束（435KB）を読み込まないこと。「record」「sand」のトップが変わらないこと（12画面を画像で比較）

# ヒーロー「sand（砂に書いた題字）」の組み込み（2026-12-24）

見本（テーマの外で作成、本人の承認済み）を、カスタマイザーで選べるヒーローにする。本番のトップは「record」のまま。

- [x] `HeroSand.vue` と `hero/sand/`: 題字を砂に彫り、明暗が切り替わると波が寄せて昼と夕方が入れ替わる（WebGL、新しい依存なし）
- [x] 透明ヘッダーと書体の決まりを `hero/scene.css`・`hero/useHeroScene.ts` にまとめ、「record」と共用する
- [x] 絵（`sand-day.webp` / `sand-evening.webp` / `sand-couple.webp`）を置き、書体に「波寄夕方」の4字を足す
- [x] `main.ts`・`customizer.php`・`front.php` につなぐ
- [x] Hero Showcase ページを「record」と「sand」の2つにする。古い11種類はカスタマイザーに残る

## 確認したこと

- 画面幅 1920 / 1440 / 1100 / 1024 / 820 / 390 / 844（横向き）の昼夜。Chromium・WebKit・Firefox
- 浮き輪、ヘッダーの切り替え、波の途中での逆操作、キーボード、動きを減らす設定、WebGL なし、画面の外での切り替え
- ヘッダー5種類、メニューの開閉、長いサイト名とキャッチフレーズ
- 「record」のトップが変わらないこと（変更前後の10画面を画像で比較）

# ヒーロー「record（レコードの帯）」の組み込み（2026-12-23）

見本（テーマの外で作成、本人の承認済み）を、カスタマイザーで選べるヒーローにする。

- [x] `HeroRecord.vue`: 昼夜の面を `html.dark` に連動させ、切り替わるときに裏返す
- [x] 絵（`record-day.webp` / `record-night.webp`）と書体（Zen Kaku Gothic New、OFL）を置く
- [x] `main.ts`・`customizer.php`・`front.php` につなぐ
- [x] `nav-control.js`: `cielos:set-theme` で外から明暗を切り替えられるようにする
- [x] Definitive のライト用の背景を `record-day.webp` に差し替える
- [x] Hero Showcase ページを新作だけにする（下の「sand」と一緒に入れた）

## 確認したこと

- 画面幅 1440 / 1024 / 820 / 390 / 360 / 844（横向き）の昼夜。横スクロールとはみ出しなし
- 裏返しボタン、ヘッダーの切り替え、OS の設定変更、回転中の逆操作、再読み込み、動きを減らす設定
- ヘッダー5種類、管理バー、長いサイト名とキャッチフレーズ、メニュー12項目
- ほかのヒーロー（definitive / minimal-zen / aurora-wave）が今までどおり出ること
