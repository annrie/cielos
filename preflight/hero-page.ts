import type { Preflight } from 'unocss'

export const preflightHeroPage: Preflight = {
  layer: 'preflights',
  getCSS: () => String.raw`
/* ========== Hero Page Title Styles ========== */

/* ヒーロー画像上のページタイトル - 縦横中央配置 */
/* hero-page-{ID} クラスがある場合のみ適用（フロントページを除外） */
.hero-feature[class*="hero-page-"] .hero-inner {
  position: absolute !important;
  top: 50% !important;
  left: 0 !important;
  right: 0 !important;
  bottom: auto !important;
  transform: translateY(-50%) !important;
  z-index: 10 !important;
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  align-items: center !important;
  padding: 0 !important;
  text-align: center !important;
  height: auto !important;
}

.hero-page-title {
  margin: 0 !important;
  padding: 0 !important;
  text-align: center;
  line-height: 1;
}

/* モバイルファースト: 基本スタイル（モバイル） */
.hero-page-title-inner {
  display: inline-block;
  padding: 1rem 3rem;
  background: rgba(0, 0, 0, 0.85);
  color: #ffffff !important;
  border-radius: 9999px;
  font-size: 1.5rem;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.4);
  font-style: normal !important;
}

/* タブレット以上: 641px以上 */
@media (min-width: 641px) {
  .hero-page-title-inner {
    font-size: 2rem;
    padding: 1.5rem 4rem;
  }
}

/* デスクトップ: 1025px以上 */
@media (min-width: 1025px) {
  .hero-page-title-inner {
    font-size: 3.5rem;
    padding: 2rem 5rem;
  }
}
`,
}
