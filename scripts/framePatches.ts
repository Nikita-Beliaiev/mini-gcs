export interface DecodedFrame {
  pixels: Uint32Array
  width: number
  height: number
  capturedAtMs: number
}

export interface FramePatch {
  frame: DecodedFrame
  changed: Uint32Array
  delayMs: number
}

export const LAST_FRAME_DELAY_MS = 1500

export function changedPixels(shown: Uint32Array | null, next: Uint32Array): Uint32Array {
  if (!shown) {
    return Uint32Array.from(next.keys())
  }
  let count = 0
  for (let pixel = 0; pixel < next.length; pixel += 1) {
    if (next[pixel] !== shown[pixel]) {
      count += 1
    }
  }
  const changed = new Uint32Array(count)
  let written = 0
  for (let pixel = 0; pixel < next.length; pixel += 1) {
    if (next[pixel] !== shown[pixel]) {
      changed[written] = pixel
      written += 1
    }
  }
  return changed
}

export function sampleColors(patches: Iterable<FramePatch>, step: number): Uint8Array {
  const samples: number[] = []
  let seen = 0
  for (const { frame, changed } of patches) {
    for (const pixel of changed) {
      if (seen % step === 0) {
        samples.push(frame.pixels[pixel] ?? 0)
      }
      seen += 1
    }
  }
  return new Uint8Array(Uint32Array.from(samples).buffer)
}

export function* framePatches(frames: Iterable<DecodedFrame>): Generator<FramePatch> {
  let shown: Uint32Array | null = null
  let pending: { frame: DecodedFrame; changed: Uint32Array } | null = null
  let lastCapturedAtMs = 0

  for (const frame of frames) {
    lastCapturedAtMs = frame.capturedAtMs
    const changed = changedPixels(shown, frame.pixels)
    if (changed.length === 0) {
      continue
    }
    if (pending) {
      yield { ...pending, delayMs: frame.capturedAtMs - pending.frame.capturedAtMs }
    }
    if (shown) {
      for (const pixel of changed) {
        shown[pixel] = frame.pixels[pixel] ?? 0
      }
    } else {
      shown = frame.pixels.slice()
    }
    pending = { frame, changed }
  }

  if (pending) {
    yield {
      ...pending,
      delayMs: lastCapturedAtMs - pending.frame.capturedAtMs + LAST_FRAME_DELAY_MS,
    }
  }
}
