// Hybrid audio engine:
// 1. Built-in synthesized Web Audio API bells & rich nature soundscapes
//    (Soft Rain, Gentle Jungle Birds, Night Forest, Brown Noise, Ocean Waves, Bowl Drone)
// 2. Optional user-uploaded custom audio file playback

class AudioEngine {
  constructor() {
    this.ctx = null
    this.ambientNodes = null
    this.ambientGain = null
    this.ambientTimers = []
    this.customAudio = null
    this.volume = 0.35
    this.muted = false
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
    return this.ctx
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val))
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.1)
    }
    if (this.customAudio) {
      this.customAudio.volume = this.muted ? 0 : this.volume
    }
  }

  setMuted(muted) {
    this.muted = muted
    this.setVolume(this.volume)
  }

  playBell(style = 'bowl', repeat = 1) {
    if (this.muted) return
    const ctx = this.ensureContext()
    const now = ctx.currentTime

    for (let i = 0; i < repeat; i++) {
      const start = now + i * 1.4
      if (style === 'bowl') {
        ;[220, 440.8, 661.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(freq, start)
          const peak = idx === 0 ? 0.22 : idx === 1 ? 0.08 : 0.04
          gain.gain.setValueAtTime(0.0001, start)
          gain.gain.exponentialRampToValueAtTime(peak, start + 0.06)
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 4.8)
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.start(start)
          osc.stop(start + 5)
        })
      } else if (style === 'crystal') {
        ;[432, 864].forEach((freq, idx) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(freq, start)
          const peak = idx === 0 ? 0.18 : 0.06
          gain.gain.setValueAtTime(0.0001, start)
          gain.gain.exponentialRampToValueAtTime(peak, start + 0.04)
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 5.2)
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.start(start)
          osc.stop(start + 5.4)
        })
      } else if (style === 'gong') {
        ;[110, 165, 220].forEach((freq, idx) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = idx === 0 ? 'triangle' : 'sine'
          osc.frequency.setValueAtTime(freq, start)
          const peak = idx === 0 ? 0.24 : 0.07
          gain.gain.setValueAtTime(0.0001, start)
          gain.gain.exponentialRampToValueAtTime(peak, start + 0.12)
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 6.0)
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.start(start)
          osc.stop(start + 6.2)
        })
      } else if (style === 'raindrop') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(1046, start)
        osc.frequency.exponentialRampToValueAtTime(784, start + 0.35)
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(start)
        osc.stop(start + 1.5)
      } else if (style === 'chime') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(528, start)
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.8)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(start)
        osc.stop(start + 3)
      } else {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(760, start)
        osc.frequency.exponentialRampToValueAtTime(420, start + 0.09)
        gain.gain.setValueAtTime(0.22, start)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(start)
        osc.stop(start + 0.25)
      }
    }
  }

  // Synthesize a soft, distant bird chirp into masterGain
  triggerBirdChirp(ctx, dest) {
    if (this.muted) return
    const now = ctx.currentTime
    const notes = 2 + Math.floor(Math.random() * 2)
    for (let i = 0; i < notes; i++) {
      const t = now + i * (0.14 + Math.random() * 0.08)
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const base = 1850 + Math.random() * 1400
      osc.type = 'sine'
      osc.frequency.setValueAtTime(base, t)
      osc.frequency.exponentialRampToValueAtTime(base * (1.18 + Math.random() * 0.16), t + 0.07)
      osc.frequency.exponentialRampToValueAtTime(base * 0.94, t + 0.15)
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.055, t + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
      osc.connect(gain)
      gain.connect(dest)
      osc.start(t)
      osc.stop(t + 0.18)
    }
  }

  stopAmbient() {
    this.ambientTimers.forEach((id) => clearInterval(id))
    this.ambientTimers = []
    if (this.ambientNodes) {
      this.ambientNodes.forEach((n) => {
        try {
          n.stop?.()
          n.disconnect?.()
        } catch {}
      })
      this.ambientNodes = null
    }
    this.ambientGain = null
    if (this.customAudio) {
      this.customAudio.pause()
    }
  }

  createNoiseBuffer(ctx, type = 'brown') {
    const bufferSize = ctx.sampleRate * 3
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    if (type === 'brown') {
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        data[i] = (lastOut + 0.02 * white) / 1.02
        lastOut = data[i]
        data[i] *= 3.2
      }
    } else {
      // Soft pink-ish rain texture
      let b0 = 0, b1 = 0, b2 = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.997 * b0 + white * 0.029
        b1 = 0.985 * b1 + white * 0.032
        b2 = 0.950 * b2 + white * 0.048
        data[i] = (b0 + b1 + b2 + white * 0.08) * 1.4
      }
    }
    return buffer
  }

  startAmbient(track = 'none', customUrl = null) {
    this.stopAmbient()
    if (track === 'none') return

    if (track === 'custom' && customUrl) {
      if (!this.customAudio || this.customAudio.src !== customUrl) {
        this.customAudio = new Audio(customUrl)
        this.customAudio.loop = true
      }
      this.customAudio.volume = this.muted ? 0 : this.volume
      this.customAudio.play().catch(() => {})
      return
    }

    const ctx = this.ensureContext()
    const masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime)
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, this.muted ? 0.0001 : this.volume),
      ctx.currentTime + 0.9
    )
    masterGain.connect(ctx.destination)
    this.ambientGain = masterGain

    if (track === 'drone') {
      const nodes = []
      ;[110, 164.81, 220.4].forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, ctx.currentTime)
        g.gain.value = i === 0 ? 0.14 : 0.06
        osc.connect(g)
        g.connect(masterGain)
        osc.start()
        nodes.push(osc, g)
      })
      this.ambientNodes = [...nodes, masterGain]
      return
    }

    if (track === 'jungle') {
      // Gentle forest breeze + periodic chirping birds
      const source = ctx.createBufferSource()
      source.buffer = this.createNoiseBuffer(ctx, 'pink')
      source.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 680
      const breezeGain = ctx.createGain()
      breezeGain.gain.value = 0.28
      source.connect(filter)
      filter.connect(breezeGain)
      breezeGain.connect(masterGain)
      source.start()
      this.ambientNodes = [source, filter, breezeGain, masterGain]

      this.triggerBirdChirp(ctx, masterGain)
      const birdTimer = setInterval(() => {
        if (Math.random() > 0.28) {
          this.triggerBirdChirp(ctx, masterGain)
        }
      }, 2800)
      this.ambientTimers.push(birdTimer)
      return
    }

    // Rain / Gentle Forest Rain / Brown Noise / Ocean
    const source = ctx.createBufferSource()
    source.buffer = this.createNoiseBuffer(ctx, track === 'rain' ? 'pink' : 'brown')
    source.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = track === 'rain' ? 1450 : track === 'ocean' ? 520 : 340

    const nodes = [source, filter, masterGain]
    if (track === 'ocean') {
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.frequency.value = 0.12
      lfoGain.gain.value = 260
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)
      lfo.start()
      nodes.push(lfo, lfoGain)
    }

    source.connect(filter)
    filter.connect(masterGain)
    source.start()
    this.ambientNodes = nodes
  }
}

export const audioEngine = new AudioEngine()
