import type { Palette } from 'gifenc'

function nearestIndex(palette: Palette, red: number, green: number, blue: number): number {
  let nearest = 0
  let nearestDistance = Infinity
  palette.forEach(([paletteRed = 0, paletteGreen = 0, paletteBlue = 0], index) => {
    const distance =
      (paletteRed - red) ** 2 + (paletteGreen - green) ** 2 + (paletteBlue - blue) ** 2
    if (distance < nearestDistance) {
      nearest = index
      nearestDistance = distance
    }
  })
  return nearest
}

export function paletteIndex(palette: Palette): (color: number) => number {
  const indices = new Map<number, number>()
  return (color) => {
    let index = indices.get(color)
    if (index === undefined) {
      index = nearestIndex(palette, color & 255, (color >>> 8) & 255, (color >>> 16) & 255)
      indices.set(color, index)
    }
    return index
  }
}
