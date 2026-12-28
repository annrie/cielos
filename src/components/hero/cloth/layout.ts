// 「風の布」の置き方。布の形は、写真の縦横比から決める。単位は CSS の px

import type { NameLines } from '../photo/name'
import type { Room } from '../photo/usePhotoStage'
import { clamp } from '../drawing'
import { wrapText } from '../photo/name'

export const LEADING = 1.12
/** 添え書きの行の高さと字の間。字の大きさに対する比 */
export const LEAD_LEADING = 1.5
export const LEAD_SPACE = 0.06

/** 切り替えの札の高さのうち、布の見本を除いた分(余白と1行の文字) */
const FLIP_PLAIN = 72
/** スマホの布の揺れを合わせる手本。パソコン(1440×900)の布の幅と高さ */
const [FULL_WIDTH, FULL_HEIGHT] = [890, 720]
/** 画面の外へ出た札と、画面のふちとの間。傾いても見えない長さ */
export const TAG_CLEAR = 30

/** 札の位置。x は中心、drop はロープから下がる長さ */
export interface Spot { x: number, drop: number }

export interface ClothPlace {
  width: number
  height: number
  isNarrow: boolean
  isShort: boolean
  isSmall: boolean // スマホか、縦に持ったタブレット。昼の布の揺れを見えやすくする
  // 布の左・上・幅・高さ・余白
  x: number
  y: number
  w: number
  h: number
  margin: number
  // 布の左上から数えた置き場所。y は行の中心(店名はかたまりの中心、添え書きは1行目の中心)
  photo: { x: number, y: number, width: number, height: number }
  name: { lines: string[], size: number, x: number, y: number }
  lead: { lines: string[], size: number, x: number, y: number }
  sag: number // ロープのたるみ
  sway: number // 風の強さに掛ける数。パソコンの布が 1
  stroke: number // なでた長さに掛ける数。パソコンの布が 1
  pegs: number // 洗濯ばさみの数
  low: number // 狭い画面で札を並べる、下のロープの高さ。0 なら無い
  get: Spot
  flip: Spot
  tag: number // 札の幅
  hasPreview: boolean // 切り替えの札に、次の布の見本を刷る高さがあるか
  trip: number // 切り替えで布が流れる距離
  vars: Record<string, string>
}

export interface ClothText {
  names: { one: NameLines, two: NameLines }
  tagline: string
  /** 添え書きの幅。字の大きさに対する比 */
  leadEm: (line: string) => number
  hasGet: boolean
  aside: number // 狭い画面で、右下の問い合わせボタン(ai-chat-proto)のために空ける幅
}

/** ロープの高さ。まん中が少したるむ */
export const ropeAt = ({ y, sag, width }: ClothPlace, x: number) => y + sag * Math.sin(Math.PI * clamp(x / width))

