import type { Shapes } from './outline'
import { outline } from './outline'

globalThis.onmessage = ({ data }: MessageEvent<Shapes>) => {
  const field = outline(data)
  globalThis.postMessage(field, { transfer: [field.buffer] })
}
