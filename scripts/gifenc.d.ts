declare module 'gifenc' {
  export type Palette = number[][]

  interface FrameOptions {
    palette?: Palette
    delay?: number
    repeat?: number
    transparent?: boolean
    transparentIndex?: number
    dispose?: number
  }

  export interface GifEncoder {
    writeFrame: (index: Uint8Array, width: number, height: number, options?: FrameOptions) => void
    finish: () => void
    bytes: () => Uint8Array
  }

  const gifenc: {
    GIFEncoder: () => GifEncoder
    quantize: (rgba: Uint8Array, maxColors: number) => Palette
  }

  export default gifenc
}
