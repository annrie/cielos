// 写真が主役のヒーロー(window / cloth / mist)が使う写真。カスタマイザーで選び、library/hero.php が data-photo で渡す

/** 夜の写真の色。moon=月夜 / glow=夕焼け / keep=そのまま(夕景や夜景の写真向け) */
export type NightTone = 'moon' | 'glow' | 'keep'

export interface PhotoSettings {
  src?: string
  alt?: string
  position?: string // 残す位置。「left top」「center center」など
  night?: string // NightTone か auto
}

/** 種類ごとに同梱している写真。写真を選んでいないサイトで使う */
export interface OwnPhoto {
  file: string
  alt: string
  focus: [number, number]
  night: NightTone // 「おまかせ」のときの夜の色。選んだ写真にも使う
}

export interface HeroPhoto {
  src: string
  alt: string
  focus: [number, number] // 残す位置。0 は左端(上端)、1 は右端(下端)。CSS の object-position と同じ数え方
  night: NightTone
}

const EDGE: Record<string, number> = { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 }
const TONES: readonly string[] = ['moon', 'glow', 'keep']

export function readPhoto(json: string | undefined): PhotoSettings {
  try {
    return JSON.parse(json || '{}') ?? {}
  }
  catch (error) {
    console.warn('[hero] Could not read the photo settings:', error)
    return {}
  }
}

export function photoOf({ src, alt = '', position = '', night = '' }: PhotoSettings = {}, own: OwnPhoto, themeUri = ''): HeroPhoto {
  const tone = TONES.includes(night) ? night as NightTone : own.night
  const [x, y] = position.split(' ')
  return src
    ? { src, alt, focus: [EDGE[x] ?? 0.5, EDGE[y] ?? 0.5], night: tone }
    : { src: `${themeUri}/src/assets/images/hero/${own.file}.webp`, alt: own.alt, focus: own.focus, night: tone }
}

/** canvas と WebGL に渡せる写真か。別のドメインの写真は、相手が許していないと画素を読めない */
export interface LoadedPhoto {
  image: HTMLImageElement
  isReadable: boolean
}

/** 写真を読む。読めなければ null を返し、写真の無いまま続ける */
export async function loadPhoto(src: string): Promise<LoadedPhoto | null> {
  const load = async (isShared: boolean) => {
    const image = new Image()
    if (isShared)
      image.crossOrigin = 'anonymous'
    image.src = src
    await image.decode()
    return image
  }
  const isAway = new URL(src, location.href).origin !== location.origin
  try {
    return { image: await load(isAway), isReadable: true }
  }
  catch (error) {
    if (isAway) {
      // 見せるだけならできることがある
      const image = await load(false).catch(() => null)
      if (image)
        return { image, isReadable: false }
    }
    console.warn('[hero] Could not load the photo:', error)
    return null
  }
}

/** 幅と高さの枠いっぱいに切り出す範囲。[左, 上, 幅, 高さ](写真の画素) */
export function cropOf({ naturalWidth, naturalHeight }: HTMLImageElement, width: number, height: number, [x, y]: [number, number]): [number, number, number, number] {
  const k = Math.min(naturalWidth / width, naturalHeight / height)
  const [w, h] = [width * k, height * k]
  return [(naturalWidth - w) * x, (naturalHeight - h) * y, w, h]
}
