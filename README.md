# Cielos

<p align="center">
  <!-- License -->
  <a href="LICENSE">
    <img src="https://img.shields.io/github/license/annrie/cielos.svg" alt="License">
  </a>
  <!-- Stars -->
  <a href="https://github.com/annrie/cielos/stargazers">
    <img src="https://img.shields.io/github/stars/annrie/cielos.svg" alt="Stars">
  </a>
  <!-- Last commit -->
  <a href="https://github.com/annrie/cielos/commits">
    <img src="https://img.shields.io/github/last-commit/annrie/cielos.svg" alt="Last commit">
  </a>
  <!-- Latest release -->
  <a href="https://github.com/annrie/cielos/releases/latest">
    <img src="https://img.shields.io/github/v/release/annrie/cielos.svg" alt="Latest release">
  </a>
  <!-- Downloads -->
  <a href="https://github.com/annrie/cielos/releases">
    <img src="https://img.shields.io/github/downloads/annrie/cielos/total.svg" alt="Downloads">
  </a>
</p>

<p align="center">
  <a href="https://cielos.phantomoon.com/"><img src="docs/images/top-day.webp" width="49%" alt="cielos のトップページ、昼の面。レコードのジャケットに見立てた夏の海と、並んで座る2人 / The cielos front page, day side: a summer sea on a record sleeve, with a couple sitting on the beach"></a>
  <a href="https://cielos.phantomoon.com/"><img src="docs/images/top-night.webp" width="49%" alt="cielos のトップページ、夜の面。ジャケットを裏返すと、海が夕日に変わる / The cielos front page, night side: flip the sleeve and the sea turns to sunset"></a>
</p>

<p align="center">
  トップページの昼の面と夜の面。レコードを裏返すと切り替わります。ほかのトップの見本は <a href="https://cielos.phantomoon.com/hero-showcase/">Hero Showcase</a> にあります。<br>
  The front page, day side and night side. Flip the record to switch. More front-page designs are in the <a href="https://cielos.phantomoon.com/hero-showcase/">Hero Showcase</a>.
</p>

