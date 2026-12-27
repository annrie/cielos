// 「窓の光」の、光の時間割。日が傾いて沈む → 写真の明かりがつく → 月明かりが差す

import { readTints, smooth } from '../drawing'

/** 光の様子。色は 0〜1 の赤・緑・青、ずれは部品の大きさに対する比 */
export interface Light {
  amb: number[] // 部屋の明るさ
  sun: number[]
  sunAt: number[]
  sunSkew: number[] // 窓の形の、横と縦の傾き
  moon: number
  moonAt: number[]
  lamp: number // 写真の上の明かり
  dusk: number // 写真の夜の色
}

type Track<T> = [at: number, value: T][]
export type Timeline = { ms: number } & { [K in keyof Light]?: Track<Light[K]> }

export interface Schedule {
  day: Light
  night: Light
  toNight: Timeline
  toDay: Timeline
}

/** 昼と夜の色は tokens.css から。ここに書いてある色は、途中で通る夕焼けと朝焼けだけ */
export function readSchedule(): Schedule {
  const { 'day-room': bright, 'night-room': dark, sun } = readTints('window', ['day-room', 'night-room', 'sun'])
  const day: Light = { amb: bright, sun, sunAt: [0, 0], sunSkew: [-0.22, 0.07], moon: 0, moonAt: [0, 0], lamp: 0, dusk: 0 }
  const night: Light = { amb: dark, sun: [0, 0, 0], sunAt: [0.06, -0.12], sunSkew: [-0.4, 0.02], moon: 1, moonAt: [0, 0], lamp: 1, dusk: 1 }
  return {
    day,
    night,
    toNight: {
      ms: 3000,
      dusk: [[0.34, 0], [0.6, 1]],
      amb: [[0, bright], [0.3, [0.60, 0.50, 0.56]], [0.52, [0.24, 0.20, 0.33]], [0.68, dark]],
      sun: [[0, sun], [0.28, [0.60, 0.30, 0.06]], [0.44, [0.50, 0.215, 0.045]], [0.56, [0, 0, 0]]],
      sunAt: [[0, [0, 0]], [0.56, [0.05, -0.13]]],
      sunSkew: [[0, day.sunSkew], [0.56, [-0.42, 0]]],
      lamp: [[0.6, 0], [0.615, 0.85], [0.64, 0.25], [0.67, 1]], // 一度またたいてからつく
      moon: [[0.66, 0], [1, 1]],
      moonAt: [[0.66, [-0.03, 0.03]], [1, [0, 0]]],
    },
    toDay: {
      ms: 2600,
      dusk: [[0.12, 1], [0.45, 0]],
      lamp: [[0, 1], [0.03, 0]],
      moon: [[0.06, 1], [0.28, 0]],
      amb: [[0.05, dark], [0.4, [0.47, 0.45, 0.57]], [0.85, bright]],
      sun: [[0.28, [0, 0, 0]], [0.52, [0.44, 0.20, 0.12]], [0.9, sun]],
      sunAt: [[0.28, [-0.07, 0.13]], [1, [0, 0]]],
      sunSkew: [[0.28, [-0.04, 0.16]], [1, day.sunSkew]],
    },
  }
}

function blend(from: number | number[], to: number | number[], t: number) {
  if (typeof from === 'number')
    return from + (to as number - from) * t
  return from.map((v, i) => v + ((to as number[])[i] - v) * t)
}

function at(track: Track<number | number[]>, t: number) {
  const next = track.findIndex(([when]) => t <= when)
  if (next === 0)
    return track[0][1]
  if (next < 0)
    return track[track.length - 1][1]
  const [[from, a], [till, b]] = [track[next - 1], track[next]]
  return blend(a, b, smooth(from, till, t))
}

/** 時間割の t(0〜1)の光。書いていないものは rest のまま */
export function lightAt({ ms, ...tracks }: Timeline, t: number, rest: Light): Light {
  const moved = Object.entries(tracks).map(([key, track]) => [key, at(track as Track<number | number[]>, t)])
  return { ...rest, ...Object.fromEntries(moved) }
}
