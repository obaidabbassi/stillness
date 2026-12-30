// Clean storage abstraction backed by localStorage.
// Designed so a cloud provider (Supabase / Firebase / API) can be swapped in later.

const KEYS = {
  SESSIONS: 'stillness_sessions_v1',
  SETTINGS: 'stillness_settings_v1',
  THEME: 'stillness_theme_v1',
  FOUNDATIONS: 'stillness_foundations_v1',
  CUSTOM_BREATH: 'stillness_custom_breath_v1',
}

const DEFAULT_CUSTOM_BREATH = {
  inhale: 4,
  hold1: 2,
  exhale: 6,
  hold2: 2,
}

const DEFAULT_SETTINGS = {
  bellStyle: 'bowl',
  intervalMinutes: 0,
  ambientTrack: 'none',
  ambientVolume: 0.35,
}

export const storageService = {
  getSessions() {
    try {
      const raw = localStorage.getItem(KEYS.SESSIONS)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  },

  addSession(session) {
    const sessions = this.getSessions()
    const next = [
      {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        completedAt: new Date().toISOString(),
        ...session,
      },
      ...sessions,
    ]
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(next))
    return next
  },

  deleteSession(id) {
    const next = this.getSessions().filter((s) => s.id !== id)
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(next))
    return next
  },

  getSettings() {
    try {
      const raw = localStorage.getItem(KEYS.SETTINGS)
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS
    } catch {
      return DEFAULT_SETTINGS
    }
  },

  saveSettings(partial) {
    const next = { ...this.getSettings(), ...partial }
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(next))
    return next
  },

  getTheme() {
    const saved = localStorage.getItem(KEYS.THEME)
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  },

  saveTheme(theme) {
    localStorage.setItem(KEYS.THEME, theme)
  },

  getFoundationsProgress() {
    try {
      const raw = localStorage.getItem(KEYS.FOUNDATIONS)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  },

  toggleFoundationDay(day) {
    const current = this.getFoundationsProgress()
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day].sort((a, b) => a - b)
    localStorage.setItem(KEYS.FOUNDATIONS, JSON.stringify(next))
    return next
  },

  getCustomBreath() {
    try {
      const raw = localStorage.getItem(KEYS.CUSTOM_BREATH)
      return raw ? { ...DEFAULT_CUSTOM_BREATH, ...JSON.parse(raw) } : DEFAULT_CUSTOM_BREATH
    } catch {
      return DEFAULT_CUSTOM_BREATH
    }
  },

  saveCustomBreath(partial) {
    const next = { ...this.getCustomBreath(), ...partial }
    localStorage.setItem(KEYS.CUSTOM_BREATH, JSON.stringify(next))
    return next
  },

  getWeeklyMinutes(sessions = this.getSessions()) {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      const label = d.toLocaleDateString(undefined, { weekday: 'short' })
      const minutes = sessions
        .filter((s) => s.completedAt?.slice(0, 10) === key)
        .reduce((sum, s) => sum + (s.durationMinutes || 0), 0)
      days.push({ key, label, minutes })
    }
    return days
  },

  getStats(sessions = this.getSessions()) {
    const totalMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0)
    const uniqueDays = new Set(
      sessions.map((s) => new Date(s.completedAt).toISOString().slice(0, 10))
    )
    let streak = 0
    const cursor = new Date()
    for (let i = 0; i < 365; i++) {
      const key = cursor.toISOString().slice(0, 10)
      if (uniqueDays.has(key)) {
        streak++
      } else if (i > 0) {
        break
      }
      cursor.setDate(cursor.getDate() - 1)
    }
    return {
      totalSessions: sessions.length,
      totalMinutes: Math.round(totalMinutes),
      streak,
    }
  },
}
