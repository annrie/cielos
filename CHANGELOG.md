# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## v1.1.2

[compare changes](https://github.com/annrie/cielos/compare/v1.1.1...v1.1.2)

### 🐛 バグ修正

- **header:** 🐛 スマホのメニューボタンの地の色を、昼夜の切り替えボタンにそろえる / Match the mobile menu button background to the theme toggle ([8c4dfb0](https://github.com/annrie/cielos/commit/8c4dfb0))
- **header:** 🐛 絵のないページでは、透明ヘッダーにも初めから色を敷く / Give the transparent header its solid color on pages without a hero ([66a30f6](https://github.com/annrie/cielos/commit/66a30f6))
- **header:** 🐛 どのヘッダーの形でも、長いスマホのメニューを最後まで送れるようにする / Let long mobile menus scroll in every header layout ([8f6e0cb](https://github.com/annrie/cielos/commit/8f6e0cb))
- **header:** 🐛 フッターの近くでメニューを開いても、☰ボタンが画面の外へ出ないようにする / Keep the menu button on screen when the menu opens near the footer ([66945df](https://github.com/annrie/cielos/commit/66945df))
- **nav:** 🐛 アドレスバーの伸び縮みで、開いたメニューが閉じないようにする / Keep the mobile menu open when the address bar resizes the screen ([3978939](https://github.com/annrie/cielos/commit/3978939))

### 📖 ドキュメント

- 📝 1.1.2 の変更履歴と版の番号を足す / Add the 1.1.2 changelog and version ([bfb5922](https://github.com/annrie/cielos/commit/bfb5922))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.1.1

[compare changes](https://github.com/annrie/cielos/compare/v1.1.0...v1.1.1)

### 🐛 バグ修正

- **a11y:** 🐛 ボタンの文字を読みやすくする / Make button text easier to read ([de18e8f](https://github.com/annrie/cielos/commit/de18e8f))
- **a11y:** 🐛 夜の表示で、背景の色を選んだブロックの文字を読めるようにする / Keep text readable on blocks with a background color in dark mode ([48c6710](https://github.com/annrie/cielos/commit/48c6710))
- **footer:** 🐛 画面の下に固定したボタンが著作権の文に重ならないようにする / Keep fixed buttons from covering the copyright text ([f80aba1](https://github.com/annrie/cielos/commit/f80aba1))
- **a11y:** 🐛 スマホのメニューの開閉を、ボタンで読み上げられるようにする / Announce submenu state on the button in the mobile menu ([947e715](https://github.com/annrie/cielos/commit/947e715))
- **a11y:** 🐛 色を選んだブロックの中を、昼夜とも読めるようにする / Keep everything inside colored blocks readable, day and night ([ad5b89f](https://github.com/annrie/cielos/commit/ad5b89f))
- **a11y:** 🐛 夜の表示で、選んだ色の明るさに合わせて中の色を決める / Match the colors inside a block to the brightness of the chosen color in dark mode ([1f966c5](https://github.com/annrie/cielos/commit/1f966c5))
- **a11y:** 🐛 明るさの判定と当てる範囲の漏れを直し、夜の表示でも昼の色で印刷する / Judge chosen colors by their background, and print with day colors in dark mode ([dcbaa4a](https://github.com/annrie/cielos/commit/dcbaa4a))
- **a11y:** 🐛 グラデーションと rgb() の色も明るさを読み、足した色を tokens.css に集める / Read gradients and rgb() colors, and keep the new colors in tokens.css ([3ef3a53](https://github.com/annrie/cielos/commit/3ef3a53))
- **a11y:** 🐛 昼の薄い文字と、メニューの「今いるページ」を読みやすくする / Make faint text and the current menu item readable in light mode ([ef109a6](https://github.com/annrie/cielos/commit/ef109a6))
- **a11y:** 🐛 透けた色のボタンと、夜の青い文字を選んだ色に合わせる / Handle translucent buttons and follow the chosen color in dark mode ([6aad659](https://github.com/annrie/cielos/commit/6aad659))
- **a11y:** 🐛 ヘッダーとフッターの小さい文字を濃くし、1.1.1 の変更履歴を足す / Darken the small header and footer text, and add the 1.1.1 changelog ([4b7e2f6](https://github.com/annrie/cielos/commit/4b7e2f6))

### ♻️ リファクタリング

- **footer:** ♻️ フッターの下の余白を tokens.css の変数にする / Move the footer clearance into a design token ([c27d7fa](https://github.com/annrie/cielos/commit/c27d7fa))

### 📖 ドキュメント

- 📝 v1.1.0 の説明の誤りと書き漏らしを直す / Correct the 1.1.0 notes and the color mode example ([3ca108d](https://github.com/annrie/cielos/commit/3ca108d))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.1.0

[compare changes](https://github.com/annrie/cielos/compare/v1.0.55...v1.1.0)

### 🚀 新機能

- ⚠️  どのサイトでも cielos の宣伝になっていた所をなくす ([e14b941](https://github.com/annrie/cielos/commit/e14b941))

### 🐛 バグ修正

- 横長のロゴのはみ出しと、古い front.php の写しのエラーを直す ([1b31569](https://github.com/annrie/cielos/commit/1b31569))
- 出力のエスケープ漏れと、接頭辞のない名前を直す ([c8e4178](https://github.com/annrie/cielos/commit/c8e4178))
- ⚠️  使っていないコードを消し、公式テスト用データで見つかった崩れを直す ([c19c85a](https://github.com/annrie/cielos/commit/c19c85a))
- フッターのカレンダーと入力欄の文字、ウィジェットのリンクの折り返しを直す ([74da46e](https://github.com/annrie/cielos/commit/74da46e))
- 別サイトの記事番号を指定した CSS を外す ([d1f7c9a](https://github.com/annrie/cielos/commit/d1f7c9a))

### ♻️ リファクタリング

- サイト名の大きさと、ロゴの幅の上限をトークンに移す ([953cb8f](https://github.com/annrie/cielos/commit/953cb8f))
- Load the inline scripts and styles through WordPress ([36405bf](https://github.com/annrie/cielos/commit/36405bf))
- Phantomoon 専用の CSS・別名・変数・処理を消す ([04c80e6](https://github.com/annrie/cielos/commit/04c80e6))

### 📖 ドキュメント

- 📝 readme.txt に 1.1.0 の変更履歴を追加し、style.css の版を上げる / Add the 1.1.0 changelog to readme.txt and bump style.css ([d98285f](https://github.com/annrie/cielos/commit/d98285f))

### 📦 ビルド

- **deps:** 🔒 minimatch 11.0.31 に上げ、脆弱性の警告を解消 / Bump minimatch to 11.0.31 to clear security alerts ([d4262f9](https://github.com/annrie/cielos/commit/d4262f9))
- ビルドの一覧を隠しフォルダから出し、読み込みを library/vite.php にまとめる ([8f7546d](https://github.com/annrie/cielos/commit/8f7546d))

### 🧹 ビルドプロセスまたは補助ツールの変更

- Style.css の Version を 1.0.55 に同期 ([755b088](https://github.com/annrie/cielos/commit/755b088))

#### ⚠️ Breaking Changes

- ⚠️  どのサイトでも cielos の宣伝になっていた所をなくす ([e14b941](https://github.com/annrie/cielos/commit/e14b941))
- ⚠️  使っていないコードを消し、公式テスト用データで見つかった崩れを直す ([c19c85a](https://github.com/annrie/cielos/commit/c19c85a))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.55

[compare changes](https://github.com/annrie/cielos/compare/v1.0.54...v1.0.55)

### 🐛 バグ修正

- **sidebar:** 🐛 最近の記事の欄の絵を、フォルダーから書類に直す / Show document icons in the recent posts box ([392e868](https://github.com/annrie/cielos/commit/392e868))
- **archive:** 🐛 記事一覧とページ送りを PHP で出し、件数・ページ数・行き先を正しくする / Render the post list and pagination in PHP ([860c4f0](https://github.com/annrie/cielos/commit/860c4f0))

### 📖 ドキュメント

- 📝 readme.txt に 1.0.55 の変更履歴を追加 / Add the 1.0.55 changelog to readme.txt ([39ffda0](https://github.com/annrie/cielos/commit/39ffda0))

### 🧹 ビルドプロセスまたは補助ツールの変更

- Style.css の Version を 1.0.54 に同期 ([a5cc59c](https://github.com/annrie/cielos/commit/a5cc59c))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.54

[compare changes](https://github.com/annrie/cielos/compare/v1.0.53...v1.0.54)

### 🚀 新機能

- **i18n:** 日本語訳をすべてそろえる / Complete the Japanese translation ([30331c8](https://github.com/annrie/cielos/commit/30331c8))

### 🐛 バグ修正

- **i18n:** 直書きの文を翻訳関数に通す / Wrap the remaining hard-coded text in translation functions ([741fca9](https://github.com/annrie/cielos/commit/741fca9))
- サイドバーのタグ名にフォルダーの絵を付けない / Stop adding folder icons to sidebar tags ([c06d1ba](https://github.com/annrie/cielos/commit/c06d1ba))

### 📖 ドキュメント

- 📝 readme.txt に 1.0.54 の変更履歴を追加 / Add the 1.0.54 changelog to readme.txt ([f2d1dfd](https://github.com/annrie/cielos/commit/f2d1dfd))

### 🧹 ビルドプロセスまたは補助ツールの変更

- Style.css の Version を 1.0.53 に同期 ([e5e8b7a](https://github.com/annrie/cielos/commit/e5e8b7a))

### 🎨 コードスタイル

- サイドバーのタグ名から # を外し、1つ目の項目のずれを直す / Remove the "#" from sidebar tags and align the first one ([e3cb0fc](https://github.com/annrie/cielos/commit/e3cb0fc))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.53

[compare changes](https://github.com/annrie/cielos/compare/v1.0.52...v1.0.53)

### 🐛 バグ修正

- **a11y:** ♿ キーボードだけで、メニューと本文を使えるようにする / Make menus and content fully usable from the keyboard ([6988474](https://github.com/annrie/cielos/commit/6988474))
- **a11y:** ♿ 見本の一覧で選んだ項目を画面の中へ寄せ、審査の指摘を直す / Keep the focused showcase link in view and address review findings ([418644e](https://github.com/annrie/cielos/commit/418644e))
- **ui:** 🐛 下の階層のメニューのはみ出しと Esc、見出しと検索結果の色を直す / Fix submenu overflow and Esc, target headings and search results ([256b747](https://github.com/annrie/cielos/commit/256b747))
- **nav:** 🐛 古い header-minimal.php の写しでエラーを出さない / Avoid an error with old copies of header-minimal.php ([a3c60b6](https://github.com/annrie/cielos/commit/a3c60b6))
- **search:** 🎨 「続きを読む」の色をトークンにする / Use design tokens for the "Read more" color ([d977208](https://github.com/annrie/cielos/commit/d977208))

### 📖 ドキュメント

- 📝 readme.txt に 1.0.53 の変更履歴を追加 / Add the 1.0.53 changelog to readme.txt ([af65c9a](https://github.com/annrie/cielos/commit/af65c9a))

### 🧹 ビルドプロセスまたは補助ツールの変更

- Style.css の Version を 1.0.52 に同期 ([e1ad643](https://github.com/annrie/cielos/commit/e1ad643))
- 🔥 使っていない部品見本 kitchen-sink.php を削除 / Remove unused kitchen-sink.php ([74f99b5](https://github.com/annrie/cielos/commit/74f99b5))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.52

[compare changes](https://github.com/annrie/cielos/compare/v1.0.51...v1.0.52)

### 🐛 バグ修正

- **i18n:** PHP の翻訳の元の文を、日本語から英語に直す ([08f8015](https://github.com/annrie/cielos/commit/08f8015))
- **widgets:** 既定の見出しを、管理画面の言語のまま保存しない ([9efe6f9](https://github.com/annrie/cielos/commit/9efe6f9))
- **i18n:** 部品が出す文を、翻訳できるようにする ([f9523f7](https://github.com/annrie/cielos/commit/f9523f7))
- **i18n:** 小さい画面と横向きのスマホで、文が枠に収まるようにする ([7f7dcfb](https://github.com/annrie/cielos/commit/7f7dcfb))
- **i18n:** 前からあるヒーロー12種類の文を、翻訳できるようにする ([8a12b03](https://github.com/annrie/cielos/commit/8a12b03))
- **i18n:** Interactive Cards の見出しで、サイト名と theme をつなげない ([2b809b4](https://github.com/annrie/cielos/commit/2b809b4))

### ♻️ リファクタリング

- **widgets:** 設定画面の文を、エスケープして出す ([ee18eac](https://github.com/annrie/cielos/commit/ee18eac))

### 📖 ドキュメント

- **readme:** Readme.txt に 1.0.52 の変更履歴を足す ([d607d3c](https://github.com/annrie/cielos/commit/d607d3c))

### 🧹 ビルドプロセスまたは補助ツールの変更

- Style.css の Version を 1.0.51 に同期 ([5088b89](https://github.com/annrie/cielos/commit/5088b89))
- **i18n:** FoundationPress から残っていた24言語の訳を消す ([0453f37](https://github.com/annrie/cielos/commit/0453f37))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.51

[compare changes](https://github.com/annrie/cielos/compare/v1.0.50...v1.0.51)

### 🐛 バグ修正

- **theme-check:** Theme Check の必須7件を直す ([fe60a44](https://github.com/annrie/cielos/commit/fe60a44))

### 🧹 ビルドプロセスまたは補助ツールの変更

- Style.css の Version を 1.0.50 に同期 ([cd78861](https://github.com/annrie/cielos/commit/cd78861))
- **wporg:** WordPress.org の人の審査に向けて、ライセンス・出所・翻訳・名前を直す ([a121886](https://github.com/annrie/cielos/commit/a121886))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.50

[compare changes](https://github.com/annrie/cielos/compare/v1.0.49...v1.0.50)

### ♻️ リファクタリング

- 独自ブロックを Cielos Companion に移す ([cbd6fe7](https://github.com/annrie/cielos/commit/cbd6fe7))

### 📖 ドキュメント

- ブロックの解説をプラグインに移し、今の作りに合わせて直す ([669cca7](https://github.com/annrie/cielos/commit/669cca7))
- 更新の手順に、必要なプラグインの版を書く ([7011342](https://github.com/annrie/cielos/commit/7011342))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.49に同期 ([cfac4a0](https://github.com/annrie/cielos/commit/cfac4a0))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.49

[compare changes](https://github.com/annrie/cielos/compare/v1.0.48...v1.0.49)

### ♻️ リファクタリング

- SEO のタグと head の処理を Cielos Companion に移す ([9b4ba01](https://github.com/annrie/cielos/commit/9b4ba01))

### 📖 ドキュメント

- 更新の手順に、共有用の画像を選ぶことを足す ([82d5a5d](https://github.com/annrie/cielos/commit/82d5a5d))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.48に同期 ([aeb8379](https://github.com/annrie/cielos/commit/aeb8379))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.48

[compare changes](https://github.com/annrie/cielos/compare/v1.0.47...v1.0.48)

### 🐛 バグ修正

- 閲覧数の記録が無いとき、人気記事をコメント数で並べる ([6479fda](https://github.com/annrie/cielos/commit/6479fda))

### ♻️ リファクタリング

- 使っていないプラグイン領域の機能をテーマから削除 ([e54a070](https://github.com/annrie/cielos/commit/e54a070))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.47に同期 ([d066ed5](https://github.com/annrie/cielos/commit/d066ed5))

### 🎨 コードスタイル

- ギャラリーの余白と文字サイズをトークンで指定 ([78604db](https://github.com/annrie/cielos/commit/78604db))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.47

[compare changes](https://github.com/annrie/cielos/compare/v1.0.46...v1.0.47)

### 🐛 バグ修正

- 🐛 外部の jQuery と未使用の書体を外し、開発サーバーの探索を開発環境だけにする ([53ef3ad](https://github.com/annrie/cielos/commit/53ef3ad))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.46に同期 ([a0e201b](https://github.com/annrie/cielos/commit/a0e201b))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.46

[compare changes](https://github.com/annrie/cielos/compare/v1.0.45...v1.0.46)

### 🚀 新機能

- **hero:** ✨ 写真が主役のヒーロー「窓の光」を足す / Add the photo-led hero "Window Light" ([e9cf4f5](https://github.com/annrie/cielos/commit/e9cf4f5))
- **hero:** ✨ 写真が主役のヒーロー「風の布」を足す ([e6aef8d](https://github.com/annrie/cielos/commit/e6aef8d))
- **hero:** ✨ 写真が主役のヒーロー「曇りガラス」を足す ([f10b246](https://github.com/annrie/cielos/commit/f10b246))

### ⚡ パフォーマンスの向上

- **hero:** ⚡️ 「曇りガラス」のむらを作る計算を軽くする ([d4cf898](https://github.com/annrie/cielos/commit/d4cf898))

### 🐛 バグ修正

- **hero:** 🐛 「窓の光」の添え書きの重なり、写真の待ち方、低い画面での縮みを直す / Fix overlap, slow-font loading and tiny photos in Window Light ([11ba160](https://github.com/annrie/cielos/commit/11ba160))
- **hero:** 🐛 「窓の光」の壁と光の色を tokens.css にまとめる ([fd6267f](https://github.com/annrie/cielos/commit/fd6267f))
- **hero:** 🐛 「風の布」の点検で見つかった6件を直す ([4d53352](https://github.com/annrie/cielos/commit/4d53352))
- 🐛 下の階層に置いた WordPress でも書体・記事一覧・ファビコンを読めるようにする ([835084b](https://github.com/annrie/cielos/commit/835084b))
- **hero:** 🐛 「曇りガラス」を、縦長の画面・長い文・項目の多いメニューに合わせる ([f321db7](https://github.com/annrie/cielos/commit/f321db7))
- **hero:** 🐛 「曇りガラス」の文字と余白をトークンに移し、長い文の置き場所を確保する ([d1fb479](https://github.com/annrie/cielos/commit/d1fb479))
- **hero:** 🐛 「風の布」を、スマホでも揺れて見えるようにする ([088a31c](https://github.com/annrie/cielos/commit/088a31c))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.45に同期 ([c859568](https://github.com/annrie/cielos/commit/c859568))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.45

[compare changes](https://github.com/annrie/cielos/compare/v1.0.44...v1.0.45)

### 🐛 バグ修正

- **nav:** 🐛 スマホのメニューで長い題名を折り返し、ライト表示でもボタンと文字を読めるようにする / Wrap long titles in the mobile menu and make it readable in light mode ([8f04971](https://github.com/annrie/cielos/commit/8f04971))

### 📖 ドキュメント

- **readme:** 📝 トップページの解説記事2本へのリンクを載せる / Link to the two front-page guides ([4f2c8f9](https://github.com/annrie/cielos/commit/4f2c8f9))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.44に同期 ([6f00f8a](https://github.com/annrie/cielos/commit/6f00f8a))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.44

[compare changes](https://github.com/annrie/cielos/compare/v1.0.43...v1.0.44)

### 🚀 新機能

- **hero:** ✨ レコードの曲目をメニューで選べるようにし、設定の項目名を日本語にする / Pick record tracks from a menu, and translate hero settings into Japanese ([985c778](https://github.com/annrie/cielos/commit/985c778))

### 🐛 バグ修正

- **ui:** 🐛 文中のコードに付く記号と、「上へ戻る」の重なりを直す / Drop backticks around inline code and stop the back-to-top button from being covered ([0004958](https://github.com/annrie/cielos/commit/0004958))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.43に同期 ([d0d5bd7](https://github.com/annrie/cielos/commit/d0d5bd7))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.43

[compare changes](https://github.com/annrie/cielos/compare/v1.0.42...v1.0.43)

### ⚡ パフォーマンスの向上

- **assets:** ⚡️ 使っていない画像を消し、ヒーローの PNG を WebP にする / Drop unused images and convert hero PNGs to WebP ([171942f](https://github.com/annrie/cielos/commit/171942f))

### 📖 ドキュメント

- **readme:** 📝 トップページの昼の面と夜の面の画像を載せる / Show the front page, day and night ([28f2ce6](https://github.com/annrie/cielos/commit/28f2ce6))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.42に同期 ([b6696b1](https://github.com/annrie/cielos/commit/b6696b1))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.42

[compare changes](https://github.com/annrie/cielos/compare/v1.0.41...v1.0.42)

### 🚀 新機能

- **hero:** ✨ ヒーロー「shop（お店の札）」を追加 / Add the "shop" hero ([a39bcf5](https://github.com/annrie/cielos/commit/a39bcf5))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.41に同期 ([086eb2a](https://github.com/annrie/cielos/commit/086eb2a))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.41

[compare changes](https://github.com/annrie/cielos/compare/v1.0.40...v1.0.41)

### 🐛 バグ修正

- **hero:** 🐛 airport の離陸ボタンを、板から吊るした案内標識にする / Show the airport take-off button as a hanging sign ([26b064e](https://github.com/annrie/cielos/commit/26b064e))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.40に同期 ([5911190](https://github.com/annrie/cielos/commit/5911190))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.40

[compare changes](https://github.com/annrie/cielos/compare/v1.0.39...v1.0.40)

### 🚀 新機能

- **hero:** ✨ ヒーロー「airport（空港の出発案内）」を追加 / Add the "airport" hero ([92e56b1](https://github.com/annrie/cielos/commit/92e56b1))

### 🐛 バグ修正

- **hero:** 🐛 airport の直書きの色をトークンに移し、題の無い投稿を取り出す前に除く / Move airport colours to tokens and skip untitled posts in the query ([60731fa](https://github.com/annrie/cielos/commit/60731fa))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.39に同期 ([833413e](https://github.com/annrie/cielos/commit/833413e))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.39

[compare changes](https://github.com/annrie/cielos/compare/v1.0.38...v1.0.39)

### 🚀 新機能

- **hero:** ✨ ヒーロー「building（ビルの窓）」を追加 / Add the "building" hero ([c26eaba](https://github.com/annrie/cielos/commit/c26eaba))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.38に同期 ([99091fd](https://github.com/annrie/cielos/commit/99091fd))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.38

[compare changes](https://github.com/annrie/cielos/compare/v1.0.37...v1.0.38)

### 🚀 新機能

- **hero:** ✨ ヒーローのボタンの文言とリンク先をカスタマイザーで変えられるようにする / Make the hero button configurable in the Customizer ([2cccafe](https://github.com/annrie/cielos/commit/2cccafe))

### 🐛 バグ修正

- **hero:** 🔒 ボタンのリンク先を http・https・mailto・tel・sms に絞る / Allow only safe link schemes on the hero button ([ef98e9e](https://github.com/annrie/cielos/commit/ef98e9e))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.37に同期 ([9b76137](https://github.com/annrie/cielos/commit/9b76137))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.37

[compare changes](https://github.com/annrie/cielos/compare/v1.0.36...v1.0.37)

### 📦 ビルド

- **deps:** 🔒 axios 1.22.0・semver 7.8.6 / 6.3.2 に上げ、脆弱性の指摘を解消 / Bump axios and semver to clear security advisories ([c79cb55](https://github.com/annrie/cielos/commit/c79cb55))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.36に同期 ([90b84a0](https://github.com/annrie/cielos/commit/90b84a0))

### ❤️ Contributors

- Claude <noreply@anthropic.com>
- Annrie ([@annrie](https://github.com/annrie))

## v1.0.36

[compare changes](https://github.com/annrie/cielos/compare/v1.0.35...v1.0.36)

### 🚀 新機能

- **hero:** ✨ ヒーロー「weather（夏の天気図）」を追加 ([cf5ee4f](https://github.com/annrie/cielos/commit/cf5ee4f))

### 🐛 バグ修正

- **hero:** 🐛 「sand」が見本ページで動き出さないことがあるのを直す ([68102e2](https://github.com/annrie/cielos/commit/68102e2))

### ♻️ リファクタリング

- **hero:** ♻️ 「weather」の配色をデザイントークンに移し、大きな画面の描画量を抑える ([0ee318a](https://github.com/annrie/cielos/commit/0ee318a))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.35に同期 ([2930374](https://github.com/annrie/cielos/commit/2930374))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.35

[compare changes](https://github.com/annrie/cielos/compare/v1.0.34...v1.0.35)

### 🚀 新機能

- **hero:** ✨ ヒーロー「sand（砂に書いた題字）」を追加 ([dc1336e](https://github.com/annrie/cielos/commit/dc1336e))
- **hero-showcase:** ✨ 見本を新作の「record」と「sand」だけにする ([2c7b299](https://github.com/annrie/cielos/commit/2c7b299))

### 🐛 バグ修正

- **hero:** 🐛 「sand」のメニュー・波の中断・重なりを直す ([eebffac](https://github.com/annrie/cielos/commit/eebffac))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.34に同期 ([d95c530](https://github.com/annrie/cielos/commit/d95c530))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.34

[compare changes](https://github.com/annrie/cielos/compare/v1.0.33...v1.0.34)

### 🐛 バグ修正

- **hero:** 🐛 record の回転中に、ジャケットの絵が抜けることがあるのを直す ([9843a05](https://github.com/annrie/cielos/commit/9843a05))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.33に同期 ([811e61c](https://github.com/annrie/cielos/commit/811e61c))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.33

[compare changes](https://github.com/annrie/cielos/compare/v1.0.32...v1.0.33)

### 🐛 バグ修正

- **hero:** 🐛 record の夜のサブメニューと、WebKit で裏の面が表に出るのを直す ([f10df5f](https://github.com/annrie/cielos/commit/f10df5f))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.32に同期 ([7067d4a](https://github.com/annrie/cielos/commit/7067d4a))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.32

[compare changes](https://github.com/annrie/cielos/compare/v1.0.31...v1.0.32)

### 🚀 新機能

- **hero:** ✨ ヒーロー「record（レコードの帯）」を追加 ([893da85](https://github.com/annrie/cielos/commit/893da85))
- **hero:** 💄 盤のラベルを昼夜のロゴにし、メニューと問い合わせの窓の崩れを直す ([e7d9f5e](https://github.com/annrie/cielos/commit/e7d9f5e))

### 🐛 バグ修正

- 🐛 ライト表示が Safari の適応型ダークモードで塗り替えられるのを防ぐ ([dc2e0db](https://github.com/annrie/cielos/commit/dc2e0db))

### ♻️ リファクタリング

- **hero:** ♻️ record の配色を tokens.css に移す ([c153ca0](https://github.com/annrie/cielos/commit/c153ca0))

### 📦 ビルド

- **deps:** ⬆️ eslint 系の間接依存を上げ、minimatch を 11 系にそろえる ([8ccb792](https://github.com/annrie/cielos/commit/8ccb792))
- **deps:** Bump minimatch from 11.0.9 to 11.0.10 ([4cceee7](https://github.com/annrie/cielos/commit/4cceee7))
- **deps:** Bump terser from 5.50.0 to 5.51.4 ([e42979f](https://github.com/annrie/cielos/commit/e42979f))
- **deps:** Bump cross-spawn from 7.0.6 to 7.1.2 ([a70f323](https://github.com/annrie/cielos/commit/a70f323))
- **deps:** ⬆️ minimatch を 11.0.9→11.0.10 に更新（#18） ([#18](https://github.com/annrie/cielos/issues/18))
- **deps:** ⬆️ cross-spawn を 7.0.6→7.1.2 に更新（#20） ([#20](https://github.com/annrie/cielos/issues/20))
- **deps:** ⬆️ terser を 5.50.0→5.51.4 に更新（#19） ([#19](https://github.com/annrie/cielos/issues/19))
- **deps:** 🔒 postcss-selector-parser を 7.2.1 に上げ、脆弱性の警告を解消 ([ed5483c](https://github.com/annrie/cielos/commit/ed5483c))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.31に同期 ([71f2cdc](https://github.com/annrie/cielos/commit/71f2cdc))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.31

[compare changes](https://github.com/annrie/cielos/compare/v1.0.30...v1.0.31)

### 📦 ビルド

- **deps:** ⬆️ UnoCSS 66.13.0・vue 3.5.46・vite 8.4.0 ほか patch/minor を更新 ([b6faf88](https://github.com/annrie/cielos/commit/b6faf88))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.30に同期 ([526a767](https://github.com/annrie/cielos/commit/526a767))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.30

[compare changes](https://github.com/annrie/cielos/compare/v1.0.29...v1.0.30)

### 🐛 バグ修正

- **i18n:** 🐛 メニューの登録を after_setup_theme に移し、翻訳の読み込みが早すぎる notice を消す ([a5d6f75](https://github.com/annrie/cielos/commit/a5d6f75))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.29に同期 ([2df3a69](https://github.com/annrie/cielos/commit/2df3a69))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.29

[compare changes](https://github.com/annrie/cielos/compare/v1.0.28...v1.0.29)

### 🐛 バグ修正

- 🐛 ちらつき防止スクリプトを Autoptimize の defer から外す ([e173794](https://github.com/annrie/cielos/commit/e173794))

### 📖 ドキュメント

- 📝 minimatch の上流待ちのコメントに GHSA の ID を足す ([fab3752](https://github.com/annrie/cielos/commit/fab3752))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.28に同期 ([007c739](https://github.com/annrie/cielos/commit/007c739))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.28

[compare changes](https://github.com/annrie/cielos/compare/v1.0.27...v1.0.28)

### 🐛 バグ修正

- 🐛 localStorage が使えないブラウザへの対応と、使われていないファイルの整理 ([06e4dce](https://github.com/annrie/cielos/commit/06e4dce))
- 🐛 レビュー指摘の修正（テーマ切り替えの保存失敗時の動きと、古い構文環境への配慮） ([38b4f5a](https://github.com/annrie/cielos/commit/38b4f5a))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.27に同期 ([34a4fff](https://github.com/annrie/cielos/commit/34a4fff))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.27

[compare changes](https://github.com/annrie/cielos/compare/v1.0.26...v1.0.27)

### 📦 ビルド

- **deps:** ⬆️ follow-redirects 1.16.2 で Snyk の High 1件を解消 ([5d1f0f4](https://github.com/annrie/cielos/commit/5d1f0f4))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.26に同期 ([0d85687](https://github.com/annrie/cielos/commit/0d85687))

### 🎨 コードスタイル

- **lint:** 🎨 ESLint の指摘 483 件を直し、pnpm lint を通す ([68378de](https://github.com/annrie/cielos/commit/68378de))
- **lint:** 🎨 レビュー指摘の修正（SvgImage のコメントの文字化け） ([7cbd646](https://github.com/annrie/cielos/commit/7cbd646))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.26

[compare changes](https://github.com/annrie/cielos/compare/v1.0.25...v1.0.26)

### 📦 ビルド

- **deps:** 🔒 katex を 0.18.2 以上に上げ、Dependabot #94 を解消する ([#94](https://github.com/annrie/cielos/issues/94))
- **deps:** ⬆️ unocss 66.12.0・vue 3.5.44 ほか minor/patch 一括更新 ([df0461e](https://github.com/annrie/cielos/commit/df0461e))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.25に同期 ([4e88b8b](https://github.com/annrie/cielos/commit/4e88b8b))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.25

[compare changes](https://github.com/annrie/cielos/compare/v1.0.24...v1.0.25)

### 🐛 バグ修正

- **head:** 🐛 本番の HTML に出ていた開発サーバーへの preconnect を削除 ([53195b9](https://github.com/annrie/cielos/commit/53195b9))
- **scripts:** 🐛 type 属性の除去を開始タグだけにし、インラインスクリプトを壊さない ([c1a9019](https://github.com/annrie/cielos/commit/c1a9019))

### 📦 ビルド

- **deps:** 🔧 pnpm overrides の値を ^修正版 に変更(docustation と同じ方式) ([50729bc](https://github.com/annrie/cielos/commit/50729bc))
- **deps:** ⬆️ vite 8.3.5・follow-redirects 1.16.1 ほかで Snyk の High を解消 ([b9d5c80](https://github.com/annrie/cielos/commit/b9d5c80))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.24に同期 ([87119f1](https://github.com/annrie/cielos/commit/87119f1))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.24

[compare changes](https://github.com/annrie/cielos/compare/v1.0.23...v1.0.24)

### 🐛 バグ修正

- **archive:** 🐛 同日に再アーカイブすると古いアセットが zip に残る問題を修正 ([c1e872f](https://github.com/annrie/cielos/commit/c1e872f))

### 📦 ビルド

- **deps:** ⬆️ unocss 66.10.5・vite 8.3.1・vue 3.5.43 ほかminor/patch一括更新 ([e238498](https://github.com/annrie/cielos/commit/e238498))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.23に同期 ([820d4d3](https://github.com/annrie/cielos/commit/820d4d3))
- 🔧 Codex アプリの設定(.codex)とエージェント用スキル(.agents)を追跡対象に追加 ([74ff30a](https://github.com/annrie/cielos/commit/74ff30a))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.23

[compare changes](https://github.com/annrie/cielos/compare/v1.0.22...v1.0.23)

### 🐛 バグ修正

- **hero-showcase:** 💄 ライトモードでヘッダー文字が青地に濃いグレーになる問題を修正 ([2d99f52](https://github.com/annrie/cielos/commit/2d99f52))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.22に同期 ([8939a8a](https://github.com/annrie/cielos/commit/8939a8a))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.22

[compare changes](https://github.com/annrie/cielos/compare/v1.0.21...v1.0.22)

### 🐛 バグ修正

- **header:** 💄 ライトモードでヒーローのないページのサブメニュー文字が読めない問題を修正 ([a4fedb9](https://github.com/annrie/cielos/commit/a4fedb9))
- **archive:** 🐛 本番アーカイブに theme.json を含める ([4c01a95](https://github.com/annrie/cielos/commit/4c01a95))

### 📖 ドキュメント

- **readme:** 📝 Releases のバッジとビルド済み zip の案内を追加 ([4070272](https://github.com/annrie/cielos/commit/4070272))
- **tasks:** 📝 lessons.md を追加し、2026-09-17 の指摘 3 件を記録 ([a66dd26](https://github.com/annrie/cielos/commit/a66dd26))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.21に同期 ([8a2f6fe](https://github.com/annrie/cielos/commit/8a2f6fe))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.21

[compare changes](https://github.com/annrie/cielos/compare/v1.0.20...v1.0.21)

### 🐛 バグ修正

- **forms:** 🐛 Unomoon Form のフォームにテーマのグリッド CSS が当たらない問題を修正 ([2add9f3](https://github.com/annrie/cielos/commit/2add9f3))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.20に同期 ([94ce5d4](https://github.com/annrie/cielos/commit/94ce5d4))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.20

[compare changes](https://github.com/annrie/cielos/compare/v1.0.19...v1.0.20)

### 🐛 バグ修正

- **page:** 💄 アイキャッチのない固定ページの見出しを投稿と同じ .post-cover にする ([d70896b](https://github.com/annrie/cielos/commit/d70896b))
- **header:** 💄 transparent ヘッダーがヒーローのないページでライトモードだと読めない問題を修正 ([01d6ced](https://github.com/annrie/cielos/commit/01d6ced))
- **page:** 💄 固定ページの前後ナビ(the_post_navigation)に投稿と同じスタイルを当てる ([59b3131](https://github.com/annrie/cielos/commit/59b3131))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.19に同期 ([33df719](https://github.com/annrie/cielos/commit/33df719))
- **config:** 🔧 Entire CLI の hooks 設定を削除 ([3c5db1b](https://github.com/annrie/cielos/commit/3c5db1b))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.19

[compare changes](https://github.com/annrie/cielos/compare/v1.0.18...v1.0.19)

### 🐛 バグ修正

- **layout:** 🐛 transparent ヘッダーでヒーローのないページの見出しがヘッダーに隠れる問題を修正 ([46d101a](https://github.com/annrie/cielos/commit/46d101a))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.18に同期 ([3f21b54](https://github.com/annrie/cielos/commit/3f21b54))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.18

[compare changes](https://github.com/annrie/cielos/compare/v1.0.17...v1.0.18)

### 🐛 バグ修正

- **front:** 🐛 ヒーローがヘッダー分だけ下にずれて画面からはみ出す問題を修正 ([4274d53](https://github.com/annrie/cielos/commit/4274d53))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.17に同期 ([9642e09](https://github.com/annrie/cielos/commit/9642e09))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.17

[compare changes](https://github.com/annrie/cielos/compare/v1.0.16...v1.0.17)

### 🐛 バグ修正

- **content:** 💄 引用ブロックの引用符アイコンを Font Awesome から SVG マスクに変更 ([6023352](https://github.com/annrie/cielos/commit/6023352))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.16に同期 ([2fac9f8](https://github.com/annrie/cielos/commit/2fac9f8))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.16

[compare changes](https://github.com/annrie/cielos/compare/v1.0.8...v1.0.16)

### 🚀 新機能

- **design:** 💄 記事まわりの装飾を追加し、テーマカラーを空色＋琥珀に統一 ([c359d68](https://github.com/annrie/cielos/commit/c359d68))
- **design:** 💄 関連記事カードの絵文字プレースホルダーを post-cover に置き換え ([fcc3660](https://github.com/annrie/cielos/commit/fcc3660))
- **design:** 💄 一覧カードの空きサムネイル枠を技術ロゴ＋技術名で埋める ([970da68](https://github.com/annrie/cielos/commit/970da68))
- **seo:** 🔍 meta description / canonical / OGP / Twitter Card を出力 ([1e7ff53](https://github.com/annrie/cielos/commit/1e7ff53))

### 🐛 バグ修正

- **forms:** 💄 横並び時にラベルを右寄せにする ([f362061](https://github.com/annrie/cielos/commit/f362061))
- **header:** 💄 サブメニューが窮屈な問題を修正 ([1d1a791](https://github.com/annrie/cielos/commit/1d1a791))
- **front:** 🐛 記事一覧が空の問題を修正し、ヒーローのカードを記事へリンク ([a0efa13](https://github.com/annrie/cielos/commit/a0efa13))
- **list:** 🐛 一覧で日付が2つ出る問題を修正 ([386993d](https://github.com/annrie/cielos/commit/386993d))
- **page:** 🐛 アイキャッチのない固定ページで h1 が表示されない問題を修正 ([be16b3e](https://github.com/annrie/cielos/commit/be16b3e))

### 🧹 ビルドプロセスまたは補助ツールの変更

- **release:** 🔖 style.css の Version を 1.0.8 に同期 ([0d9f860](https://github.com/annrie/cielos/commit/0d9f860))
- **release:** 🔖 v1.0.9 ([dfd1e45](https://github.com/annrie/cielos/commit/dfd1e45))
- **release:** 🔖 v1.0.10 ([75c15df](https://github.com/annrie/cielos/commit/75c15df))
- **release:** 🔖 v1.0.11 ([bc91f63](https://github.com/annrie/cielos/commit/bc91f63))
- **release:** 🔖 v1.0.12 ([cd0de65](https://github.com/annrie/cielos/commit/cd0de65))
- **release:** 🔖 v1.0.13 ([0e31e6e](https://github.com/annrie/cielos/commit/0e31e6e))
- **release:** 🔖 v1.0.14 ([b6654e9](https://github.com/annrie/cielos/commit/b6654e9))
- **release:** 🔖 v1.0.15 ([819c98e](https://github.com/annrie/cielos/commit/819c98e))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.8

[compare changes](https://github.com/annrie/cielos/compare/v1.0.7...v1.0.8)

### 🐛 バグ修正

- **forms:** 🐛 uno-wp-form にスタイルが当たらない問題を修正 ([c8681d3](https://github.com/annrie/cielos/commit/c8681d3))
- **forms:** 🐛 cielos のフォームで md の 4:8 レイアウトが効かない問題を修正 ([c7d0875](https://github.com/annrie/cielos/commit/c7d0875))
- **layout:** 🐛 Full Width テンプレートの本文が左に寄る問題を修正 ([0799ed9](https://github.com/annrie/cielos/commit/0799ed9))

### 📖 ドキュメント

- 📛 READMEにステータスバッジを追加 ([bc4984a](https://github.com/annrie/cielos/commit/bc4984a))
- 📛 READMEにステータスバッジを追加 ([7a173d1](https://github.com/annrie/cielos/commit/7a173d1))

### 📦 ビルド

- **deps:** ⬆️ Snyk指摘のform-data 4.0.6ほかminor/patch一括更新 ([1e2e9aa](https://github.com/annrie/cielos/commit/1e2e9aa))

### 🧹 ビルドプロセスまたは補助ツールの変更

- 🔖 style.cssのテーマバージョンを1.0.7に同期 ([f4e2d60](https://github.com/annrie/cielos/commit/f4e2d60))
- **config:** 🔧 .entire/ を削除 ([a9c4294](https://github.com/annrie/cielos/commit/a9c4294))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

## v1.0.7

[compare changes](https://github.com/annrie/cielos/compare/v1.0.1...v1.0.7)

### 🚀 新機能

- Refine hero showcase ([34b1a23](https://github.com/annrie/cielos/commit/34b1a23))
- Add ASCII permalink handling ([22f7f3d](https://github.com/annrie/cielos/commit/22f7f3d))

### 🐛 バグ修正

- **archive:** Src/ディレクトリをアーカイブに含めるように修正 ([06f4ef7](https://github.com/annrie/cielos/commit/06f4ef7))
- Resolve dependency alerts and lint block editor ([58d386e](https://github.com/annrie/cielos/commit/58d386e))
- Allow tag_id archive permalinks ([740a5ca](https://github.com/annrie/cielos/commit/740a5ca))
- Simplify permalink fallback and restore post links ([1415a64](https://github.com/annrie/cielos/commit/1415a64))
- Restore pnpm 11 build ([3a7a658](https://github.com/annrie/cielos/commit/3a7a658))

### 📖 ドキュメント

- Update readme intro ([8474963](https://github.com/annrie/cielos/commit/8474963))

### 📦 ビルド

- **deps:** ⬆️ vue 3.5.40・unocss 66.7.5・vite 8.1.5ほかminor/patch一括更新 ([e0cbbd5](https://github.com/annrie/cielos/commit/e0cbbd5))

### 🧹 ビルドプロセスまたは補助ツールの変更

- Switch license to mit ([b899548](https://github.com/annrie/cielos/commit/b899548))
- Bump version to 1.0.3 ([f7bb4c2](https://github.com/annrie/cielos/commit/f7bb4c2))
- Remove liftkit-vue and bump version to 1.0.5 ([f3c2c6e](https://github.com/annrie/cielos/commit/f3c2c6e))
- Remove lk compat layer and bump version to 1.0.6 ([eca4b47](https://github.com/annrie/cielos/commit/eca4b47))

### 🔧 設定ファイル

- 7.7.0 → 7.7.2 - @iconify-json/material-symbols: 1.2.61 → 1.2.62 - @iconify/json: 2.2.448 → 2.2.449 - @vitejs/plugin-basic-ssl: 2.1.4 → 2.2.0 - @vitejs/plugin-legacy: 7.2.1 → 8.0.0 - @vitejs/plugin-vue: 6.0.4 → 6.0.5 - vite: 7.3.1 → 8.0.0 - vite-plugin-vue-devtools: 8.0.7 → 8.1.0 ([2af6866](https://github.com/annrie/cielos/commit/2af6866))

### ❤️ Contributors

- Annrie ([@annrie](https://github.com/annrie))

### 1.0.1 (2026-03-03)


### Features

* Cielos カラーパレットを適用（sky/amber テーマ） ad2f96f, closes #b92a2
* Cocoon スタイルのウィジェットシステムを実装 eaf73a8
* implement hero-only landing page and enhanced dark mode support 90624cb
* Initial Cielos theme d8a6804
* theme.json を tokens.css と同期して拡張 ab45746
* セマンティックカラートークンを追加（ライト/ダーク両対応） 25fcaa5
* タイポグラフィ・コンポーネント・レイアウトシステムを追加 78f792c


### Bug Fixes

* PostList タグ・ボタンの視認性を改善 9fc2055
* ウィジェットエリアIDの不整合を修正 3c370fe
* カスタマイザーのフッターテキスト設定を反映 4b07510
* ダークモードに --c-fg-inv トークンを追加 db28901, closes #0f172
* フッターの3カラムグリッドが機能するようsafelistに追加 fb17cf3
