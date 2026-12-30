// Natural male / female meditation coach voice engine using Web Speech API.
// Ranks Neural/Natural/Enhanced voices first to avoid robotic delivery.

class CoachVoice {
  constructor() {
    this.enabled = true
    this.muted = false
    this.gender = 'female' // 'female' | 'male'
    this.voices = []
    if (this.isSupported()) {
      this.loadVoices()
      window.speechSynthesis.addEventListener?.('voiceschanged', () => this.loadVoices())
    }
  }

  isSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window
  }

  loadVoices() {
    if (!this.isSupported()) return
    this.voices = window.speechSynthesis.getVoices() || []
  }

  setEnabled(enabled) {
    this.enabled = enabled
    if (!enabled) this.stop()
  }

  setMuted(muted) {
    this.muted = muted
    if (muted) this.stop()
  }

  setGender(gender) {
    this.gender = gender === 'male' ? 'male' : 'female'
  }

  pickBestVoice() {
    if (!this.isSupported()) return null
    if (!this.voices.length) this.loadVoices()
    const enVoices = this.voices.filter((v) => v.lang?.toLowerCase().startsWith('en'))
    const pool = enVoices.length ? enVoices : this.voices
    if (!pool.length) return null

    const femaleHints = ['aria', 'jenny', 'samantha', 'karen', 'moira', 'serena', 'tessa', 'libby', 'sonia', 'natasha', 'zira', 'hazel', 'susan', 'female', 'uk english female', 'us english']
    const maleHints = ['guy', 'ryan', 'daniel', 'oliver', 'arthur', 'george', 'mark', 'david', 'james', 'christopher', 'male', 'uk english male']
    const qualityHints = ['natural', 'neural', 'online', 'premium', 'enhanced', 'google']

    const hints = this.gender === 'male' ? maleHints : femaleHints

    const score = (v) => {
      const name = v.name.toLowerCase()
      let s = 0
      if (hints.some((h) => name.includes(h))) s += 10
      if (qualityHints.some((q) => name.includes(q))) s += 6
      if (v.lang?.toLowerCase() === 'en-gb' || v.lang?.toLowerCase() === 'en-us') s += 2
      return s
    }

    return [...pool].sort((a, b) => score(b) - score(a))[0]
  }

  speak(text, { force = false } = {}) {
    if (!this.isSupported() || this.muted || (!this.enabled && !force)) return
    if (!text || !text.trim()) return

    try {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      const voice = this.pickBestVoice()
      if (voice) utterance.voice = voice
      utterance.rate = this.gender === 'male' ? 0.86 : 0.88
      utterance.pitch = this.gender === 'male' ? 0.91 : 0.99
      utterance.volume = 0.9
      window.speechSynthesis.speak(utterance)
    } catch {
      // Gracefully ignore synthesis errors
    }
  }

  stop() {
    if (!this.isSupported()) return
    try {
      window.speechSynthesis.cancel()
    } catch {}
  }
}

export const coachVoice = new CoachVoice()
