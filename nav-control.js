/**
 * Navigation Control - Minimal JavaScript for navigation functionality
 * Replaces nav-enforcer with clean, maintainable code
 */
(() => {
  'use strict'

  // ========================================
  // 1. Theme Toggle
  // ========================================
  const initThemeToggle = () => {
    const KEY = 'cielos:theme'
    const root = document.documentElement
    const sys = window.matchMedia('(prefers-color-scheme: dark)')

    const isDarkResolved = (v) => {
      if (v === 'system')
        return sys.matches
      return v === 'dark'
    }

    // 保存が禁止されたブラウザでは localStorage が例外を投げる。
    // そのときはページを開いている間だけ memo に覚えておき、切り替えを続けられるようにする。
    // 読めるのに書けないこと（容量超過など）もあるので、一度切り替えたら memo を優先する。
    // このファイルはビルドを通さずに配信するので、catch には引数を書く（省略できるのは ES2019 から）
    let memo = null
    const current = () => {
      if (memo)
        return memo
      try {
        return localStorage.getItem(KEY) || 'system'
      }
      // eslint-disable-next-line unused-imports/no-unused-vars -- 上のとおり ES2018 で動かすため引数を残す
      catch (e) {
        return 'system'
      }
    }
    const save = (mode) => {
      memo = mode
      try {
        localStorage.setItem(KEY, mode)
      }
      // eslint-disable-next-line unused-imports/no-unused-vars -- 上のとおり ES2018 で動かすため引数を残す
      catch (e) {}
    }

    // アイコン同期（3状態: light/dark/system）
    // data-theme-toggle 属性を持つ全ボタンを対象
    const syncIcons = (mode) => {
      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        const sun = btn.querySelector('[data-icon="sun"]')
        const moon = btn.querySelector('[data-icon="moon"]')
        const system = btn.querySelector('[data-icon="system"]');

        // すべて非表示にしてから、該当するものだけ表示
        [sun, moon, system].forEach((icon) => {
          if (icon) {
            icon.style.display = 'none'
            icon.style.visibility = 'hidden'
            icon.style.opacity = '0'
          }
        })

        // モードに応じたアイコンを表示
        let activeIcon = null
        switch (mode) {
          case 'light':
            activeIcon = sun
            break
          case 'dark':
            activeIcon = moon
            break
          case 'system':
          default:
            activeIcon = system
            break
        }

        if (activeIcon) {
          activeIcon.style.display = 'block'
          activeIcon.style.visibility = 'visible'
          activeIcon.style.opacity = '1'
        }
      })
    }

    // ライトは 'light only' と伝える。'light' だけだと、OS がダークのとき
    // Safari の適応型ダークモードがページの色を塗り替える
    const applyTheme = (dark) => {
      root.classList.toggle('dark', dark)
      root.style.colorScheme = dark ? 'dark' : 'light only'
    }

    // 初期適用
    const initialMode = current()
    applyTheme(isDarkResolved(initialMode))

    // アイコン初期同期（遅延実行で確実に）
    setTimeout(syncIcons, 50, initialMode)

    // 3段階切り替え: light → dark → system → light...
    const nextTheme = (currentTheme) => {
      switch (currentTheme) {
        case 'light': return 'dark'
        case 'dark': return 'system'
        case 'system':
        default: return 'light'
      }
    }

    const setTheme = (mode) => {
      save(mode)
      applyTheme(isDarkResolved(mode))
      syncIcons(mode)
    }

    // ヘッダーのボタン以外からの切り替えを受け取る（ヒーロー「record」「sand」「weather」「building」「airport」など）
    document.addEventListener('cielos:set-theme', (e) => {
      if (['light', 'dark', 'system'].includes(e.detail))
        setTheme(e.detail)
    })

    // ボタン機能付与 - data-theme-toggle 属性を持つ全ボタンを対象
    const wireButtons = () => {
      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        if (btn.dataset.wired)
          return

        btn.dataset.wired = '1'
        btn.addEventListener('click', (e) => {
          e.preventDefault()

          setTheme(nextTheme(current()))
        })
      })
    }

    wireButtons()

    // システム変更監視
    sys.addEventListener('change', () => {
      const mode = current()
      if (mode === 'system') {
        applyTheme(sys.matches)
        // systemモード中はアイコンは system のまま（変更不要）
      }
    })
  }

  // ========================================
  // 2. Mobile Menu Toggle
  // ========================================
  const initMobileMenu = () => {
    const hamburger = document.querySelector('[data-toggle="mobile-menu"]')
    const mobileMenu = document.getElementById('mobile-menu')

    if (!hamburger || !mobileMenu) {
      return
    }

    // 初期状態設定
    mobileMenu.removeAttribute('data-open')
    hamburger.setAttribute('aria-expanded', 'false')

    // ハンバーガークリック
    if (!hamburger.dataset.wired) {
      hamburger.dataset.wired = '1'
      hamburger.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()

        const isOpen = mobileMenu.hasAttribute('data-open')

        if (isOpen) {
          mobileMenu.removeAttribute('data-open')
          hamburger.setAttribute('aria-expanded', 'false')
        }
        else {
          mobileMenu.setAttribute('data-open', '')
          hamburger.setAttribute('aria-expanded', 'true')
        }
      })
    }
  }

  // ========================================
  // 3. Submenu Toggle
  // ========================================
  const initSubmenuToggle = () => {
    const mobileMenu = document.getElementById('mobile-menu')
    if (!mobileMenu)
      return

    // サブメニュートグルを検索
    const selectors = [
      '.submenu-toggle-icon',
      '.submenu-toggle',
      'button[aria-controls]',
      'li[data-expanded] > div > button',
    ]

    const allToggles = new Set()
    selectors.forEach((selector) => {
      const found = mobileMenu.querySelectorAll(selector)
      found.forEach(el => allToggles.add(el))
    })

    allToggles.forEach((toggle) => {
      if (toggle.dataset.wired)
        return
      toggle.dataset.wired = '1'

      toggle.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()

        const li = toggle.closest('li')
        if (!li)
          return

        // 開いているかは、CSS には li の data-expanded で、読み上げにはボタンの aria-expanded で伝える
        const expanded = String(li.dataset.expanded !== 'true')
        li.dataset.expanded = expanded
        toggle.setAttribute('aria-expanded', expanded)
      })
    })
  }

  // ========================================
  // 4. Full-screen Menu（minimal ヘッダー）
  // ========================================
  // <dialog> なので、フォーカスを中に留めること、Esc で閉じること、
  // 閉じた後に開くボタンへ戻ることは、ブラウザが受け持つ
  const initFullscreenNav = () => {
    const toggle = document.getElementById('fullscreen-nav-toggle')
    const nav = document.getElementById('fullscreen-nav')
    const close = document.getElementById('fullscreen-nav-close')
    // 子テーマに古い header-minimal.php の写しがあると、<dialog> ではないので showModal が無い
    if (!toggle || !nav || !close || !nav.showModal)
      return

    toggle.addEventListener('click', () => nav.showModal())
    close.addEventListener('click', () => nav.close())
    // 余白を押したときと、リンクを選んだとき（同じページの中へ移るリンクもある）に閉じる
    nav.addEventListener('click', (e) => {
      if (e.target === nav || e.target.closest('a'))
        nav.close()
    })
  }

  // ========================================
  // 5. パソコンのサブメニューの置き場所と、Esc で閉じる処理（☰ のメニューも）
  // ========================================
  // 開いた一覧が画面の右へはみ出すときは、左へ出す（位置は preflight/header-desktop-row.ts が決める）
  const placeSubmenu = (li) => {
    const sub = li.querySelector(':scope > ul')
    if (!sub)
      return
    sub.classList.remove('sub-menu-left')
    sub.style.translate = ''
    const over = sub.getBoundingClientRect().right - document.documentElement.clientWidth
    if (over <= 0)
      return
    sub.classList.add('sub-menu-left')
    const left = sub.getBoundingClientRect().left
    if (left >= 0)
      return
    // 左にも収まらないときは、はみ出しの小さいほうに置いて、はみ出す分だけ内側へずらす
    if (-left > over)
      sub.classList.remove('sub-menu-left')
    sub.style.translate = `${-left > over ? -over : -left}px`
  }

  const initSubmenus = () => {
    const menu = document.getElementById('menu')
    const parents = menu ? Array.from(menu.querySelectorAll('li.menu-item-has-children')) : []

    parents.forEach((li) => {
      // Esc で閉じた印（data-closed）は、いったん離れて、次に来たときに外す
      li.addEventListener('mouseenter', () => {
        li.removeAttribute('data-closed')
        placeSubmenu(li)
      })
      li.addEventListener('focusin', (e) => {
        if (!li.contains(e.relatedTarget))
          li.removeAttribute('data-closed')
        // クリックで選んだだけのとき（data-pointer）は、マウスが離れたら閉じる
        if (e.target.matches(':focus-visible'))
          li.removeAttribute('data-pointer')
        else
          li.setAttribute('data-pointer', '')
        placeSubmenu(li)
      })
    })

    document.addEventListener('keydown', (e) => {
      // 日本語の変換を取り消す Esc では閉じない
      if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented)
        return

      // 開いているサブメニューのうち、いちばん内側を閉じる。
      // 閉じた一覧は visibility で隠れているだけのことがあるので、display では見分けられない
      const active = document.activeElement
      const open = parents.filter((li) => {
        const sub = li.querySelector(':scope > ul')
        return sub && getComputedStyle(sub).visibility === 'visible' && sub.getClientRects().length
      })
      const li = open[open.length - 1]
      if (li) {
        const link = li.querySelector(':scope > a')
        if (link && li.contains(active))
          link.focus()
        li.setAttribute('data-closed', '')
        return
      }

      const mobileMenu = document.getElementById('mobile-menu')
      const hamburger = document.querySelector('[data-toggle="mobile-menu"]')
      if (!mobileMenu || !hamburger || !mobileMenu.hasAttribute('data-open'))
        return
      if (mobileMenu.contains(active))
        hamburger.focus()
      mobileMenu.removeAttribute('data-open')
      hamburger.setAttribute('aria-expanded', 'false')
    })
  }

  // ========================================
  // 6. 透明なヘッダーの地色（transparent ヘッダー）
  // ========================================
  const initTransparentHeader = () => {
    const header = document.querySelector('#header.header-transparent')
    if (!header)
      return

    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 80)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  }

  // ========================================
  // 初期化
  // ========================================
  const init = () => {
    initThemeToggle()
    initTransparentHeader()
    initFullscreenNav()
    initSubmenus()

    // 画面サイズ別初期化
    // 広い画面でもヒーロー「record」「sand」「weather」「building」「airport」はスマホ用の一覧を使うことがあるので、幅を問わず配線する
    initMobileMenu()
    initSubmenuToggle()

    // リサイズ対応。スマホはアドレスバーの伸び縮みでも resize が起きるので、幅が変わったときだけにする
    // （高さだけで動かすと、開いたメニューがページを送るたびに閉じる）
    let resizeTimeout
    let lastWidth = window.innerWidth
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth)
        return
      lastWidth = window.innerWidth
      clearTimeout(resizeTimeout)
      resizeTimeout = setTimeout(() => {
        if (window.innerWidth < 1024) {
          initMobileMenu()
          initSubmenuToggle()
        }
      }, 100)
    })
  }

  // 実行
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init)
  }
  else {
    init()
  }

  // 追加の安全策：遅延実行で再度確実化
  setTimeout(() => {
    if (window.innerWidth < 1024) {
      initSubmenuToggle()
    }
  }, 100)
})()
