import { describe, expect, it } from 'vitest'
import { paletteIndex } from './paletteIndex'

function rgba(red: number, green: number, blue: number): number {
  return (red | (green << 8) | (blue << 16) | (255 << 24)) >>> 0
}

const PALETTE = [
  [0, 0, 0],
  [24, 23, 22],
  [16, 14, 13],
  [255, 255, 255],
]

describe('paletteIndex', () => {
  it('picks the nearest palette colour', () => {
    const indexOf = paletteIndex(PALETTE)
    expect(indexOf(rgba(250, 250, 250))).toBe(3)
    expect(indexOf(rgba(23, 22, 21))).toBe(1)
  })

  it('gives a colour the same index whatever came before it', () => {
    const afterDarker = paletteIndex(PALETTE)
    afterDarker(rgba(15, 13, 12))
    const afterLighter = paletteIndex(PALETTE)
    afterLighter(rgba(23, 22, 21))

    expect(afterDarker(rgba(18, 17, 16))).toBe(afterLighter(rgba(18, 17, 16)))
  })
})
