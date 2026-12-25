// 店の中と店先の絵。店の種類ごとに、棚とカウンターの品・店先の品・ガラスの印・店の人の帽子が替わる
import type { Trade } from './hours'

const [HONEY, RUST, WHEAT, RED, SEA, CREAM, COCOA, LEAF, WOOD, LEG, IRON, SKIN, SKIN_SHADE, HAIR] = [
  'honey',
  'rust',
  'wheat',
  'red',
  'sea',
  'cream',
  'cocoa',
  'leaf',
  'wood',
  'leg',
  'iron',
  'skin',
  'skin-shade',
  'hair',
].map(name => `var(--hero-shop-${name})`)

/** 棚の品。左下を 0 として上へ描く */
const GOODS = {
  jar: { wide: 40, art: `<path d="M3 0V-32Q3-39 9-41H31Q37-39 37-32V0Z" fill="${WHEAT}"/><path d="M8-49H32V-42H8Z" fill="${RUST}"/><path d="M3-27H37V-11H3Z" fill="${CREAM}"/>` },
  tin: { wide: 36, art: `<path d="M0-38H36V0H0Z" fill="${SEA}"/><path d="M-1-44H37V-37H-1Z" fill="${RUST}"/><circle cx="18" cy="-19" r="9" fill="${CREAM}"/>` },
  bottle: { wide: 22, art: `<path d="M1 0V-36Q1-45 7-49V-66H15V-49Q21-45 21-36V0Z" fill="${SEA}"/><path d="M1-29H21V-12H1Z" fill="${CREAM}"/>` },
  wine: { wide: 22, art: `<path d="M1 0V-36Q1-45 7-49V-66H15V-49Q21-45 21-36V0Z" fill="${RUST}"/><path d="M1-29H21V-12H1Z" fill="${WHEAT}"/>` },
  loaf: { wide: 62, art: `<path d="M0 0Q-3-35 31-36T62 0Z" fill="${HONEY}"/><path d="M17-27l8 13M30-30l8 13M43-27l7 11" fill="none" stroke="${CREAM}" stroke-width="3.5" stroke-linecap="round"/>` },
  basket: { wide: 58, art: `<path d="M12-20L19-66Q24-71 29-65L25-20ZM27-20L38-72Q45-74 47-67L38-20Z" fill="${WHEAT}"/><path d="M1-31H57L51 0H7Z" fill="${RUST}"/><path d="M4-21H54M6-10H52" stroke="${HONEY}" stroke-width="3"/>` },
  box: { wide: 48, art: `<path d="M0-36H48V0H0Z" fill="${RED}"/><path d="M20-36H28V0H20Z" fill="${CREAM}"/><path d="M24-36q-14-13-15-4t15 4q14-13 15-4t-15 4" fill="${CREAM}"/>` },
  books: { wide: 58, art: `<path d="M0-52H11V0H0Z" fill="${SEA}"/><path d="M12-46H22V0H12Z" fill="${CREAM}"/><path d="M23-55H35V0H23Z" fill="${RED}"/><path d="M36-44H45V0H36Z" fill="${RUST}"/><path d="M45-1L54-48 63-46 55 0Z" fill="${WHEAT}"/>` },
  plant: { wide: 46, art: `<path d="M23-22Q3-30 1-52 21-50 24-30 24-58 40-68 49-46 27-24 40-38 52-34 46-20 25-20Z" fill="${SEA}"/><path d="M8-22H39L34 0H13Z" fill="${CREAM}"/>` },
  cups: { wide: 36, art: `<path d="M3-15H31L28 0H6ZM5-30H29L27-16H7ZM3-45H31L28-31H6Z" fill="${CREAM}"/><path d="M4-23H30M4-38H31M4-8H29" stroke="${RED}" stroke-width="2.5"/>` },
  pot: { wide: 66, art: `<path d="M10-6Q3-40 32-41T54-6Q52 0 44 0H20Q12 0 10-6Z" fill="${CREAM}"/><path d="M52-28Q62-30 66-39L70-36Q67-20 53-14ZM11-32Q-4-34-2-20T12-9" fill="none" stroke="${CREAM}" stroke-width="5"/><path d="M20-41Q32-52 44-41ZM29-48a4 4 0 1 1 6 0" fill="${RED}"/>` },
  vase: { wide: 36, art: `<path d="M18-26Q10-46 6-54M18-26V-62M18-26Q26-44 31-52" stroke="${SEA}" stroke-width="3" fill="none"/><circle cx="6" cy="-56" r="7" fill="${RED}"/><circle cx="18" cy="-65" r="8" fill="${CREAM}"/><circle cx="31" cy="-55" r="7" fill="${WHEAT}"/><path d="M8-28H28Q34-10 25 0H11Q2-10 8-28Z" fill="${HONEY}"/>` },
  croissant: { wide: 58, art: `<path d="M1-3Q-2-22 13-29 29-38 45-29 60-22 57-3 50-13 41-11 35-19 29-19 23-19 17-11 8-13 1-3Z" fill="${HONEY}"/><path d="M14-28L19-13M29-33V-20M44-28L39-13" stroke="${CREAM}" stroke-width="3" stroke-linecap="round"/>` },
  toast: { wide: 52, art: `<path d="M6 0V-27Q-3-32 2-41 8-49 26-49T50-41Q55-32 46-27V0Z" fill="${HONEY}"/><path d="M12-6V-27Q5-32 9-38 14-43 26-43T43-38Q47-32 40-27V-6Z" fill="${CREAM}"/>` },
  buns: { wide: 92, art: `<path d="M6-8Q6-28 20-28T34-8ZM32-8Q32-30 46-30T60-8ZM58-8Q58-28 72-28T86-8Z" fill="${HONEY}"/><path d="M14-22q6-4 12 0M40-24q6-4 12 0M66-22q6-4 12 0" stroke="${CREAM}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0-9H92L86 0H6Z" fill="${RUST}"/>` },
  dome: { wide: 80, art: `<path d="M8-8Q6-54 40-56T72-8Z" fill="${CREAM}" opacity=".75"/><circle cx="40" cy="-59" r="5" fill="${RUST}"/><path d="M16-8Q16-26 28-26T40-8ZM40-8Q40-28 53-28T66-8Z" fill="${HONEY}"/><path d="M2-8H78L74 0H6Z" fill="${RUST}"/>` },
  cake: { wide: 62, art: `<path d="M9-34H53V-12H9Z" fill="${RUST}"/><path d="M7-40H55V-32Q51-24 47-32 43-24 39-32 35-22 31-32 27-24 23-32 19-24 15-32 11-26 7-32Z" fill="${CREAM}"/><circle cx="19" cy="-44" r="5" fill="${RED}"/><circle cx="31" cy="-44" r="5" fill="${RED}"/><circle cx="43" cy="-44" r="5" fill="${RED}"/><path d="M2-12H60V-7H36V-4H46V0H16V-4H26V-7H2Z" fill="${SEA}"/>` },
  beans: { wide: 40, art: `<path d="M3 0V-34Q3-40 9-42H31Q37-40 37-34V0Z" fill="${CREAM}"/><path d="M5-2V-27H35V-2Z" fill="${COCOA}"/><path d="M8-50H32V-42H8Z" fill="${RUST}"/>` },
  tulip: { wide: 58, art: `<path d="M29-28L11-58M29-28L23-66M29-28L36-68M29-28L49-58" stroke="${LEAF}" stroke-width="3.5"/><path d="M4-56Q2-70 6-70L11-64 16-70Q20-68 18-56 11-50 4-56ZM16-66Q14-80 18-80L23-74 28-80Q32-78 30-66 23-60 16-66ZM29-68Q27-82 31-82L36-76 41-82Q45-80 43-68 36-62 29-68ZM42-56Q40-70 44-70L49-64 54-70Q58-68 56-56 49-50 42-56Z" fill="${RED}"/><path d="M10-34H48L43 0H15Z" fill="${SEA}"/>` },
  daisy: { wide: 58, art: `<path d="M29-28L12-52M29-28L29-62M29-28L47-52" stroke="${LEAF}" stroke-width="3.5"/><circle cx="12" cy="-54" r="11" fill="${CREAM}"/><circle cx="29" cy="-67" r="12" fill="${CREAM}"/><circle cx="47" cy="-54" r="11" fill="${CREAM}"/><circle cx="12" cy="-54" r="4.5" fill="${WHEAT}"/><circle cx="29" cy="-67" r="5" fill="${WHEAT}"/><circle cx="47" cy="-54" r="4.5" fill="${WHEAT}"/><path d="M10-34H48L43 0H15Z" fill="${RUST}"/>` },
  fern: { wide: 50, art: `<path d="M25-22Q5-34 2-58 22-54 26-32 26-60 42-70 50-48 28-26 40-40 52-36 46-22 26-22Z" fill="${LEAF}"/><path d="M8-24H42L37 0H13Z" fill="${HONEY}"/>` },
  spines: { wide: 70, art: `<path d="M0-56H12V0H0Z" fill="${RED}"/><path d="M13-50H22V0H13Z" fill="${CREAM}"/><path d="M23-58H37V0H23Z" fill="${SEA}"/><path d="M38-48H47V0H38Z" fill="${WHEAT}"/><path d="M48-54H58V0H48Z" fill="${RUST}"/><path d="M59-50H69V0H59Z" fill="${SEA}"/><path d="M2-44h8M25-46h10M50-42h6M2-12h8M25-12h10" stroke="${CREAM}" stroke-width="2.5"/>` },
  stack: { wide: 64, art: `<path d="M2-11H62V0H2Z" fill="${SEA}"/><path d="M6-22H58V-12H6Z" fill="${CREAM}"/><path d="M0-34H60V-23H0Z" fill="${RED}"/><path d="M9-44H54V-35H9Z" fill="${WHEAT}"/>` },
  cover: { wide: 40, art: `<path d="M0-54H38V0H0Z" fill="${SEA}"/><circle cx="19" cy="-34" r="9" fill="${WHEAT}"/><path d="M8-12H30M8-18H30" stroke="${CREAM}" stroke-width="3"/>` },
} satisfies Record<string, { wide: number, art: string }>
type Good = keyof typeof GOODS

