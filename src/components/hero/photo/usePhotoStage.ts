// 写真が主役のヒーロー(window / cloth / mist)の進め方。写真と書体を待ち、サイトの明暗を追いかけ、動く間だけ描く。
// 何をどう描くかは、種類ごとの PhotoScene が受け持つ

import type { Ref } from 'vue'
import type { HeroPhoto, LoadedPhoto } from './settings'
import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { fitSceneMenu, isDark, sceneHeaderHeight, sceneMenuLeft, setTheme, watchSight } from '../useHeroScene'
import { loadPhoto } from './settings'
import './photo.css'

/** 部品の大きさ(CSS の px) */
export interface Room {
  width: number
  height: number
  clear: number // 上に重なる透明ヘッダーの高さ。無ければ 0
  menu: number // 重なるメニューの左端。無ければ右端
  foot: number // 添え書きとボタンの高さ。文の長さで変わる
  image: HTMLImageElement | null
}

export interface PhotoScene<Place> {
  /** いまの側。切り替えの途中では、替わる先 */
  readonly isNight: boolean
  readonly isTurning: boolean
  /** メニューの後ろが暗く、文字を明るい色にしたほうが読めるか */
  readonly isDim: boolean
  /** 静かな間、何ミリ秒おきに stir() を呼ぶか */
  readonly quiet: number
  fit: (place: Place) => void
  /** 動きを打ち切って、止まった姿にする */
  settle: (isNight: boolean) => void
  turn: (toNight: boolean) => void
  /** seconds だけ進めて描く。まだ動くなら true */
  step: (seconds: number) => boolean
  /** はじめて見えたときの動き */
  enter?: () => void
  /** 静かな間の小さな動き(雲・風・しずく)を始める。始めなければ false */
  stir: () => boolean
  dispose: () => void
}

interface Options<Place> {
  kind: 'window' | 'cloth' | 'mist'
  photo: HeroPhoto
  stage: Ref<HTMLElement | undefined>
  /** 添え書きとボタンの入れ物 */
  foot: Ref<HTMLElement | undefined>
  canvas: Ref<HTMLCanvasElement | undefined>
  loadFonts: () => Promise<unknown>
  /** 寸法を決める。ここで決めたものが place に入る */
  arrange: (room: Room) => Place
  /** WebGL が使えないときは例外を投げる。そのときは写真と普通の文字で見せる */
  open: (canvas: HTMLCanvasElement, image: HTMLImageElement) => PhotoScene<Place>
}

/** 写真と書体を待つ長さ。回線が遅いときに、店名とリンクを隠したままにしない */
const WAIT = 2500

