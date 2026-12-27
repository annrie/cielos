// 「曇りガラス」の置き方。単位は CSS の px で、左上が原点

import type { NameLines } from '../photo/name'
import type { Room } from '../photo/usePhotoStage'
import { clamp } from '../drawing'

export interface MistPlace {
  width: number
  height: number // ガラスの高さ。下の窓台は含まない
  unit: number // 1440×860 を 1 とした大きさ
  isNarrow: boolean
  isShort: boolean
  /** 手で拭く所。ここに写真を合わせる */
  wiped: { x: number, y: number, width: number, height: number }
  lines: string[]
  size: number // 店名の字の大きさ
  nameX: number
  nameY: number // 店名の上下の中心
  /** 縦長の画面で、店名・写真・窓台がすべて収まる高さ。横長では 0 */
  least: number
  /** 上に重なるメニュー。左端と、ヘッダーの高さ */
  menu: { left: number, height: number }
  vars: Record<string, string>
}

/** 店名が2行のときの、行の間隔。1行のときは使わない */
export const LEADING = 1.12
/** 縦長の画面で、店名の1行と写真に少なくとも要る高さ */
const LEAST_LINE = 56
const LEAST_PHOTO = 150

export function arrange({ width: W, height: H, clear, menu, foot, image }: Room, { one, two }: { one: NameLines, two: NameLines }): MistPlace {
  const u = clamp(Math.min(W / 1440, H / 860), 0.5, 1.6)
  const isNarrow = (W < 760 && W / H < 1.2) || W / H < 1
  const isShort = !isNarrow && H < 520 // 横向きのスマホ
  const natural = image ? image.naturalWidth / image.naturalHeight : 1.5
  // 短い名前は1行で大きく、長い名前は2行に
  const { lines, em } = one.em > 4.5 ? two : one
  const rows = lines.length

  const edge = isNarrow ? clamp(W * 0.05, 16, 60) : clamp(W * 0.036, 32, 90)
  const left = isNarrow ? edge : clamp(W * 0.05, 40, 130)
  // 添え書きやボタンが長いときは、窓台を高くする。ガラスは少なくとも3分の1を残す。
  // 狭い画面では、いちばん下の段をいつも同じ高さに置き、問い合わせボタン(HeroMist.vue)をその上に収める
  const wanted = isNarrow
    ? foot + 46
    : isShort ? Math.max(62, foot + 12) : Math.max(clamp(H * 0.125, 88, 150), foot + 28)
  const glass = Math.max(H - wanted, H / 3)
  const sill = H - glass

  let least = 0
  let x: number
  let y: number
  let w: number
  let h: number
  let size: number
  let nameX: number
  let nameY: number
  if (isNarrow) {
    const top = Math.max(clear + 2, 30)
    w = W - edge * 1.2
    h = clamp(w / clamp(natural, 0.72, 0.86), 90, Math.max(90, glass - top - clamp(H * 0.2, 96, 230) - 18))
    x = (W - w) / 2
    y = glass - 18 - h
    // 見本のページのように高さを変えられない所では、写真に重ねてでも店名を出す
    const room = Math.max(y - top, LEAST_LINE * 0.8 * rows)
    size = Math.min((W - edge * 2.4) * 0.92 / em, room * 0.74 / rows, H * 0.2)
    nameX = W * 0.47 - em * size / 2
    nameY = top + room * 0.46
    least = Math.ceil(top + LEAST_LINE * rows + LEAST_PHOTO + 18 + wanted)
  }
  else {
    // 拭いた所をメニューに重ねない
    const top = Math.max(clear + (isShort ? 2 : 14), isShort ? 24 : clamp(H * 0.075, 48, 96))
    h = Math.max(40, glass - top - (isShort ? 14 : glass * 0.045))
    w = Math.min(W * 0.56, h * clamp(natural, 0.74, 1.3))
    x = W - edge * 0.8 - w
    y = top
    const room = x - left - 34 * u
    size = Math.min(room * 0.96 / em, glass * (rows > 1 ? 0.25 : 0.34), 340)
    nameX = left + clamp((room - em * size) * 0.5, 0, 60 * u)
    nameY = glass * 0.46
  }

  const px = {
    '--photo-x': x,
    '--photo-y': y,
    '--photo-w': w,
    '--photo-h': h,
    '--name-x': nameX,
    '--name-y': nameY,
    '--name-size': size,
    '--sill': sill,
    '--left': left,
    '--edge': edge,
    '--lead-size': isNarrow ? 13 : clamp(16 * u, 14, 20),
  }
  return {
    width: W,
    height: glass,
    unit: u,
    isNarrow,
    isShort,
    wiped: { x, y, width: w, height: h },
    lines,
    size,
    nameX,
    nameY,
    least,
    menu: { left: menu, height: clear },
    vars: { ...Object.fromEntries(Object.entries(px).map(([key, value]) => [key, `${value}px`])), '--name-lh': `${LEADING}` },
  }
}