/** 棚の上の段と下の段('-' はすき間。端まで並べたら先頭に戻る)、カウンターの左右に置く品、店の人の帽子 */
const STOCK: Record<Trade, { rows: [string, string], desk: [Good, Good], hat: boolean }> = {
  bread: { rows: ['toast toast loaf - basket croissant croissant - buns loaf - toast basket - jar jar croissant -', 'buns - croissant croissant toast - loaf loaf basket - buns toast -'], desk: ['basket', 'dome'], hat: true },
  cafe: { rows: ['cups cups pot - beans beans beans - cake cups - tin pot - beans cups cups plant -', 'beans beans tin - cups cups cake - pot beans tin - cups plant -'], desk: ['pot', 'cake'], hat: true },
  flower: { rows: ['tulip daisy fern - vase tulip - daisy fern vase - tulip daisy fern -', 'daisy tulip - fern vase daisy - tulip fern - daisy vase tulip -'], desk: ['daisy', 'tulip'], hat: false },
  book: { rows: ['spines books spines cover cover books spines stack spines books vase spines cover books', 'books spines stack spines books spines cover cover spines books stack spines'], desk: ['stack', 'cover'], hat: false },
  other: { rows: ['plant jar jar tin - loaf loaf basket - books pot cups - wine bottle wine box - jar tin vase', 'books tin tin - bottle bottle wine - box jar jar plant - loaf basket - cups cups pot - vase box jar'], desk: ['vase', 'dome'], hat: false },
}

