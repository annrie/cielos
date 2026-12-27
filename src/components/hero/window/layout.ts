// 「窓の光」の置き方。単位は CSS の px で、左上が原点

import type { NameLines } from '../photo/name'
import type { Room } from '../photo/usePhotoStage'
import { clamp } from '../drawing'

export type Box = [left: number, top: number, right: number, bottom: number]

export interface WindowPlace {
  width: number
  height: number
  unit: number // 1440×860 を 1 とした大きさ
  isNarrow: boolean
  isShort: boolean
  photo: { x: number, y: number, width: number, height: number }
  lines: string[]
  size: number // 店名の字の大きさ
  center: [number, number] // 店名の中心
  textWidth: number
  textHeight: number
  /** 窓ガラス4枚。店名の中心を原点にした座標 */
  panes: Box[]
  vars: Record<string, string>
}

const NO_PANE: Box = [0, 0, 0, 0]
export const LEADING = 1.12

export function arrange({ width: W, height: H, clear, foot: below, image }: Room, { one, two }: { one: NameLines, two: NameLines }): WindowPlace {
  const u = clamp(Math.min(W / 1440, H / 860), 0.5, 1.6)
  const isNarrow = (W < 760 && W / H < 1.2) || W / H < 1
  const isShort = !isNarrow && H < 520 // 横向きのスマホ
  const natural = image ? image.naturalWidth / image.naturalHeight : 1.5
  // 短い名前は1行で大きく、長い名前は2行に
  const { lines, em } = one.em > 4.5 ? two : one
  const rows = lines.length

  let x0: number // 文字とボタンの左端
  let edge: number // 右の余白
  let base: number // 下の余白
  let x: number
  let y: number
  let w: number
  let h: number
  let size: number
  let cx: number
  let cy: number
  if (isNarrow) {
    edge = x0 = clamp(W * 0.055, 18, 60)
    const top = Math.max(clear + 6, 34)
    base = 30
    const foot = Math.max(146, base + below + 20)
    const nameHeight = clamp(H * 0.19, 96, 210)
    const ratio = clamp(natural, 0.8, 1)
    w = W - edge * 2
    h = w / ratio
    // 添え書きが長くて場所が足りないときは、写真より先に店名を小さくする
    const room = Math.max(H - top - foot - nameHeight, 130)
    if (h > room) {
      h = room
      w = Math.min(W - edge * 2, h * Math.max(ratio, 0.95))
    }
    x = W - edge - w
    y = Math.max(H - foot - h, top + 44)
    size = Math.min((W - edge * 2) * 0.84 / em, (y - top) * 0.62 / rows, H * 0.2)
    cx = W * 0.47
    cy = top + (y - top) * 0.56
  }
  else {
    edge = clamp(W * 0.036, 32, 90)
    x0 = clamp(W * 0.05, 40, 130)
    const top = Math.max(clear + (isShort ? 6 : 16), isShort ? 24 : 48)
    base = isShort ? 14 : clamp(H * 0.042, 24, 46)
    const foot = isShort ? Math.max(82, base + below + 8) : clamp(H * 0.145, 104, 170)
    const ratio = clamp(natural, 0.74, 1.38)
    h = H - top - foot
    w = h * ratio
    if (w > W * 0.59) {
      w = W * 0.59
      h = w / ratio
    }
    x = W - edge - w
    y = top + (H - top - foot - h) * 0.4
    const room = x + Math.min(56, w * 0.07) - x0 // 影は、写真の端に少しかかる
    size = Math.min(room * 0.93 / em, H * (rows > 1 ? 0.19 : 0.27), 330)
    const textWidth = em * size
    cx = Math.max(x0 + textWidth / 2 + size * 0.12, Math.min(x + 30 - textWidth / 2, x0 + room / 2))
    cy = H * 0.49
  }
  const textWidth = em * size
  const textHeight = size * LEADING * rows

  const pad = size * 0.34
  const bar = Math.max(9, 15 * u)
  const left = -textWidth / 2 - pad
  const mid = isNarrow ? textWidth * 0.28 : textWidth / 2 + pad * 0.72
  const right = isNarrow ? W * 0.56 : x + w * 0.93 - cx
  const under = textHeight / 2 + size * 0.1
  const sash = -textHeight / 2 - size * 0.16
  const bottom = isNarrow ? y + h * 0.74 - cy : Math.max(textHeight / 2 + size * 0.34, y + h * 0.84 - cy)
  const top = isNarrow ? 34 - cy : Math.min(sash - bar - size * 0.5, y - H * 0.03 - cy)
  // 狭い画面は、店名の行を桟で切らないよう、上の段を1枚にする
  const panes: Box[] = isNarrow
    ? [[left, top, right, under], [left, under + bar, mid, bottom], [mid + bar, under + bar, right, bottom], NO_PANE]
    : [[left, top, mid, sash - bar], [mid + bar, top, right, sash - bar], [left, sash, mid, bottom], [mid + bar, sash, right, bottom]]

  const px = {
    '--photo-x': x,
    '--photo-y': y,
    '--photo-w': w,
    '--photo-h': h,
    '--left': x0,
    '--edge': edge,
    '--name-size': size,
    '--name-y': cy,
    '--base': base,
    '--lead-size': isNarrow ? 14 : clamp(16 * u, 15, 20),
    '--lead-room': x - x0 - 24, // 横長の画面で、添え書きを写真の手前で折り返す幅
  }
  return {
    width: W,
    height: H,
    unit: u,
    isNarrow,
    isShort,
    photo: { x, y, width: w, height: h },
    lines,
    size,
    center: [cx, cy],
    textWidth,
    textHeight,
    panes,
    vars: Object.fromEntries(Object.entries(px).map(([key, value]) => [key, `${value}px`])),
  }
}
