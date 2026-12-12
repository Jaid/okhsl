import type {Channels, HslArgs, Unpacked} from './channels.ts'

import {clamp, hueTurns, unpackHsl} from './channels.ts'
import {okhslToSrgb} from './conversion.ts'

export function rgb(h: number, s: number, l: number): Channels {
  const [r, g, b] = okhslToSrgb(hueTurns(h), clamp(s, 100) / 100, clamp(l, 100) / 100)
  return [clamp(r, 255), clamp(g, 255), clamp(b, 255)]
}
export function rgbBytes(h: number, s: number, l: number): Channels {
  const [r, g, b] = rgb(h, s, l)
  return [Math.round(r), Math.round(g), Math.round(b)]
}
export function pack([h, s, l, alpha]: Unpacked): number {
  const [r, g, b] = rgbBytes(h, s, l)
  const value = (r * 256 + g) * 256 + b
  return alpha === undefined ? value : value * 256 + Math.round(clamp(alpha, 100) * 255 / 100)
}
export function integer(...args: HslArgs): number {
  return pack(unpackHsl(args))
}
