import { describe, expect, it } from 'vitest'
import {
  changedPixels,
  framePatches,
  LAST_FRAME_DELAY_MS,
  sampleColors,
  type DecodedFrame,
} from './framePatches'

function frame(capturedAtMs: number, ...pixels: number[]): DecodedFrame {
  return { pixels: Uint32Array.from(pixels), width: pixels.length, height: 1, capturedAtMs }
}

function summary(frames: DecodedFrame[]) {
  return [...framePatches(frames)].map((patch) => ({
    at: patch.frame.capturedAtMs,
    changed: [...patch.changed],
    delayMs: patch.delayMs,
  }))
}

describe('changedPixels', () => {
  it('takes every pixel when nothing is shown yet', () => {
    expect([...changedPixels(null, Uint32Array.from([7, 7, 7]))]).toEqual([0, 1, 2])
  })

  it('takes only the pixels that differ from the shown image', () => {
    const shown = Uint32Array.from([1, 2, 3, 4])
    expect([...changedPixels(shown, Uint32Array.from([1, 9, 3, 8]))]).toEqual([1, 3])
  })
})

describe('framePatches', () => {
  it('writes the first frame whole and later frames as their changes', () => {
    expect(summary([frame(0, 1, 2, 3), frame(200, 1, 5, 3), frame(400, 6, 5, 3)])).toEqual([
      { at: 0, changed: [0, 1, 2], delayMs: 200 },
      { at: 200, changed: [1], delayMs: 200 },
      { at: 400, changed: [0], delayMs: LAST_FRAME_DELAY_MS },
    ])
  })

  it('holds a frame longer instead of repeating it', () => {
    expect(summary([frame(0, 1, 2), frame(200, 1, 2), frame(450, 1, 2), frame(600, 1, 4)])).toEqual(
      [
        { at: 0, changed: [0, 1], delayMs: 600 },
        { at: 600, changed: [1], delayMs: LAST_FRAME_DELAY_MS },
      ],
    )
  })

  it('keeps the still end of the recording on the last frame', () => {
    expect(summary([frame(0, 1), frame(200, 2), frame(400, 2), frame(700, 2)])).toEqual([
      { at: 0, changed: [0], delayMs: 200 },
      { at: 200, changed: [0], delayMs: 500 + LAST_FRAME_DELAY_MS },
    ])
  })
})

describe('sampleColors', () => {
  it('samples every few written pixels across the whole recording', () => {
    const patches = framePatches([frame(0, 10, 11, 12), frame(200, 10, 21, 22)])
    expect([...new Uint32Array(sampleColors(patches, 2).buffer)]).toEqual([10, 12, 22])
  })
})
