# Cielos テーマ完全ガイド — セットアップとカスタマイズ

Vite + UnoCSS + Vue 3 + TypeScript で構築されたモダン WordPress テーマ「Cielos」の導入とカスタマイズを、テーマ開発経験者向けに解説します。

---

## 目次

1. [はじめに](#はじめに)
2. [セットアップ](#セットアップ)
3. [テーマのカスタマイズ](#テーマのカスタマイズ)
4. [見出しの装飾と独自ブロック](#見出しの装飾と独自ブロック)
5. [まとめ](#まとめ)

---

## はじめに

### Cielos とは

Cielos は、従来の WordPress テーマ開発のワークフローを一新するモダンテーマです。

| 技術 | 役割 |
|------|------|
| **Vite** | ビルドツール・HMR 開発サーバー |
| **UnoCSS** (Wind4) | ユーティリティファースト CSS エンジン |
| **Vue 3** (Composition API) | インタラクティブ UI コンポーネント |
| **TypeScript** | 型安全な開発 |
| **theme.json v3** | WordPress フルサイトエディタ対応 |

### 前提条件

| ツール | バージョン |
|--------|-----------|
| WordPress | 6.0 以上 |
| PHP | 8.0 以上 |
| Node.js | 18 以上 |
| pnpm | 8 以上 |

WordPress のテーマ開発経験があることを前提に進めます。

---

## セットアップ

### 1. テーマのインストール

```bash
cd wp-content/themes/
git clone https://github.com/annrie/cielos.git
cd cielos
pnpm install
```

### 2. 開発環境の起動

```bash
pnpm dev
```

これにより Vite 開発サーバーがポート `5173` で起動します。WordPress 側で `WP_ENVIRONMENT_TYPE` を `local` か `development` に設定しておく必要があります（Local で作ったサイトは、はじめから `local` です）。

```php
// wp-config.php
define('WP_ENVIRONMENT_TYPE', 'development');
```

### 3. Vite と WordPress の連携の仕組み

Cielos の最大の特徴は、Vite を WordPress と直接統合している点です。`library/vite.php` で以下のように切り替えています。

```
開発時: 127.0.0.1:5173 への接続を検知 → HMR モード
本番時: dist/manifest.json からビルド済みアセットを読み込み
```

具体的には `cielos_is_vite_dev()` 関数が開発サーバーの起動状態を検出します。

```php
// library/vite-dev.php（配布する zip には入らない）
function cielos_is_vite_dev() {
    if ( ! in_array( wp_get_environment_type(), array( 'local', 'development' ), true ) ) {
        return false;
    }
    $server = @fsockopen( '127.0.0.1', 5173, $errno, $errstr, 0.15 );
    if ( ! $server ) {
        return false;
    }
    fclose( $server );
    return true;
}
```

開発モードでは `@vite/client` と `src/main.ts` が直接読み込まれ、CSS や Vue コンポーネントの変更が即座にブラウザに反映されます。

### 4. エントリーポイント構成

エントリーポイントは `src/main.ts` の1つで、すべてのページで読み込まれます。

`main.ts` は Vue アプリの初期化、各種コンポーネントのマウント、UnoCSS や Animate.css の読み込みを担当します。CSS は読み込んだ順に並び、後のものが優先されます。

### 5. 本番ビルドとデプロイ

```bash
pnpm build
```

ビルド成果物は `dist/` ディレクトリに出力されます。Vite のマニフェスト (`dist/manifest.json`) をもとに、`library/vite.php` が適切な JS/CSS ファイルを `wp_enqueue_script` / `wp_enqueue_style` で読み込みます。

テーマを配布する場合：

```bash
pnpm archive    # ビルド後に zip アーカイブを作成
```

---

## テーマのカスタマイズ

### theme.json によるグローバル設定

Cielos は `theme.json` v3 を使用し、WordPress のフルサイトエディタと連携しています。

#### カラーパレット

```jsonc
// theme.json (抜粋)
{
  "settings": {
    "color": {
      "palette": [
        { "color": "#0ea5e9", "name": "Primary",       "slug": "primary" },
        { "color": "#38bdf8", "name": "Primary Light",  "slug": "primary-light" },
        { "color": "#0284c7", "name": "Primary Dark",   "slug": "primary-dark" },
        { "color": "#f59e0b", "name": "Accent",         "slug": "accent" },
        { "color": "#22c55e", "name": "Success",        "slug": "success" },
        { "color": "#ef4444", "name": "Danger",         "slug": "danger" }
      ]
    }
  }
}
```

ここに追加したカラーはブロックエディタのカラーピッカーに自動的に反映されます。

#### タイポグラフィ

日本語に最適化されたフォントスタックを使用しています。

```jsonc
{
  "settings": {
    "typography": {
      "fontFamilies": [
        {
          "fontFamily": "\"Noto Sans JP\", \"Hiragino Sans\", \"Yu Gothic\", sans-serif",
          "name": "Sans Serif",
          "slug": "sans"
        },
        {
          "fontFamily": "\"JetBrains Mono\", \"Fira Code\", monospace",
          "name": "Monospace",
          "slug": "mono"
        }
      ]
    }
  }
}
```

#### レイアウト

```jsonc
{
  "settings": {
    "layout": {
      "contentSize": "840px",
      "wideSize": "1280px"
    }
  }
}
```

### デザイントークン（CSS カスタムプロパティ）

テーマ全体の色やスペーシングは CSS カスタムプロパティで管理しています。ハードコードされた値ではなく、必ずトークンを参照します。

```css
/* src/assets/css/tokens.css */
:root {
  --c-fg: #334155;           /* テキスト色 */
  --c-muted: #64748b;        /* セカンダリテキスト */
  --c-primary: #0ea5e9;      /* プライマリカラー */
  --c-accent: #f59e0b;       /* アクセントカラー */
  --c-bg: #ffffff;           /* 背景色 */
  --c-panel: #f8fafc;        /* パネル背景 */
  --c-border: #e2e8f0;       /* ボーダー色 */
  --c-success: #22c55e;
  --c-danger: #ef4444;
  --c-warning: #f59e0b;
}

.dark {
  --c-fg: #e2e8f0;
  --c-bg: #0f172a;
  --c-panel: #1e293b;
  --c-border: #334155;
}
```

テンプレート内での使用例：

```php
<!-- 推奨: デザイントークンを使用 -->
<div class="bg-[var(--c-panel)] text-[var(--c-fg)] rounded-lg shadow-md">

<!-- 非推奨: ハードコード -->
<div class="bg-gray-100 text-gray-900 rounded-lg shadow-md">
```

### UnoCSS 設定

`uno.config.ts` で UnoCSS の設定を管理しています。Cielos では以下のプリセットとプラグインを統合しています。

| プリセット | 用途 |
|-----------|------|
| `presetWind4` | Tailwind CSS 互換のユーティリティクラス |
| `presetAttributify` | HTML 属性ベースのクラス指定 (`bg="blue-500"`) |
| `presetIcons` | Iconify アイコン (`class="i-mdi-home"`) |
| `presetTypography` | prose クラスによる本文スタイル |
| `presetWebFonts` | Web フォントの自動読み込み |
| `presetTagify` | `<un-button>` 等のタグベース記法 |
| `presetHeroPatterns` | Hero Patterns の SVG 背景パターン |
| `animatedUno` | Animate.css のアニメーションクラス統合 |

レスポンシブデザインはモバイルファーストで記述します。

```html
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
```

### ダークモード対応

`<html>` 要素の `.dark` クラスで切り替えるクラスベース方式を採用しています。CSS カスタムプロパティがライト/ダークで自動的に切り替わるため、テンプレートでは特別な対応は不要です。

```php
<!-- library/color-mode.php が出す初期化スクリプト -->
<script>
(() => {
  // 保存が禁止されたブラウザでは localStorage が例外を投げるので、そのときは OS の設定に従う
  let theme = 'system';
  try { theme = localStorage.getItem('cielos:theme') || 'system'; } catch (e) {}
  const isDark = theme === 'system'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
})();
</script>
```

---

## 見出しの装飾と独自ブロック

Cielos には、見出しの装飾が27種類あります（`heading01`〜`heading13-9`）。見出しブロックの「高度な設定」→「追加 CSS クラス」にクラス名を入れると使えます。定義は `src/assets/css/heading-styles.css` にあります。

選択肢から選べる「Uno テーマ見出し」などの独自ブロックは、プラグイン [Cielos Companion](https://github.com/annrie/cielos-companion) に移しました。装飾の足し方と、Vue で新しいブロックを作る手順は、プラグインの[ブロックの作り方](https://github.com/annrie/cielos-companion/blob/main/docs/custom-blocks.md)にあります。

---

## まとめ

### テーマの技術構成

| レイヤー | 技術 | ファイル |
|---------|------|---------|
| ビルド | Vite | `vite.config.ts` |
| スタイル | UnoCSS + CSS カスタムプロパティ | `uno.config.ts`, `tokens.css` |
| UI | Vue 3 (Composition API) | `src/components/` |
| 型安全 | TypeScript | `tsconfig.json` |
| WP 連携 | theme.json v3 + PHP | `theme.json`, `functions.php` |

### 開発フロー

```
1. pnpm dev で開発サーバー起動
2. Vue/CSS/TS の変更 → HMR で即座に反映
3. PHP テンプレートの変更 → ブラウザリロード
4. pnpm build で本番ビルド
5. pnpm archive で配布用 zip 作成
```

### カスタマイズのチェックリスト

- [ ] `theme.json` でカラーパレットとフォントを設定
- [ ] `src/assets/css/tokens.css` でデザイントークンを定義
- [ ] テンプレート内ではハードコードではなく CSS カスタムプロパティを使用
- [ ] 見出しの装飾を足すときは、テーマとプラグインの `heading-styles.css` の両方を更新
- [ ] ダークモードは CSS カスタムプロパティの自動切り替えに依存（個別対応は原則不要）

Cielos テーマのモダンなアーキテクチャを活用して、効率的な WordPress テーマ開発をお楽しみください。