const put = (art: string, x: number, y: number, scale = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})">${art}</g>`
const good = (name: Good, x: number, y: number, scale = 1) => put(GOODS[name].art, x, y, scale)

/** 店先の品。viewBox は 0 0 200 170 で、下の端が足もと */
export const FRONT: Record<Trade, string> = {
  bread: `<path d="M22 96V170M178 96V170M22 146H178" stroke="${LEG}" stroke-width="9"/>${good('loaf', 34, 142, 0.95)}${good('buns', 96, 142, 0.82)}<path d="M8 88H192V101H8Z" fill="${WOOD}"/><path d="M14 101H186V113Q175 124 164 113 153 124 142 113 131 124 121 113 110 124 100 113 89 124 78 113 67 124 57 113 46 124 35 113 25 124 14 113Z" fill="${CREAM}"/>${good('basket', 12, 88, 1.05)}${good('toast', 78, 88, 0.95)}${good('croissant', 130, 88, 1.02)}`,
  cafe: `<path d="M66 82V166M40 170Q66 154 92 170" stroke="${IRON}" stroke-width="7" fill="none"/><path d="M8 74H124V84H8Z" fill="${WOOD}"/>${good('cups', 22, 74, 0.55)}<path d="M62 74Q58 52 60 50H94Q96 60 90 74Z" fill="${CREAM}"/><path d="M94 54q13-2 11 8t-14 7" fill="none" stroke="${CREAM}" stroke-width="5"/><path d="M70 42q-6-8 0-15t0-14M84 42q-6-8 0-15t0-14" fill="none" stroke="${CREAM}" stroke-width="3.5" stroke-linecap="round"/><path d="M136 118H190M142 118L136 170M184 118L190 170M184 118V46" stroke="${RED}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M184 50Q160 46 158 62V100" stroke="${RED}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M132 110H192V121H132Z" fill="${WOOD}"/>`,
  flower: `${good('fern', 0, 118, 1.25)}<path d="M4 118H196V130H4Z" fill="${WOOD}"/><path d="M16 130V170M184 130V170" stroke="${LEG}" stroke-width="9"/>${good('daisy', 64, 118, 1.2)}${good('tulip', 128, 118, 1.2)}${good('tulip', 28, 170, 0.95)}${good('fern', 84, 170, 0.8)}${good('daisy', 124, 170, 0.92)}`,
  book: `<path d="M10 62H190V72H10Z" fill="${WOOD}"/><path d="M10 72V160M190 72V160" stroke="${LEG}" stroke-width="9"/>${good('spines', 16, 62, 0.82)}${good('books', 76, 62, 0.82)}${good('spines', 126, 62, 0.82)}<path d="M10 102H190V111H10ZM10 150H190V159H10Z" fill="${WOOD}"/>${good('cover', 20, 150, 0.68)}${good('cover', 52, 150, 0.68)}${good('stack', 84, 150, 0.72)}${good('cover', 136, 150, 0.68)}<path d="M14 72H186V102H14Z" fill="${CREAM}"/><path d="M28 87H172" stroke="${RED}" stroke-width="6" stroke-dasharray="20 9"/><circle cx="32" cy="164" r="7" fill="${IRON}"/><circle cx="168" cy="164" r="7" fill="${IRON}"/>`,
  other: `${good('plant', 8, 170, 2)}${good('fern', 104, 170, 1.5)}`,
}