export function arrange({ width: W, height: H, clear, foot: tagHeight, image }: Room, { names: { one, two }, tagline, leadEm, hasGet, aside }: ClothText): ClothPlace {
  const isNarrow = (W < 760 && W / H < 1.2) || W / H < 1
  const isShort = !isNarrow && H < 520 // 横向きのスマホ
  const isSmall = isNarrow || isShort
  const ratio = image ? image.naturalWidth / image.naturalHeight : 1.5
  const leadSize = isNarrow ? 13 : clamp(W / 1440 * 16, 14, 20)
  const leadRow = leadSize * LEAD_LEADING
  const wrapLead = (width: number) => tagline ? wrapText(tagline, line => leadEm(line) * leadSize, width) : []

  const edge = isNarrow ? clamp(W * 0.04, 14, 60) : clamp(W * 0.036, 32, 90)
  const y = isNarrow ? Math.max(62, clear + 4) : Math.max(isShort ? 50 : clamp(H * 0.09, 70, 100), clear + 12)
  // 狭い画面の札は、問い合わせボタンの左に並べる
  const right = isNarrow ? Math.max(edge, aside) : edge
  const tag = isNarrow ? Math.min(172, (W - edge - right - 12) / 2) : isShort ? 118 : clamp(W * 0.104, 132, 190)
  const x = isNarrow ? edge : clamp(W * 0.068, 40, 170)
  const foot = isNarrow ? Math.max(134, tagHeight + 36) : isShort ? 22 : clamp(H * 0.1, 56, 120)
  const sag = isNarrow ? 4 : 7

  let h = H - y - foot - sag
  let w: number
  let margin: number
  let photo: ClothPlace['photo']
  let name: ClothPlace['name']
  let lead: ClothPlace['lead']
  if (isNarrow) {
    w = W - edge * 2
    margin = 9
    const width = w - margin * 2
    const { lines, em } = (width - 12) / one.em < 40 ? two : one
    const size = Math.min((width - 12) / em, (lines.length > 1 ? 40 : 76) * clamp(W / 430, 1, 1.6))
    const leadLines = wrapLead(width - 12)
    const band = size * LEADING * lines.length + leadRow * leadLines.length + 24
    const height = Math.max(Math.min(h - band - margin, width / clamp(ratio, 0.7, 0.84)), 90)
    h = margin + height + band
    photo = { x: margin, y: margin, width, height }
    name = { lines, size, x: margin + 5, y: margin + height + 8 + size * 0.56 * lines.length }
    lead = { lines: leadLines, size: leadSize, x: margin + 7, y: h - 13 - leadSize * 0.6 - leadRow * (leadLines.length - 1) }
  }
  else if (ratio < 1.12) {
    // 縦や正方形の写真は、余白を左に取って店名を置く
    margin = h * 0.026
    const height = h - margin * 2
    let width = height * clamp(ratio, 0.66, 1.05)
    w = Math.min(W - x - edge - tag - 40, Math.max(width / 0.44, h * 1.36))
    width = Math.min(width, w * 0.6)
    const room = w - width - margin * 2
    const pad = room * 0.1
    const { lines, em } = one.em * 100 > room - pad * 2 ? two : one
    const wide = Math.min((room - pad * 1.6) / em, h * 0.26)
    const leadX = margin + pad * 0.6 + wide * 0.04
    const leadLines = wrapLead(w - width - margin - leadX - 16)
    const leadY = h - margin - leadSize * 1.6 - leadRow * (leadLines.length - 1)
    // 店名は、添え書きの上に収まる大きさと高さにする
    const floor = leadLines.length ? leadY - leadRow / 2 - 6 : h - margin
    const size = Math.min(wide, (floor - margin) / (LEADING * lines.length))
    photo = { x: w - margin - width, y: margin, width, height }
    name = { lines, size, x: margin + pad * 0.6, y: Math.min(h * 0.47, floor - size * LEADING * lines.length / 2) }
    lead = { lines: leadLines, size: leadSize, x: leadX, y: leadY }
  }
  else {
    margin = clamp(h * 0.024, 9, 24)
    let band = clamp(h * 0.19, 58, 200)
    let height = h - band - margin
    w = Math.min(W - x - edge - tag - 44, height * clamp(ratio, 1.2, 1.7) + margin * 2)
    const width = w - margin * 2
    if (width / height < 1.2) {
      height = width / 1.2
      h = margin + height + band
    }
    const inner = width - 12
    const leadWidth = leadEm(tagline) * leadSize
    const beside = Math.min(band * 0.86, (inner - (tagline ? leadWidth + 40 : 0)) / one.em)
    if (beside >= band * 0.48) { // 添え書きは店名の右に
      name = { lines: one.lines, size: beside, x: margin + 6, y: margin + height + band * 0.5 }
      lead = { lines: tagline ? [tagline] : [], size: leadSize, x: w - margin - 6 - leadWidth, y: margin + height + band * 0.5 + beside * 0.2 }
    }
    else { // 長い店名や添え書きは、上下に並べる
      const leadLines = wrapLead(inner)
      const size = Math.min(band * 0.54, inner / one.em)
      // 添え書きは下にそろえる。店名とくっつくときは、足りない分だけ写真を低くする
      const leadUp = leadSize * 1.15 + leadRow * (leadLines.length - 1)
      const more = Math.max(0, band * 0.36 + size * 0.5 + 3 + leadRow * 0.5 + leadUp - band)
      height -= more
      name = { lines: one.lines, size, x: margin + 6, y: margin + height + band * 0.36 }
      band += more
      lead = { lines: leadLines, size: leadSize, x: margin + 8, y: margin + height + band - leadUp }
    }
    photo = { x: margin, y: margin, width, height }
  }

  // 札は、広ければ横に2枚、狭ければ1枚目の下に2枚目
  const free = W - edge - (x + w)
  const low = isNarrow ? H - foot + 22 : 0
  let get: Spot
  let flip: Spot
  if (isNarrow) {
    get = { x: edge + tag / 2 + 2, drop: 0 }
    flip = { x: hasGet ? W - right - tag / 2 - 2 : (edge + W - right) / 2, drop: 0 }
  }
  else if (hasGet && free > tag * 2 + 60) {
    const gap = Math.min(34, (free - tag * 2) / 3)
    const left = x + w + (free - tag * 2 - gap) * 0.5
    get = { x: left + tag / 2, drop: 0 }
    flip = { x: left + tag * 1.5 + gap, drop: 0 }
  }
  else {
    get = { x: x + w + free / 2 + 8, drop: 0 }
    flip = { x: get.x, drop: hasGet ? Math.max(isShort ? 96 : 118, tagHeight + 14) : 0 }
  }

  const px = {
    '--sheet-x': x,
    '--sheet-y': y,
    '--sheet-w': w,
    '--sheet-h': h,
    '--photo-x': photo.x,
    '--photo-y': photo.y,
    '--photo-w': photo.width,
    '--photo-h': photo.height,
    '--name-x': name.x,
    '--name-y': name.y,
    '--name-size': name.size,
    '--lead-x': lead.x,
    '--lead-y': lead.y - leadRow / 2,
    '--lead-size': leadSize,
    '--tag': tag,
  }
  return {
    width: W,
    height: H,
    isNarrow,
    isShort,
    isSmall,
    x,
    y,
    w,
    h,
    margin,
    photo,
    name,
    lead,
    sag,
    // 動く幅は布の高さに比例する。スマホの低い布も、パソコンの布と同じくらい動かす
    sway: isSmall ? clamp(FULL_HEIGHT / h, 1, 1.7) : 1,
    stroke: isSmall ? Math.max(1, FULL_WIDTH / w) : 1,
    pegs: Math.max(3, Math.round(w / (isNarrow ? 118 : 200)) + 1),
    low,
    get,
    flip,
    tag,
    hasPreview: isNarrow || y + sag + flip.drop + FLIP_PLAIN + (tag - 20) * h / w < H,
    // 布と一緒に流れる札が、右でも左でも画面の外にいる間に、反対側へ移せる長さ
    trip: isNarrow ? W * 1.08 : W + tag + TAG_CLEAR * 2,
    vars: { ...Object.fromEntries(Object.entries(px).map(([key, value]) => [key, `${value}px`])), '--next': `${w / h}` },
  }
}
