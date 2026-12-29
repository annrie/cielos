// 1階の窓。WordPress のメニューの先頭から、ホームを除いた4つまでを並べる

import { isSafe } from '../heroButton'

/** 窓の中の人と家具。viewBox は 0 0 120 84 で、下の端が床 */
const SCENES = {
  work: 'M10 84V52h52v32zM18 52V38h22v14M44 52l7-15 10 3-6 12M77.5 33a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M73 84V57q0-12 13-12t13 12v27z',
  gallery: 'M30 24h22v18H30zM58 14h30v28H58zM94 24h20v18H94zM63 56a7 7 0 1 0 14 0a7 7 0 1 0-14 0M59 84v-8q0-11 11-11t11 11v8z',
  meet: 'M29.5 36a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M25 84V60q0-12 13-12t13 12v24zM79.5 36a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M75 84V60q0-12 13-12t13 12v24zM48 60h30v6H48z',
  desk: 'M4 60h70v24H4zM31.5 35a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M27 60v-3q0-11 13-11t13 11v3zM88.5 31a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M84 84V55q0-12 13-12t13 12v29z',
  read: 'M35.5 31a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M31 84V55q0-12 13-12t13 12v29zM54 48l14-5v19l-14 5zM70 43l14 5v19l-14-5zM92 84v-9h18v9zM100 75q-12-6-10-18 10 2 10 12 0-14 11-18 3 14-9 24z',
  walk: 'M31.5 31a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M27 84V55q0-12 13-12t13 12v29zM55 66h16v14H55zM85 84v-9h20v9zM94 75q-13-7-11-21 11 3 11 14 0-17 12-21 4 17-10 28z',
}
type Scene = keyof typeof SCENES

/** 項目の名前から絵を選ぶ。上から順に見る */
const MATCHES: [RegExp, Scene][] = [
  [/問い?合わ?せ|相談|予約|申し?込|受付|窓口|contact|support|reserv/i, 'desk'],
  [/採用|求人|募集|リクルート|recruit|career|jobs/i, 'meet'],
  [/実績|事例|作品|ギャラリー|works|case|gallery|portfolio|showcase/i, 'gallery'],
  [/記事|お知らせ|新着|ニュース|ブログ|コラム|資料|news|blog|column|article|journal/i, 'read'],
  [/事業|サービス|製品|商品|業務|メニュー|service|product|business|solution|form/i, 'work'],
]
/** どれにも当てはまらない項目。続くときは、違う絵を順に出す */
const OTHERS: Scene[] = ['walk', 'meet', 'read', 'desk']

export function scenesFor(labels: string[]) {
  let others = 0
  return labels.map((label) => {
    const [, scene] = MATCHES.find(([words]) => words.test(label)) ?? []
    return SCENES[scene ?? OTHERS[others++ % OTHERS.length]]
  })
}

export interface MenuItem {
  label: string
  url: string
  newTab: boolean
}

/** library/hero.php が data-menu で渡す項目。無いときや読めないときは、人影だけの窓になる */
export function readMenu(json: string | undefined): MenuItem[] {
  if (!json)
    return []
  try {
    const items: MenuItem[] = JSON.parse(json)
    return items.filter(({ label, url }) => label && url && isSafe(url)).slice(0, 4)
  }
  catch (error) {
    console.warn('[hero] Could not read the menu settings:', error)
    return []
  }
}