/** 店名の上に、同じ絵の具で書く印。viewBox は 0 0 48 48 */
export const EMBLEM: Record<Trade, string> = {
  bread: '<path d="M9 43V23Q1 18 5 11 10 4 24 4T43 11Q47 18 39 23V43Z"/><path class="is-cut" d="M14.5 37V21Q8 17 11 13 14 9.5 24 9.5T37 13Q40 17 33.5 21V37Z"/>',
  cafe: '<path d="M7 20H35V31Q35 41 25 41H17Q7 41 7 31Z"/><path class="is-line" d="M35 23q8-1 8 5t-9 7M15 15q-4-4 0-8M26 15q-4-4 0-8"/>',
  flower: '<path d="M13 9L19 14 24 5 29 14 35 9Q38 27 24 27T13 9Z"/><path class="is-line" d="M24 26V44"/><path d="M24 43Q8 43 8 30 22 30 24 43ZM24 43Q40 43 40 30 26 30 24 43Z"/>',
  book: '<path d="M23 14Q14 7 3 10V37Q14 34 23 41ZM25 14Q34 7 45 10V37Q34 34 25 41Z"/><path class="is-cut" d="M8 17q6-1 10 2M8 24q6-1 10 2M40 17q-6-1-10 2M40 24q-6-1-10 2"/>',
  other: '',
}

const HAT = `<path d="M-29-154Q-36-190 0-190T29-154Q0-166-29-154Z" fill="${CREAM}"/>`
const FRINGE = `<path d="M-28-142Q-33-178 0-178T28-142Q24-158 6-160-14-158-28-142Z" fill="${HAIR}"/>`
/** カウンターの向こうで手を挙げている店の人。足もとを 0 とする */
const keeperArt = (hasHat: boolean) => `<path d="M-48 0V-76Q-48-114-16-120H16Q48-114 48-76V0Z" fill="${SEA}"/><path d="M57-90L73-146" stroke="${SKIN}" stroke-width="17" stroke-linecap="round"/><path d="M73-156l-10-6" stroke="${SKIN}" stroke-width="8" stroke-linecap="round"/><circle cx="75" cy="-156" r="11" fill="${SKIN}"/><path d="M36-100L57-88" stroke="${SEA}" stroke-width="27" stroke-linecap="round"/><path d="M-10-128H10V-116Q0-106-10-116Z" fill="${SKIN_SHADE}"/><circle cx="0" cy="-146" r="27" fill="${HAIR}"/><path d="M-22-152H22V-143Q20-120 0-120T-22-143Z" fill="${SKIN}"/>${hasHat ? HAT : FRINGE}<path d="M-27-117L-20-119-18-82H18L20-119 27-117 30-70V0H-30V-70Z" fill="${CREAM}"/><path d="M-9-145v3M9-145v3M-7-133q7 6 14 0" fill="none" stroke="${HAIR}" stroke-width="3" stroke-linecap="round"/>`

