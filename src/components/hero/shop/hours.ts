// 扉の札。サイトの明暗ではなく、カスタマイザーの営業時間と定休日に従う

import type { Translate } from '../../../words'

const TRADES = ['bread', 'cafe', 'flower', 'book', 'other'] as const
export type Trade = typeof TRADES[number]

/** library/hero.php が data-shop で渡す設定 */
export interface ShopSettings {
  trade: Trade
  open: string // 10:00。開店か閉店が空なら、時間を決めていない店
  close: string
  closed: number[] // 定休日。0 が日曜
  zone: string // WordPress のタイムゾーン。Asia/Tokyo か +09:00。空なら見る人の時計に合わせる
  days: string[] // 日曜から土曜までの短い名前
}

export interface Sign {
  state: string
  line: string
  isOpen: boolean
}

// +09:00 の形は、Intl が受け付けないブラウザがあるので自分で計算する
const OFFSET = /^([+-])(\d\d):(\d\d)$/
const TIME = /^(?:[01]\d|2[0-3]):[0-5]\d$/
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function readShop(json: string | undefined): ShopSettings {
  let given: Partial<ShopSettings> = {}
  try {
    given = JSON.parse(json || '{}') ?? {}
  }
  catch (error) {
    console.warn('[hero] Could not read the shop settings:', error)
  }
  let zone = String(given.zone ?? '')
  try {
    if (zone && !OFFSET.test(zone))
      new Intl.DateTimeFormat('en-US', { timeZone: zone }).format()
  }
  catch (error) {
    console.warn('[hero] Could not read the time zone:', error)
    zone = ''
  }
  const time = (value: unknown) => typeof value === 'string' && TIME.test(value) ? value : ''
  return {
    trade: TRADES.find(trade => trade === given.trade) ?? 'other',
    open: time(given.open),
    close: time(given.close),
    closed: Array.isArray(given.closed) ? given.closed : [],
    zone,
    days: Array.isArray(given.days) && given.days.length === 7 ? given.days : DAYS,
  }
}

/** 店のある場所の曜日と、0時からの分 */
export function shopTime(zone: string, now = new Date()) {
  const [, sign, hours, minutes] = zone.match(OFFSET) ?? []
  if (sign) {
    const at = new Date(now.getTime() + (sign === '-' ? -1 : 1) * (Number(hours) * 60 + Number(minutes)) * 60_000)
    return { day: at.getUTCDay(), minute: at.getUTCHours() * 60 + at.getUTCMinutes() }
  }
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone || undefined, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const of = (type: string) => parts.find(part => part.type === type)?.value ?? ''
  return { day: DAYS.indexOf(of('weekday')), minute: Number(of('hour')) * 60 + Number(of('minute')) }
}

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
const shown = (time: string) => time.replace(/^0/, '')

export function signOf({ open, close, closed, days }: ShopSettings, { day, minute }: { day: number, minute: number }, isNight: boolean, t: Translate): Sign {
  // 時間を決めていない店は、開いているとも閉まっているとも言わず、あいさつだけを出す
  if (!open || !close)
    return { state: isNight ? t('See you soon') : t('Welcome'), line: '', isOpen: true }

  const [from, to] = [minutesOf(open), minutesOf(close)]
  const isLate = to <= from
  const works = (d: number) => !closed.includes((d + 7) % 7)
  // 夜中をまたぐ店は、前の日の続きのこともある
  if ((works(day) && minute >= from && (isLate || minute < to)) || (isLate && works(day - 1) && minute < to))
    return { state: t('Open'), line: from === to ? t('24 hours') : t('until %s', shown(close)), isOpen: true }

  const state = works(day) ? t('Closed') : t('Closed today')
  for (let i = 0; i < 8; i++) {
    if (works(day + i) && (i || minute < from)) {
      const line = [t('Opens at %s', shown(open)), t('Opens at %s tomorrow', shown(open))][i]
        ?? t('Opens %1$s at %2$s', days[(day + i) % 7], shown(open))
      return { state, line, isOpen: false }
    }
  }
  return { state, line: '', isOpen: false }
}
