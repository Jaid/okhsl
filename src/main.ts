import type {AlphaArgument, Channels, ChannelsWithAlpha, ColorArgs, HslArgs, InputTuple, Unpacked} from './channels.ts'

import {clamp, hueTurns, unpackHsl, unpackRgb} from './channels.ts'
import {hslToRgb, rgbToHsl, srgbToOkhsl} from './conversion.ts'
import {integer, pack, rgb, rgbBytes} from './encode.ts'

function tupleConverter<Input extends object>(unpack: (args: ColorArgs<Input>) => Unpacked, convert: (...channels: Channels) => Channels, convertAlpha = (alpha: number) => clamp(alpha, 100)) {
  function convertInput(...args: [...InputTuple<Input>, alpha?: undefined]): Channels
  function convertInput(...args: [...InputTuple<Input>, alpha: number]): ChannelsWithAlpha
  function convertInput(...args: [...InputTuple<Input>, ...AlphaArgument]): Channels | ChannelsWithAlpha
  function convertInput(input: Input, alpha?: undefined): Channels
  function convertInput(input: Input, alpha: number): ChannelsWithAlpha
  function convertInput(...args: ColorArgs<Input>): Channels | ChannelsWithAlpha
  function convertInput(...args: ColorArgs<Input>): Channels | ChannelsWithAlpha {
    const [first, second, third, alpha] = unpack(args)
    const channels = convert(first, second, third)
    return alpha === undefined ? channels : [...channels, convertAlpha(alpha)]
  }
  return convertInput
}
function roundedHsl([h, s, l]: Channels): Channels {
  return [Math.round(h * 360) % 360, Math.round(clamp(s * 100, 100)), Math.round(clamp(l * 100, 100))]
}
function hex(...args: HslArgs): string {
  const channels = unpackHsl(args)
  return pack(channels).toString(16).padStart(channels[3] === undefined ? 6 : 8, '0')
}
function css(...args: HslArgs): string {
  let value = hex(...args)
  if (value.length === 8 && value.endsWith('ff')) {
    value = value.slice(0, 6)
  }
  return `#${value.replace(/^(.)\1(.)\2(.)\3(?:(.)\4)?$/u, '$1$2$3$4')}`
}
const bytes = tupleConverter(unpackHsl, rgbBytes, alphaByte => Math.round(clamp(alphaByte, 255)))
const hsl = tupleConverter(unpackHsl, (h, s, l) => roundedHsl(rgbToHsl(...rgb(h, s, l))))
const fromRgb = tupleConverter(unpackRgb, (r, g, b) => roundedHsl(srgbToOkhsl(clamp(r, 255), clamp(g, 255), clamp(b, 255))))
const fromHsl = tupleConverter(unpackHsl, (h, s, l) => {
  const channels = hslToRgb(hueTurns(h), clamp(s, 100) / 100, clamp(l, 100) / 100)
  return roundedHsl(srgbToOkhsl(...channels))
})
function fromHex(value: string): Channels | ChannelsWithAlpha {
  if (typeof value !== 'string') {
    throw new TypeError('Hex color must be a string.')
  }
  const match = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/iu.exec(value)
  if (!match) {
    throw new TypeError(`Invalid hex color: ${JSON.stringify(value)}`)
  }
  const digits = match[1]
  const channels = Uint8Array.fromHex(digits.length <= 4 ? digits.replaceAll(/./gu, '$&$&') : digits)
  const [r, g, b] = channels
  return fromRgb(r, g, b, channels.length === 4 ? Math.round(channels[3] * 100 / 255) : undefined)
}
const okhsl = Object.assign(hex, {
  bytes,
  css,
  fromHex,
  fromHsl,
  fromRgb,
  hsl,
  integer,
})

export {bytes, css, fromHex, fromHsl, fromRgb, hsl, okhsl}
export type {Channels, ChannelsWithAlpha, HslInput, HslObject, HslTuple, OkhslInput, OkhslObject, OkhslTuple, RgbInput, RgbObject, RgbTuple} from './channels.ts'
export {integer} from './encode.ts'
export default okhsl
