import type { Words } from './words'

declare global {
  interface Window {
    cielosRest?: { root: string, words?: Words }
  }
}

/**
 * REST API の URL を作る。
 * WordPress が下の階層(example.com/blog/ など)にあっても届くよう、起点は PHP の rest_url() から受け取る。
 */
export function restUrl(route: string): string {
  return `${window.cielosRest?.root ?? '/wp-json/'}${route}`
}