export function usePhotoStage<Place>({ kind, photo, stage, foot, canvas, loadFonts, arrange, open }: Options<Place>) {
  const root = document.documentElement
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  // 見本のページでは、上に別のものがあるのでメニューに手を出さず、写真も近づくまで読まない
  const onTop = !!document.querySelector(`.section-hero--${kind}`)

  // waiting: 地の色だけ / flat: 写真と普通の文字 / ready: WebGL の絵
  const state = ref<'waiting' | 'flat' | 'ready'>('waiting')
  const isNight = ref(isDark())
  const isDim = ref(isDark())
  const isTurning = ref(false)
  const place = shallowRef<Place | null>(null)
  const picture = shallowRef<LoadedPhoto | null>(null)

  let scene: PhotoScene<Place> | null = null
  let isSeen = onTop
  let isGone = false
  let isPrepared = false

  // ===== 動き =====

  let frame = 0
  let last = 0
  let quietTimer = 0

  /** 絵の側で決まったことを、画面とヘッダーに伝える */
  function report() {
    isTurning.value = !!scene?.isTurning
    isDim.value = scene ? scene.isDim : isDark()
    if (onTop)
      root.classList.toggle('hero-scene-dim', isDim.value)
  }

  function tick(now: number) {
    frame = 0
    if (!scene)
      return
    // 重いときに飛ばして進めると、動きが途切れて見える。遅れたぶんは長くかけて見せる
    // 動き出しのコマは、rAF の時刻が last より前のことがある
    const seconds = Math.max(0, Math.min(0.05, (now - last) / 1000))
    last = now
    const wasTurning = scene.isTurning
    const isMoving = scene.step(seconds)
    report()
    // 切り替えの途中で明暗がまた変わることがあるので、終わるたびに照らし合わせる
    if (wasTurning && !scene.isTurning)
      sync()
    if (isMoving || scene.isTurning)
      run()
    else
      waitQuietly()
  }

  function run() {
    if (!frame && scene && isSeen && !document.hidden)
      frame = requestAnimationFrame(tick)
  }

  function wake() {
    if (!scene || !isSeen || document.hidden || calm.matches)
      return
    clearTimeout(quietTimer)
    if (!frame)
      last = performance.now()
    run()
  }

  function waitQuietly() {
    clearTimeout(quietTimer)
    if (!scene || !isSeen || document.hidden || calm.matches)
      return
    quietTimer = window.setTimeout(() => {
      if (scene?.stir())
        wake()
      else
        waitQuietly()
    }, scene.quiet)
  }

  /** 動きを打ち切って、いまの明暗の姿で止める */
  function rest() {
    cancelAnimationFrame(frame)
    frame = 0
    clearTimeout(quietTimer)
    scene?.settle(isDark())
    report()
  }

  // ヘッダーの切り替え・OS の設定変更・部品のボタンのどれでも、同じ動きで追いつく
  function sync() {
    isNight.value = isDark()
    if (!scene || scene.isTurning || scene.isNight === isDark())
      return report()
    // 見えていないときと、動きを減らす設定のときは、一度に替える
    if (!isSeen || document.hidden || calm.matches)
      return rest()
    scene.turn(isDark())
    report()
    wake()
  }

  function flip() {
    if (!isTurning.value)
      setTheme(isDark() ? 'light' : 'dark')
  }

  function onCalm() {
    if (calm.matches)
      rest()
    else
      wake()
  }

  function onVisibility() {
    if (document.hidden)
      rest()
    else
      wake()
  }

  // ===== 置き場所 =====

  let known = ''
  function fit(isForced = false) {
    const el = stage.value
    if (!el?.clientWidth || !el.clientHeight)
      return
    const room = { width: el.clientWidth, height: el.clientHeight, clear: onTop ? sceneHeaderHeight() : 0, menu: onTop ? sceneMenuLeft() : el.clientWidth, foot: foot.value?.offsetHeight ?? 0, image: picture.value?.image ?? null }
    const key = [room.width, room.height, room.clear, room.menu, room.foot, devicePixelRatio].join()
    if (key === known && !isForced)
      return
    known = key
    place.value = arrange(room)
    scene?.fit(place.value)
    report()
  }

  let fitFrame = 0
  function fitSoon() {
    fitFrame ||= requestAnimationFrame(() => {
      fitFrame = 0
      // メニューは、写真の準備を待たずに画面の幅へ合わせる
      if (onTop)
        fitSceneMenu()
      // 置き場所で添え書きの折り返しも変わる。隠している間に決めておき、見せてから動かさない
      if (isPrepared)
        fit()
    })
  }

  // ===== 準備 =====

  function build() {
    if (isGone || !canvas.value)
      return
    try {
      if (!picture.value?.isReadable)
        throw new Error('Could not pass the photo to WebGL')
      scene = open(canvas.value, picture.value.image)
      scene.settle(isDark())
      fit(true)
      state.value = 'ready'
      if (isSeen && !document.hidden && !calm.matches)
        scene.enter?.()
      wake()
    }
    catch (error) {
      console.warn(`[hero] ${kind}: Showing the photo and plain text instead:`, error)
      scene = null
      state.value = 'flat'
      fit(true)
    }
    report()
  }

  async function prepare() {
    if (isPrepared)
      return
    isPrepared = true
    fit()
    const fonts = loadFonts().catch(error => console.warn(`[hero] ${kind}: Could not load the font:`, error))
    const loaded = loadPhoto(photo.src).then((result) => {
      picture.value = result
      // 書体がまだでも、届いた写真は見せる
      if (state.value === 'flat')
        fit(true)
    })
    // 遅いときは、届いた分から先に出す
    const early = window.setTimeout(() => {
      state.value = 'flat'
      fit(true)
    }, WAIT)
    await Promise.all([loaded, fonts])
    clearTimeout(early)
    build()
  }

  // 端末の都合で WebGL が取り上げられたら、戻るまで写真と普通の文字で見せる
  function onLost(event: Event) {
    event.preventDefault()
    cancelAnimationFrame(frame)
    frame = 0
    clearTimeout(quietTimer)
    scene = null
    state.value = 'flat'
    sync()
  }

  let themeObserver: MutationObserver | null = null
  let sizeObserver: ResizeObserver | null = null
  let nearObserver: IntersectionObserver | null = null
  let seenObserver: IntersectionObserver | null = null

  onMounted(() => {
    const el = stage.value!
    themeObserver = new MutationObserver(sync)
    themeObserver.observe(root, { attributes: true, attributeFilter: ['class'] })
    sizeObserver = new ResizeObserver(fitSoon)
    sizeObserver.observe(el)
    sizeObserver.observe(foot.value!)
    // ヘッダーの書体が届くと、メニューの幅と高さが変わる
    document.fonts.ready.then(fitSoon)
    seenObserver = watchSight(el, (isIn) => {
      isSeen = isIn
      if (isIn)
        wake()
      else
        rest()
    })
    nearObserver = watchSight(el, (isNear) => {
      if (isNear)
        prepare()
    }, '100% 0px')
    document.addEventListener('visibilitychange', onVisibility)
    calm.addEventListener('change', onCalm)
    canvas.value!.addEventListener('webglcontextlost', onLost)
    canvas.value!.addEventListener('webglcontextrestored', build)
    sync()
  })

  onUnmounted(() => {
    isGone = true
    cancelAnimationFrame(frame)
    cancelAnimationFrame(fitFrame)
    clearTimeout(quietTimer)
    for (const observer of [themeObserver, sizeObserver, nearObserver, seenObserver])
      observer?.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)
    calm.removeEventListener('change', onCalm)
    scene?.dispose()
    scene = null
    root.classList.remove('hero-scene-compact', 'hero-scene-dim')
  })

  return { state, isNight, isDim, isTurning, place, picture, flip, wake }
}