/** 棚の1段。x から end まで品を並べ、店の人とカウンターに隠れる所(clear)は飛ばす */
function shelf(row: string, x: number, end: number, y: number, scale: number, clear = [0, 0]) {
  let marks = `<path d="M${x} ${y}H${end}V${y + 9 * scale}H${x}Z" fill="var(--hero-shop-shelf)"/><path d="M${x} ${y + 9 * scale}H${end}V${y + 15 * scale}H${x}Z" fill="var(--hero-shop-shelf-shade)"/>`
  const names = row.split(' ')
  let at = x + 16 * scale
  for (let i = 0; ; i++) {
    const name = names[i % names.length]
    if (name === '-') {
      at += 20 * scale
      continue
    }
    const { wide } = GOODS[name as Good]
    if (at + wide * scale > clear[0] && at < clear[1])
      at = clear[1]
    if (at + wide * scale > end - 8 * scale)
      return marks
    marks += good(name as Good, at, y, scale)
    at += (wide + 9) * scale
  }
}

export interface Room {
  width: number
  height: number
  scale: number
  shelves: [number, number] // 棚の左右の端。width に対する比
  counter?: [number, number]
  keeper?: number
}

/** 棚・品・店の人。奥の壁は入れない(昼のガラスに薄く重ねるとき、壁まで重ねると映った空が濁る) */
export function roomArt(trade: Trade, { width, height, scale, shelves, counter, keeper }: Room) {
  const { rows, desk, hat } = STOCK[trade]
  const [from, to] = shelves.map(v => v * width)
  const [left, right] = (counter ?? [0, 0]).map(v => v * width)
  const at = (keeper ?? 0) * width
  let marks = shelf(rows[0], from, to, height - 172 * scale, scale, keeper ? [at - 66 * scale, at + 104 * scale] : undefined)
    + shelf(rows[1], from, to, height - 78 * scale, scale, counter ? [left - 14 * scale, right + 14 * scale] : undefined)
  if (keeper)
    marks += put(keeperArt(hat), at, height - 40 * scale, scale * 1.08)
  if (counter) {
    const y = height - 104 * scale
    const cells = Math.max(2, Math.round((right - left) / (92 * scale)))
    const cell = (right - left) / cells
    marks += `<path d="M${left} ${y}H${right}V${height}H${left}Z" fill="var(--hero-shop-counter)"/>`
    for (let i = 0; i < cells; i++)
      marks += `<rect x="${left + (i + 0.14) * cell}" y="${y + 24 * scale}" width="${0.72 * cell}" height="${70 * scale}" rx="${4 * scale}" fill="var(--hero-shop-counter-panel)"/>`
    marks += `<path d="M${left - 12 * scale} ${y - 12 * scale}H${right + 12 * scale}V${y}H${left - 12 * scale}Z" fill="var(--hero-shop-counter-top)"/>`
    marks += good(desk[0], left + 14 * scale, y - 12 * scale, scale) + good(desk[1], right - 96 * scale, y - 12 * scale, scale)
  }
  return marks
}

/** 天井から下がる赤いランプ。灯る順に index を振る */
export function lampArt(x: number, drop: number, scale: number, index: number) {
  return put(`<path d="M44.5-60h3V${drop}h-3z" fill="var(--hero-shop-lamp-cord)"/><ellipse class="hero-shop__bulb" style="--i:${index}" cx="46" cy="${drop + 35}" rx="17" ry="12"/><path d="M36 ${drop}H56L58 ${drop + 7}Q88 ${drop + 12} 92 ${drop + 35}H0Q4 ${drop + 12} 34 ${drop + 7}Z" fill="${RED}"/>`, x - 46 * scale, 0, scale)
}

export const svgOf = (width: number, height: number, art: string) => `<svg viewBox="0 0 ${width.toFixed(1)} ${height.toFixed(1)}" aria-hidden="true">${art}</svg>`