ビルド済みのテーマ zip は [Releases](https://github.com/annrie/cielos/releases/latest) からダウンロードできます。WordPress の「外観 → テーマ → 新規追加 → テーマのアップロード」からそのまま入れられます。

A production-built theme zip is available from [Releases](https://github.com/annrie/cielos/releases/latest). Upload it via Appearance → Themes → Add New → Upload Theme.

説明文・正規 URL・OGP などの SEO のタグと、独自ブロック（Uno テーマ見出しなど）は、テーマに入っていません。どちらもプラグイン [Cielos Companion](https://github.com/annrie/cielos-companion) にあります。SEO のタグだけなら、お使いの SEO プラグインでも構いません。v1.0.49 以前から更新するときは、**先に Cielos Companion の 1.1.0 以上を有効にし、「外観 → カスタマイズ → サイト基本情報」で共有用の画像を選んでから、テーマを更新**します。画像を選ばないと、アイキャッチの無いページでは共有用の画像のタグが出ません。

SEO tags (meta description, canonical URL, Open Graph) and the custom blocks are not part of the theme. Both are in the [Cielos Companion](https://github.com/annrie/cielos-companion) plugin. For the SEO tags alone, any SEO plugin will do. When updating from v1.0.49 or older, **activate Cielos Companion 1.1.0 or later first, choose a share image under Appearance → Customize → Site Identity, then update the theme**. Without a share image, pages without a featured image get no image tags.

解説記事があります。

- [cielos のトップページを、自分の店や会社のものにする](https://cielos.phantomoon.com/cielos-hero-customize/): 名前とボタンの変え方、絵の選び方。コードは書きません
- [cielos に自分のヒーローを足す](https://cielos.phantomoon.com/cielos-custom-hero/): 開発者向け

Guides (in Japanese):

- [Make the cielos front page your own](https://cielos.phantomoon.com/cielos-hero-customize/): change the name and buttons and pick a hero, without writing code
- [Add your own hero to cielos](https://cielos.phantomoon.com/cielos-custom-hero/): for developers

Modern WordPress theme built with Vite, Vue 3, UnoCSS, and TypeScript.

モダンなフロントエンド技術を活用した WordPress テーマです。Vite、UnoCSS、Vue 3、TypeScript を組み合わせ、高速な開発体験と優れたパフォーマンスを実現します。

> [English](#english) is available below.

## 特徴

- **Vite** によるHMR対応の高速開発環境
- **UnoCSS** (Wind4 プリセット) のユーティリティベースなスタイリング基盤
- **Vue 3** (Composition API) によるインタラクティブなUIコンポーネント
- **TypeScript** による型安全な開発
- **WordPress のブロックエディタ** に対応。見出しの装飾を27種類用意
- **theme.json** (v3) によるフルサイトエディタ対応
- **Noto Sans JP** を含む日本語最適化タイポグラフィ
- **レスポンシブデザイン** & **アクセシビリティ対応**
- **Anime.js** & **Animate.css** によるアニメーション
- **Iconify** による豊富なアイコンセット

ウィジェットは、[Cocoon](https://wp-cocoon.com) を参考にしています。

## 必要環境

| ツール | バージョン |
|--------|-----------|
| WordPress | 6.0 以上 |
| PHP | 8.0 以上 |
| Node.js | 20.19 以上（22 系は 22.12 以上） |
| pnpm | 10.5 以上（11.28 で確認） |

## インストール

```bash
# テーマディレクトリに移動
cd wp-content/themes/cielos

# 依存パッケージをインストール
pnpm install
```

## 開発

HMR を使うには、`wp-config.php` で `WP_ENVIRONMENT_TYPE` を `local` か `development` にしておきます（Local で作ったサイトは、はじめから `local` です）。設定が無いと本番とみなされ、`pnpm dev` を動かしてもビルド済みの `dist/` が読まれます。

```php
define( 'WP_ENVIRONMENT_TYPE', 'development' );
```

```bash
# 開発サーバーを起動 (HMR有効)
pnpm dev

# 本番用にビルド
pnpm build

# ビルドをプレビュー
pnpm serve

# ESLint でコードチェック
pnpm lint

# ESLint で自動修正
pnpm lint:fix
```

## リリース

```bash
# パッチバージョンリリース
pnpm release:patch

# マイナーバージョンリリース
pnpm release:minor

# メジャーバージョンリリース
pnpm release:major

# テーマを zip にアーカイブ
pnpm archive
```

## ディレクトリ構成

```
cielos/
├── src/                    # フロントエンドソース
│   ├── assets/             # 画像・フォント等のアセット
│   ├── components/         # Vue コンポーネント
│   ├── main.ts             # エントリーポイント
│   └── App.vue             # ルートコンポーネント
├── preflight/              # UnoCSS プリフライトスタイル
├── shortcuts/              # UnoCSS ショートカット定義
├── template-parts/         # テンプレートパーツ
├── page-templates/         # ページテンプレート
├── library/                # テーマライブラリ
├── languages/              # 翻訳ファイル
├── dist/                   # ビルド出力 (自動生成)
├── public/                 # 静的ファイル
├── uno.config.ts           # UnoCSS 設定
├── vite.config.ts          # Vite 設定
├── theme.json              # WordPress テーマ設定 (v3)
├── style.css               # テーマメタデータ
└── functions.php           # テーマ関数
```

## ページテンプレート

| テンプレート | 説明 |
|-------------|------|
| `front.php` | フロントページ |
| `page-full-width.php` | 全幅レイアウト |
| `page-hero-showcase.php` | ヒーローショーケース |
| `page-sidebar-left.php` | 左サイドバー |
| `page-sidebar-right.php` | 右サイドバー |
| `kitchen-sink.php` | スタイル一覧 |

## テーマカラー

| 名前 | カラーコード | 用途 |
|------|------------|------|
| Primary | `#0ea5e9` | メインカラー |
| Accent | `#f59e0b` | アクセントカラー |
| Success | `#22c55e` | 成功 |
| Danger | `#ef4444` | エラー |
| Warning | `#f59e0b` | 警告 |

## ライセンス

[GPL-2.0-or-later](LICENSE)

## 作者

[annrie](https://github.com/annrie)

---

<a id="english"></a>

# Cielos (English)

A modern WordPress theme powered by Vite, UnoCSS, Vue 3, and TypeScript. Combines cutting-edge frontend tooling with WordPress for fast development and excellent performance.

## Features

- **Vite** - Lightning-fast HMR development server
- **UnoCSS** (Wind4 preset) - Utility-first styling foundation
- **Vue 3** (Composition API) - Interactive UI components
- **TypeScript** - Type-safe development
- **WordPress block editor** support, with 27 heading styles
- **theme.json** (v3) - Full Site Editing compatible
- **Japanese-optimized typography** with Noto Sans JP
- **Responsive design** & **accessibility support**
- **Anime.js** & **Animate.css** animations
- **Iconify** icon sets

The widgets are modeled on [Cocoon](https://wp-cocoon.com).

## Requirements

| Tool | Version |
|------|---------|
| WordPress | 6.0+ |
| PHP | 8.0+ |
| Node.js | 20.19+ (22.12+ on the 22.x line) |
| pnpm | 10.5+ (tested with 11.28) |

## Getting Started

```bash
cd wp-content/themes/cielos
pnpm install
```

## Development

To use HMR, set `WP_ENVIRONMENT_TYPE` to `local` or `development` in `wp-config.php` (sites created with Local are already set to `local`). Without it, the site is treated as production and loads the built files in `dist/` even while `pnpm dev` is running.

```php
define( 'WP_ENVIRONMENT_TYPE', 'development' );
```

```bash
# Start dev server with HMR
pnpm dev

# Production build
pnpm build

# Preview build
pnpm serve

# Lint
pnpm lint

# Lint with auto-fix
pnpm lint:fix
```

## Directory Structure

```
cielos/
├── src/                    # Frontend source
│   ├── assets/             # Images, fonts, etc.
│   ├── components/         # Vue components
│   ├── main.ts             # Entry point
│   └── App.vue             # Root component
├── preflight/              # UnoCSS preflight styles
├── shortcuts/              # UnoCSS shortcut definitions
├── template-parts/         # Template parts
├── page-templates/         # Page templates
├── dist/                   # Build output (auto-generated)
├── uno.config.ts           # UnoCSS config
├── vite.config.ts          # Vite config
├── theme.json              # WordPress theme config (v3)
└── functions.php           # Theme functions
```

## License

[GPL-2.0-or-later](LICENSE)

## Author

[annrie](https://github.com/annrie)
