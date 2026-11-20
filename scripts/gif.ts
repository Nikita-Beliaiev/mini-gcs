import gifenc, { type GifEncoder, type Palette } from 'gifenc'
import { PNG } from 'pngjs'
import { framePatches, sampleColors, type DecodedFrame, type FramePatch } from './framePatches'
import { paletteIndex } from './paletteIndex'

const { GIFEncoder, quantize } = gifenc

export interface Frame {
  png: Buffer
  capturedAtMs: number
}

const MAX_COLORS = 256
const COLOR_SAMPLE_STEP = 8
const KEEP_PREVIOUS_FRAME = 1

function* decodeFrames(frames: readonly Frame[]): Generator<DecodedFrame> {
  for (const frame of frames) {
    const image = PNG.sync.read(frame.png)
    yield {
      pixels: new Uint32Array(new Uint8Array(image.data).buffer),
      width: image.width,
      height: image.height,
      capturedAtMs: frame.capturedAtMs,
    }
  }
}

function writePatch(
  encoder: GifEncoder,
  { frame, changed, delayMs }: FramePatch,
  palette: Palette,
  indexOf: (color: number) => number,
  isFirst: boolean,
): void {
  const transparentIndex = palette.length
  const image = new Uint8Array(frame.pixels.length).fill(transparentIndex)
  for (const pixel of changed) {
    image[pixel] = indexOf(frame.pixels[pixel] ?? 0)
  }
  encoder.writeFrame(image, frame.width, frame.height, {
    ...(isFirst ? { palette: [...palette, [0, 0, 0]] } : {}),
    delay: delayMs,
    transparent: true,
    transparentIndex,
    dispose: KEEP_PREVIOUS_FRAME,
  })
}

export function encodeGif(frames: readonly Frame[]): Uint8Array {
  const palette = quantize(
    sampleColors(framePatches(decodeFrames(frames)), COLOR_SAMPLE_STEP),
    MAX_COLORS - 1,
  )
  const indexOf = paletteIndex(palette)
  const encoder = GIFEncoder()
  let isFirst = true
  for (const patch of framePatches(decodeFrames(frames))) {
    writePatch(encoder, patch, palette, indexOf, isFirst)
    isFirst = false
  }
  encoder.finish()
  return encoder.bytes()
}
