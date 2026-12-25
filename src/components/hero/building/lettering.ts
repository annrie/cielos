// 社名の組み方。長い名前は、読みやすい所で最大4行に分ける。行の分け方は「airport」と「shop」も使う

const KIND = '株式会社|有限会社|合同会社|合資会社|合名会社|(?:一般|公益)(?:社団|財団)法人|医療法人(?:社団|財団)?|社会福祉法人|学校法人|特定非営利活動法人|NPO法人|[(（][株有][)）]|㈱|㈲'
const AROUND_KIND = new RegExp(`^(?:${KIND})\\s*|\\s*(?:${KIND})$`, 'g')
const MAX_LINES = 4

export interface Lettering {
  lines: string[]
  font: string // 大きさ 100px のときの font 指定
  size: number // CSS の px
  lead: number // 行送り。size に対する比
  isLatin: boolean
}

/** 窓に出すのは会社の種類を除いた名前。正式な名前は、入口の看板に普通の文字で出す */
export function coreName(name: string) {
  return name.replace(AROUND_KIND, '').trim() || name
}

/** 題字の書体(Lobster)で組める名前。アクセント付きの文字とキリル文字も入っている */
export const isLatinName = (name: string) => /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Common}\p{Script=Inherited}]+$/u.test(name) && !/[\u3000-\u30FF\uFF00-\uFFEF]/.test(name)
const familyOf = (name: string) => isLatinName(name) ? { weight: '400', family: 'Lobster' } : { weight: '700', family: 'Zen Kaku Gothic New' }

function covers({ unicodeRange }: FontFace, code: number) {
  return unicodeRange.split(',').some((range) => {
    const [from, to = from] = range.trim().replace(/^U\+/i, '').split('-').map(hex => Number.parseInt(hex, 16))
    return code >= from && code <= to
  })
}

/** 窓の字に使う書体を読む */
export function loadLettering(name: string) {
  const { weight, family } = familyOf(name)
  return loadLetters(name, weight, family)
}

/**
 * canvas に描く字の書体を読む。document.fonts.load() は、範囲が重なる束をすべて読むので、
 * 小さな束で足りる言葉でも漢字の束(435KB)まで読んでしまう。画面に出すときと同じく、
 * 字ごとに、あとから宣言した束を優先して選ぶ
 */
export async function loadLetters(text: string, weight: string, family = 'Zen Kaku Gothic New') {
  const faces = [...document.fonts].reverse().filter(face =>
    face.family.replace(/["']/g, '') === family && face.weight.replace('normal', '400') === weight)
  const needed = new Set([...text].map(letter => faces.find(face => covers(face, letter.codePointAt(0)!))))
  await Promise.all([...needed].map(face => face?.load()))
}

/** 漢字の続きを言葉に分ける。4字は2字ずつ(空野|工業)、5字からはブラウザの単語分けに頼る(社会|保険|労務士|事務所) */
function splitKanji(run: string) {
  if (run.trimEnd().length < 5 || !('Segmenter' in Intl))
    return /^\p{Script=Han}{4,}\s*$/u.test(run) ? run.match(/.{2}(?:.?\s*$)?/gu)! : [run]
  const words: string[] = []
  for (const { segment } of new Intl.Segmenter('ja', { granularity: 'word' }).segment(run)) {
    // 1字だけの切れ端は、前の言葉に付ける
    if (words.length && (segment.length === 1 || words[words.length - 1].length === 1))
      words[words.length - 1] += segment
    else
      words.push(segment)
  }
  return words
}

/** 漢字(と送りがな)・ひらがな・カタカナ・それ以外の文字の続き・記号1つ。後ろの空白も含める */
const WORD = /(?:[\p{Script=Han}ヶ]+\p{Script=Hiragana}*|\p{Script=Hiragana}+|[\p{Script=Katakana}ー]+|(?:(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー])[\p{L}\p{M}\p{N}&.'’-])+|\S)\s*/gu
/** 行の始めに置けない約物と、行の終わりに置けないかっこ */
const CLOSING = /^[、。，．・,:：」』）】〉》〕］”！？…!?)\]]/
const OPENING = /[「『（【〈《〔［“([]$/

/**
 * 行を分けてよい所で切る。空白のほか、日本語は字の種類が変わる所(あおぞら|在宅|クリニック)で切る。
 * 文全体を単語分けに渡すと「あ|おぞら」のように切れるので、単語分けは漢字の続きだけに使う
 */
export function pieces(name: string) {
  const words = (name.match(WORD) ?? [name]).flatMap(word => /^\p{Script=Han}/u.test(word) ? splitKanji(word) : [word])
  const bits: string[] = []
  for (const word of words) {
    if (bits.length && (CLOSING.test(word) || OPENING.test(bits[bits.length - 1])))
      bits[bits.length - 1] += word
    else
      bits.push(word)
  }
  return bits
}

/** いちばん長い行が最も短くなるように、count 行に分ける。分けられなければ null */
export function split(bits: string[], count: number, widthOf: (line: string) => number) {
  // best[i]: 先頭から i 個めまでを、いまの行数で組んだときの、最長の行の幅と切れ目
  let best = bits.map((_, i) => ({ width: widthOf(bits.slice(0, i + 1).join('')), cuts: [] as number[] }))
  for (let line = 1; line < count; line++) {
    best = bits.map((_, i) => {
      let found = { width: Infinity, cuts: [] as number[] }
      for (let j = 1; j <= i; j++) {
        const width = Math.max(best[j - 1].width, widthOf(bits.slice(j, i + 1).join('')))
        if (width < found.width)
          found = { width, cuts: [...best[j - 1].cuts, j] }
      }
      return found
    })
  }
  const { width, cuts } = best[bits.length - 1]
  if (!Number.isFinite(width))
    return null
  return { width, lines: [0, ...cuts].map((from, i) => bits.slice(from, cuts[i]).join('').trim()) }
}

/** 幅と高さに収まる中で、いちばん大きく組める分け方を選ぶ */
export function compose(name: string, g: CanvasRenderingContext2D, width: number, height: number): Lettering {
  const isLatin = isLatinName(name)
  const { weight, family } = familyOf(name)
  const font = `${weight} 100px "${family}", sans-serif`
  const lead = isLatin ? 1.02 : 1.09
  const bits = pieces(name)
  const known = new Map<string, number>()
  g.font = font
  const widthOf = (line: string) => {
    const text = line.trim()
    // 1字だけの行は作らない(約物は数えない)
    if (!isLatin && [...text.replace(/[^\p{L}\p{N}]/gu, '')].length < 2 && bits.length > 1)
      return Infinity
    if (!known.has(text))
      known.set(text, g.measureText(text).width / 100)
    return known.get(text)!
  }

  let best: Lettering = { lines: [name], font, size: width / (g.measureText(name).width / 100), lead, isLatin }
  best.size = Math.min(best.size, height / lead)
  for (let count = 2; count <= Math.min(MAX_LINES, bits.length); count++) {
    const parts = split(bits, count, widthOf)
    if (!parts)
      continue
    const size = Math.min(width / parts.width, height / (count * lead))
    if (size > best.size * 1.04)
      best = { ...best, lines: parts.lines, size }
  }
  return best
}
