/**
 * All sound in the world is synthesised. There are no audio files.
 *
 * The context is only ever created and resumed inside a user gesture
 * handler; `resumeAudio` must be the first statement in that handler.
 * Nothing autoplays.
 */

let ctx: AudioContext | null = null

export function resumeAudio(): void {
  if (!ctx) ctx = new AudioContext()
  void ctx.resume()
}

export function audioReady(): boolean {
  return ctx !== null && ctx.state === 'running'
}

function note(freq: number, at: number, dur: number, peak: number): void {
  if (!ctx) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  osc.type = 'triangle'
  osc.frequency.value = freq
  filter.type = 'lowpass'
  filter.frequency.value = 2400
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(peak, at + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  osc.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  osc.start(at)
  osc.stop(at + dur + 0.05)
}

/** The soft two-note chime of the Friday Run. */
export function chime(): void {
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime
  note(523.25, t, 1.4, 0.055) // C5
  note(784.0, t + 0.42, 1.8, 0.045) // G5
}

/** A quiet press of type: token collected. */
export function stamp(): void {
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime
  note(329.63, t, 0.5, 0.05) // E4
  note(659.25, t + 0.12, 0.7, 0.04) // E5
}

/** The Bindery doors opening. */
export function unlockChord(): void {
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime
  note(261.63, t, 2.2, 0.05)
  note(392.0, t + 0.25, 2.2, 0.045)
  note(523.25, t + 0.5, 2.6, 0.04)
}
