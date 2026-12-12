export type Channels = [number, number, number]
export type ChannelsWithAlpha = [...Channels, alpha: number]

export type HslTuple = readonly [h?: OptionalChannel, s?: OptionalChannel, l?: OptionalChannel]
export type HslObject = Readonly<{
  h?: OptionalChannel
  l?: OptionalChannel
  s?: OptionalChannel
}>
export type HslInput = HslObject | HslTuple

export type OkhslTuple = HslTuple
export type OkhslObject = HslObject
export type OkhslInput = HslInput

export type RgbTuple = readonly [r: number, g: number, b: number]
export type RgbObject = Readonly<{
  b: number
  g: number
  r: number
}>
export type RgbInput = RgbObject | RgbTuple

export type AlphaArgument = [alpha?: OptionalChannel]
export type Unpacked = [...Channels, ...AlphaArgument]
export type InputTuple<Input> = Extract<Input, ReadonlyArray<unknown>>
export type ColorArgs<Input> = [...InputTuple<Input>, ...AlphaArgument] | [input: Input, ...AlphaArgument]
export type HslArgs = ColorArgs<HslInput>
type OptionalChannel = number | undefined
type RgbArgs = ColorArgs<RgbInput>

const invalidChannelMessage = 'Color channels must be finite numbers.'
export function clamp(value: number, max: number): number {
  return Math.min(max, Math.max(0, finite(value)))
}
export function hueTurns(value: number): number {
  const remainder = finite(value) % 360
  return (remainder < 0 ? remainder + 360 : remainder) / 360
}
export function unpackHsl(args: HslArgs): Unpacked {
  if (args.length === 3 || args.length === 4) {
    return withHslDefaults(...args)
  }
  const [input, second] = args
  if (!isObject(input)) {
    return withHslDefaults(input, second)
  }
  const [h, s, l] = isChannelTuple(input) ? input : [input.h, input.s, input.l]
  return withHslDefaults(h, s, l, second)
}
export function unpackRgb(args: RgbArgs): Unpacked {
  if (args.length === 3 || args.length === 4) {
    return args
  }
  const [input, alpha] = args
  if (!isObject(input)) {
    throw new RangeError(invalidChannelMessage)
  }
  const [r, g, b] = isChannelTuple(input) ? input : [input.r, input.g, input.b]
  return [r, g, b, alpha]
}
function finite(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(invalidChannelMessage)
  }
  return value
}
function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null
}
function isChannelTuple<Input extends object>(input: Input): input is InputTuple<Input> {
  if (!Array.isArray(input)) {
    return false
  }
  if (input.length > 3) {
    throw new RangeError('Color tuples accept at most three channels. Pass alpha separately.')
  }
  return true
}
function withHslDefaults(h = 0, s = 100, l = 50, alpha?: number): Unpacked {
  return [h, s, l, alpha]
}
