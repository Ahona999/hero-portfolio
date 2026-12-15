import type { Widget } from './widgets'

type Effect = Exclude<Widget, 'music'>

type Recording = { file: string, offset: number, duration: number, level: number }

const files: Record<Effect, Recording> = {
  computer: { file: 'computer-start.mp3', offset: .39, duration: 2.65, level: .44 },
  robotics: { file: 'robot.mp3', offset: .81, duration: 2.05, level: .38 },
  code: { file: 'typing-audio.mp3', offset: .38, duration: 2.75, level: .43 },
  'chinese-food': { file: 'chinese.mp3', offset: 0, duration: 2.8, level: .45 },
  dog: { file: 'dog-bark.mp3', offset: 0, duration: 1.03, level: .35 },
}

async function loadRecording(ctx: AudioContext, recording: Recording) {
  const url = '/assets/audio/' + recording.file
  // These MP3s contain every selected excerpt within the first 128 KiB.
  // Retry with the full file for decoders that need a complete stream.
  for (const partial of [true, false]) {
    try {
      const response = await fetch(url, partial ? { headers: { Range: 'bytes=0-131071' } } : {})
      if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
        throw new Error('Missing recording')
      }
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
      if (partial && buffer.duration < recording.offset + recording.duration) continue
      return { ...recording, buffer, duration: Math.min(recording.duration, buffer.duration - recording.offset) }
    } catch (error) {
      if (!partial) console.warn('Audio unavailable', url, error)
    }
  }
}

export class HeroAudio {
  private context?: AudioContext
  private clips = new Map<Effect, ReturnType<typeof loadRecording>>()
  private request = 0
  private playing?: { source: AudioBufferSourceNode, gain: GainNode }
  private pending?: number
  private last = new Map<Effect, number>()
  private quietAt = 0

  async enable() {
    const ctx = this.context ??= new AudioContext()
    await ctx.resume()
    if (ctx.state !== 'running') return false
    for (const name of Object.keys(files) as Effect[]) {
      if (!this.clips.has(name)) {
        this.clips.set(name, loadRecording(ctx, files[name]).then(clip => {
          if (!clip) this.clips.delete(name)
          return clip
        }))
      }
    }
    return true
  }

  stop() {
    this.request++
    window.clearTimeout(this.pending)
    const current = this.playing
    if (!current) return
    this.playing = undefined
    const now = current.gain.context.currentTime
    this.quietAt = now + .04
    const volume = current.gain.gain
    if (typeof volume.cancelAndHoldAtTime === 'function') volume.cancelAndHoldAtTime(now)
    else {
      const level = volume.value
      volume.cancelScheduledValues(now)
      volume.setValueAtTime(level, now)
    }
    current.gain.gain.linearRampToValueAtTime(0, this.quietAt)
    current.source.stop(this.quietAt)
  }

  dispose() {
    this.stop()
    void this.context?.close()
  }

  play(name: Widget) {
    this.stop()
    const ctx = this.context
    if (!ctx || ctx.state !== 'running' || name === 'music') return
    const loading = this.clips.get(name)
    if (!loading || ctx.currentTime - (this.last.get(name) ?? -1) < .45) return

    // Ignore brief pointer crossings. Leaving cancels the pending start.
    const request = this.request
    this.pending = window.setTimeout(async () => {
      const clip = await loading
      if (!clip || request !== this.request) return
      if (ctx.state !== 'running') return
      const start = Math.max(ctx.currentTime, this.quietAt)
      this.last.set(name, start)
      const source = ctx.createBufferSource()
      source.buffer = clip.buffer
      const gain = ctx.createGain()
      source.connect(gain).connect(ctx.destination)
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(clip.level, start + .012)
      gain.gain.setValueAtTime(clip.level, start + clip.duration - .095)
      gain.gain.linearRampToValueAtTime(0, start + clip.duration)
      this.playing = { source, gain }
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
        if (this.playing?.source === source) this.playing = undefined
      }
      source.start(start, clip.offset, clip.duration)
    }, 55)
  }
}

