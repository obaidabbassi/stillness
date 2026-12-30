import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sun, Moon, Play, Pause, Square, Volume2, VolumeX,
  Upload, Bell, Sparkles, Clock, History, CheckCircle2,
  Flame, Trash2, Compass, RotateCcw, Mic, MicOff, Wind, Check,
} from 'lucide-react'
import {
  MOODS, INTENTIONS, ARRIVAL_CHECKLIST, BREATH_PATTERNS,
  MASTER_PROGRAMS, QUICK_RESETS, FOUNDATIONS_PROGRAM,
  AMBIENT_TRACKS, BELL_STYLES, DURATION_PRESETS,
} from './data/presets'
import { storageService } from './services/storage'
import { audioEngine } from './services/audioEngine'
import { coachVoice } from './services/coachVoice'
import GuideCharacter from './components/GuideCharacter'
import StillnessLogo from './components/StillnessLogo'

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function App() {
  const [theme, setTheme] = useState(() => storageService.getTheme())
  const [tab, setTab] = useState('coach') // 'coach' | 'timer' | 'history'
  const [sessions, setSessions] = useState(() => storageService.getSessions())
  const [settings, setSettings] = useState(() => storageService.getSettings())
  const [foundationsDone, setFoundationsDone] = useState(() => storageService.getFoundationsProgress())
  const [customBreath, setCustomBreath] = useState(() => storageService.getCustomBreath())

  // Check-in, intention & arrival state
  const [moodBefore, setMoodBefore] = useState('stressed')
  const [intention, setIntention] = useState('Peace')
  const [checkedArrival, setCheckedArrival] = useState({})
  const [selectedPattern, setSelectedPattern] = useState('box')
  const [durationMinutes, setDurationMinutes] = useState(5)
  const [customAudioUrl, setCustomAudioUrl] = useState(null)
  const [customAudioName, setCustomAudioName] = useState('')
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [guideGender, setGuideGender] = useState('female') // 'female' | 'male'

  // Timer state
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(5 * 60)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [muted, setMuted] = useState(false)
  const [showReflection, setShowReflection] = useState(false)
  const [moodAfter, setMoodAfter] = useState('calm')
  const [journalNote, setJournalNote] = useState('')
  const wakeLockRef = useRef(null)
  const lastSpokenRef = useRef('')

  const stats = useMemo(() => storageService.getStats(sessions), [sessions])
  const weeklyData = useMemo(() => storageService.getWeeklyMinutes(sessions), [sessions])
  const maxWeeklyMinutes = Math.max(5, ...weeklyData.map((d) => d.minutes))

  const customPattern = useMemo(() => {
    const phases = []
    if (customBreath.inhale > 0) phases.push({ key: 'inhale', label: 'Inhale', seconds: customBreath.inhale, cue: `Breathe in slowly for ${customBreath.inhale} seconds`, voice: 'Breathe in' })
    if (customBreath.hold1 > 0) phases.push({ key: 'hold1', label: 'Hold', seconds: customBreath.hold1, cue: 'Hold gently at the top', voice: 'Hold' })
    if (customBreath.exhale > 0) phases.push({ key: 'exhale', label: 'Exhale', seconds: customBreath.exhale, cue: `Exhale softly for ${customBreath.exhale} seconds`, voice: 'Exhale slowly' })
    if (customBreath.hold2 > 0) phases.push({ key: 'hold2', label: 'Hold', seconds: customBreath.hold2, cue: 'Rest in stillness', voice: 'Rest' })
    return {
      id: 'custom',
      name: 'Custom Rhythm',
      subtitle: `${customBreath.inhale}-${customBreath.hold1}-${customBreath.exhale}-${customBreath.hold2}`,
      description: 'Your personalized breath pacing pattern.',
      openingLine: 'Settle in and follow your custom breathing rhythm.',
      closingLine: 'Gently return to your natural breath.',
      phases,
    }
  }, [customBreath])

  const pattern = selectedPattern === 'custom'
    ? customPattern
    : (BREATH_PATTERNS[selectedPattern] || BREATH_PATTERNS.box)
  const recommendedMood = MOODS.find((m) => m.id === moodBefore) || MOODS[0]
  const recommendedPattern = BREATH_PATTERNS[recommendedMood.recommendedPattern]

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    storageService.saveTheme(theme)
  }, [theme])

  useEffect(() => {
    storageService.saveSettings(settings)
  }, [settings])

  useEffect(() => {
    coachVoice.setEnabled(voiceEnabled)
  }, [voiceEnabled])

  useEffect(() => {
    coachVoice.setGender(guideGender)
  }, [guideGender])

  // Keyboard shortcuts during timer
  useEffect(() => {
    const onKey = (e) => {
      if (tab !== 'timer' || showReflection) return
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if (e.code === 'Space' && isRunning) {
        e.preventDefault()
        setIsPaused((p) => !p)
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Screen Wake Lock while actively running
  useEffect(() => {
    const acquire = async () => {
      if (isRunning && !isPaused && 'wakeLock' in navigator) {
        try {
          wakeLockRef.current = await navigator.wakeLock.request('screen')
        } catch {}
      } else if (wakeLockRef.current) {
        try { await wakeLockRef.current.release() } catch {}
        wakeLockRef.current = null
      }
    }
    acquire()
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {})
        wakeLockRef.current = null
      }
    }
  }, [isRunning, isPaused])

  // Core countdown loop
  useEffect(() => {
    if (!isRunning || isPaused) return
    const id = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(id)
          finishSession(true)
          return 0
        }
        return prev - 1
      })
      setElapsedSeconds((prev) => {
        const next = prev + 1
        if (settings.intervalMinutes > 0 && next % (settings.intervalMinutes * 60) === 0) {
          audioEngine.playBell(settings.bellStyle, 1)
        }
        return next
      })
    }, 1000)
    return () => clearInterval(id)
  }, [isRunning, isPaused, settings.intervalMinutes, settings.bellStyle])

  // Compute current breath phase or open awareness cue
  const breathState = useMemo(() => {
    if (pattern.phases.length === 0) {
      const idx = Math.floor(elapsedSeconds / 25) % pattern.cues.length
      return {
        phaseKey: `open-${idx}`,
        label: isRunning ? 'Breathe Naturally' : 'Ready',
        cue: pattern.cues[idx],
        voice: pattern.cues[idx],
        scale: isRunning && !isPaused ? 1.12 : 1,
        duration: 4,
      }
    }
    const cycle = pattern.phases.reduce((sum, p) => sum + p.seconds, 0)
    let pos = elapsedSeconds % cycle
    for (const p of pattern.phases) {
      if (pos < p.seconds) {
        const isExpand = p.key === 'inhale'
        const isHoldFull = p.key === 'hold1'
        return {
          phaseKey: p.key,
          label: isRunning ? p.label : 'Ready',
          cue: p.cue,
          voice: p.voice,
          scale: isRunning && !isPaused ? (isExpand || isHoldFull ? 1.32 : 0.86) : 1,
          duration: p.seconds,
        }
      }
      pos -= p.seconds
    }
    return { phaseKey: 'ready', label: 'Ready', cue: pattern.description, voice: '', scale: 1, duration: 2 }
  }, [elapsedSeconds, isRunning, isPaused, pattern])

  // Speak phase cues gently when phase transitions
  useEffect(() => {
    if (!isRunning || isPaused || elapsedSeconds < 4) return
    if (breathState.phaseKey !== lastSpokenRef.current) {
      lastSpokenRef.current = breathState.phaseKey
      if (breathState.voice) {
        coachVoice.speak(breathState.voice)
      }
    }
  }, [breathState.phaseKey, isRunning, isPaused, elapsedSeconds, breathState.voice])

  const startSession = (patId = selectedPattern, mins = durationMinutes) => {
    const nextPattern = patId === 'custom' ? customPattern : (BREATH_PATTERNS[patId] || BREATH_PATTERNS.box)
    setSelectedPattern(patId)
    setDurationMinutes(mins)
    setRemainingSeconds(mins * 60)
    setElapsedSeconds(0)
    setIsPaused(false)
    setIsRunning(true)
    setTab('timer')
    lastSpokenRef.current = ''
    audioEngine.setMuted(muted)
    audioEngine.setVolume(settings.ambientVolume)
    coachVoice.setMuted(muted)
    audioEngine.playBell(settings.bellStyle, 1)
    audioEngine.startAmbient(settings.ambientTrack, customAudioUrl)
    setTimeout(() => {
      coachVoice.speak(`${nextPattern.openingLine} Your intention is ${intention}.`)
    }, 650)
  }

  const finishSession = (completedNaturally = false) => {
    setIsRunning(false)
    setIsPaused(false)
    audioEngine.stopAmbient()
    if (completedNaturally) {
      audioEngine.playBell(settings.bellStyle, 3)
      setTimeout(() => coachVoice.speak(pattern.closingLine), 900)
    } else {
      coachVoice.stop()
    }
    setShowReflection(true)
  }

  const handleSaveReflection = () => {
    const practicedMinutes = Math.max(1, Math.round(elapsedSeconds / 60) || durationMinutes)
    const next = storageService.addSession({
      patternId: pattern.id,
      patternName: pattern.name,
      intention,
      durationMinutes: practicedMinutes,
      moodBefore,
      moodAfter,
      note: journalNote.trim(),
    })
    setSessions(next)
    setJournalNote('')
    setShowReflection(false)
    setTab('history')
  }

  const toggleMute = () => {
    setMuted((m) => {
      const next = !m
      audioEngine.setMuted(next)
      coachVoice.setMuted(next)
      return next
    })
  }

  const handleAmbientChange = (trackId) => {
    setSettings((s) => ({ ...s, ambientTrack: trackId }))
    if (isRunning && !isPaused) {
      audioEngine.startAmbient(trackId, customAudioUrl)
    }
  }

  const handleVolumeChange = (val) => {
    setSettings((s) => ({ ...s, ambientVolume: val }))
    audioEngine.setVolume(val)
  }

  const handleCustomAudioUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (customAudioUrl) URL.revokeObjectURL(customAudioUrl)
    const url = URL.createObjectURL(file)
    setCustomAudioUrl(url)
    setCustomAudioName(file.name)
    setSettings((s) => ({ ...s, ambientTrack: 'custom' }))
    if (isRunning && !isPaused) {
      audioEngine.startAmbient('custom', url)
    }
  }

  const toggleArrival = (id) => {
    setCheckedArrival((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const progress = durationMinutes > 0 ? Math.min(1, elapsedSeconds / (durationMinutes * 60)) : 0
  const ringCircumference = 2 * Math.PI * 116

  return (
    <div className="relative min-h-screen overflow-x-hidden pb-24">
      {/* Flowing Liquid Aurora Orbs behind the Frosted Glass */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="ambient-orb-1 absolute -top-28 -left-24 h-[520px] w-[520px] rounded-full blur-3xl" />
        <div className="ambient-orb-2 absolute top-1/4 -right-32 h-[580px] w-[580px] rounded-full blur-3xl" />
        <div className="ambient-orb-3 absolute -bottom-28 left-1/4 h-[540px] w-[540px] rounded-full blur-3xl" />
        <div className="ambient-orb-4 absolute top-1/2 left-1/3 h-[420px] w-[420px] rounded-full blur-3xl" />
      </div>

      {/* Floating Header */}
      <header className="sticky top-4 z-30 mx-auto flex max-w-4xl items-center justify-between px-4">
        <button
          onClick={() => {
            setTab('coach')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="liquid-pill flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 transition-transform hover:scale-[1.03]"
          aria-label="Go to Stillness home"
        >
          <StillnessLogo className="h-5 w-5" />
          <span className="font-serif-display text-lg font-semibold tracking-tight">Stillness</span>
        </button>

        {/* Desktop / Tablet Center Floating Pill Nav */}
        <nav className="liquid-pill hidden items-center gap-1 rounded-full p-1 sm:flex">
          {[
            { id: 'coach', label: 'Coach', icon: Compass },
            { id: 'timer', label: 'Timer', icon: Clock },
            { id: 'history', label: 'History', icon: History },
          ].map(({ id, label, icon: Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className="relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors"
                style={{
                  color: active ? (theme === 'dark' ? '#070b12' : '#ffffff') : 'var(--text-secondary)',
                }}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full"
                    style={{ background: 'var(--accent)' }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>

        <button
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          className="liquid-pill flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-105"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      {/* Main Content */}
      <main className="mx-auto mt-8 max-w-4xl px-4">
        <AnimatePresence mode="wait">
          {tab === 'coach' && (
            <motion.section
              key="coach"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Daily Check-In */}
              <div className="liquid-glass rounded-[2rem] p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                      Daily Check-In
                    </p>
                    <h1 className="font-serif-display mt-1 text-3xl font-medium sm:text-4xl">
                      How are you arriving right now?
                    </h1>
                  </div>
                  <div className="liquid-pill flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium">
                    <Flame className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    <span>{stats.streak} day streak</span>
                  </div>
                </div>

                {/* Mood Grid */}
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {MOODS.map((m) => {
                    const active = moodBefore === m.id
                    return (
                      <button
                        key={m.id}
                        onClick={() => {
                          setMoodBefore(m.id)
                          setSelectedPattern(m.recommendedPattern)
                          setDurationMinutes(m.recommendedMinutes)
                        }}
                        className="flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition-all hover:scale-[1.02]"
                        style={{
                          background: active ? 'var(--accent-soft)' : 'rgba(255,255,255,0.12)',
                          border: active ? '1px solid var(--accent)' : '1px solid var(--glass-border)',
                        }}
                      >
                        <span className="text-xl">{m.emoji}</span>
                        <span className="text-sm font-medium">{m.label}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Intention & Duration */}
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="mb-2.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Set your intention
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {INTENTIONS.map((word) => {
                        const active = intention === word
                        return (
                          <button
                            key={word}
                            onClick={() => setIntention(word)}
                            className="rounded-full px-3.5 py-1 text-xs font-medium transition-all"
                            style={{
                              background: active ? 'var(--accent-soft)' : 'rgba(255,255,255,0.12)',
                              color: active ? 'var(--accent)' : 'var(--text-primary)',
                              border: active ? '1px solid var(--accent)' : '1px solid var(--glass-border)',
                            }}
                          >
                            {word}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Time available
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {DURATION_PRESETS.map((min) => {
                        const active = durationMinutes === min
                        return (
                          <button
                            key={min}
                            onClick={() => setDurationMinutes(min)}
                            className="rounded-full px-3.5 py-1 text-xs font-semibold transition-all"
                            style={{
                              background: active ? 'var(--accent)' : 'rgba(255,255,255,0.14)',
                              color: active ? (theme === 'dark' ? '#070b12' : '#fff') : 'var(--text-primary)',
                              border: '1px solid var(--glass-border)',
                            }}
                          >
                            {min}m
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Arrival Ritual + Recommendation */}
              <div className="grid gap-5 lg:grid-cols-5">
                <div className="liquid-glass rounded-[2rem] p-6 lg:col-span-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)' }}>
                    Arrival Ritual
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {ARRIVAL_CHECKLIST.map((item) => {
                      const done = !!checkedArrival[item.id]
                      return (
                        <button
                          key={item.id}
                          onClick={() => toggleArrival(item.id)}
                          className="flex w-full items-start gap-2.5 text-left text-xs leading-relaxed transition-opacity"
                          style={{ opacity: done ? 0.65 : 1 }}
                        >
                          <span
                            className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                            style={{
                              background: done ? 'var(--accent)' : 'transparent',
                              border: `1px solid ${done ? 'var(--accent)' : 'var(--glass-border)'}`,
                              color: theme === 'dark' ? '#070b12' : '#fff',
                            }}
                          >
                            {done && <Check className="h-2.5 w-2.5" />}
                          </span>
                          <span className={done ? 'line-through' : ''}>{item.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="liquid-glass-strong flex flex-col justify-between gap-4 rounded-[2rem] p-6 sm:p-7 lg:col-span-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                      Your Guide Recommends
                    </span>
                    <h2 className="font-serif-display mt-1 text-3xl font-medium">{recommendedPattern.name}</h2>
                    <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {recommendedPattern.subtitle} — {recommendedPattern.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => startSession(recommendedPattern.id, durationMinutes)}
                      className="accent-button flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:scale-105"
                      style={{ color: theme === 'dark' ? '#070b12' : '#ffffff' }}
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Begin {durationMinutes} min Session
                    </button>
                    <button
                      onClick={() => setVoiceEnabled((v) => !v)}
                      className="liquid-pill flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium"
                    >
                      {voiceEnabled ? <Mic className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} /> : <MicOff className="h-3.5 w-3.5" />}
                      {voiceEnabled ? 'Voice Guide On' : 'Voice Guide Off'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Instant Grounding Resets */}
              <div className="grid gap-4 sm:grid-cols-2">
                {QUICK_RESETS.map((reset) => (
                  <button
                    key={reset.id}
                    onClick={() => startSession(reset.patternId, reset.duration)}
                    className="liquid-glass flex items-start justify-between gap-4 rounded-3xl p-5 text-left transition-transform hover:scale-[1.015]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Wind className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                        <span className="text-sm font-semibold">{reset.title}</span>
                      </div>
                      <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {reset.cue}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                      {reset.subtitle}
                    </span>
                  </button>
                ))}
              </div>

              {/* 7-Day Foundations Program */}
              <div className="liquid-glass rounded-[2rem] p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                      Guided Path
                    </p>
                    <h2 className="font-serif-display mt-0.5 text-2xl font-medium sm:text-3xl">
                      7-Day Foundations
                    </h2>
                  </div>
                  <span className="liquid-pill rounded-full px-3 py-1 text-xs font-semibold">
                    {foundationsDone.length} / 7 completed
                  </span>
                </div>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {FOUNDATIONS_PROGRAM.map((item) => {
                    const done = foundationsDone.includes(item.day)
                    return (
                      <div
                        key={item.day}
                        className="flex items-start justify-between gap-2 rounded-2xl p-3.5"
                        style={{
                          background: done ? 'var(--accent-soft)' : 'rgba(255,255,255,0.1)',
                          border: done ? '1px solid var(--accent)' : '1px solid var(--glass-border)',
                        }}
                      >
                        <button
                          onClick={() => startSession(item.patternId, item.duration)}
                          className="text-left"
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                            Day {item.day} · {item.duration} min
                          </p>
                          <p className="mt-0.5 text-sm font-semibold">{item.title}</p>
                          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            {item.focus}
                          </p>
                        </button>
                        <button
                          onClick={() => setFoundationsDone(storageService.toggleFoundationDay(item.day))}
                          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                          style={{
                            background: done ? 'var(--accent)' : 'transparent',
                            border: `1px solid ${done ? 'var(--accent)' : 'var(--glass-border)'}`,
                            color: theme === 'dark' ? '#000' : '#fff',
                          }}
                          aria-label={`Mark day ${item.day} complete`}
                        >
                          {done && <Check className="h-3 w-3" />}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Master Programs */}
              <div>
                <p className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)' }}>
                  Curated Programs
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {MASTER_PROGRAMS.map((prog) => (
                    <button
                      key={prog.id}
                      onClick={() => startSession(prog.patternId, prog.duration)}
                      className="liquid-glass rounded-3xl p-5 text-left transition-transform hover:scale-[1.015]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                          {prog.tag}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{prog.duration} min</span>
                      </div>
                      <h3 className="font-serif-display mt-2 text-2xl font-medium">{prog.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {prog.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </motion.section>
          )}

          {tab === 'timer' && (
            <motion.section
              key="timer"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid gap-6 lg:grid-cols-5"
            >
              {/* Main Liquid Glass Timer Card */}
              <div className="liquid-glass flex flex-col items-center justify-center rounded-[2rem] p-6 text-center sm:p-10 lg:col-span-3">
                <div className="mb-1 flex items-center gap-2">
                  <span className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                    {pattern.name} · {intention}
                  </span>
                </div>

                {/* Breathing Ring + Progress SVG */}
                <div className="relative my-5 flex h-60 w-60 items-center justify-center sm:my-6 sm:h-72 sm:w-72">
                  <motion.div
                    animate={{ scale: breathState.scale }}
                    transition={{ duration: breathState.duration, ease: 'easeInOut' }}
                    className="absolute h-44 w-44 rounded-full sm:h-52 sm:w-52"
                    style={{
                      background: 'radial-gradient(circle, var(--accent-soft), transparent 70%)',
                      border: '1px solid var(--glass-border)',
                      boxShadow: 'inset 0 0 24px rgba(255,255,255,0.2)',
                    }}
                  />
                  <svg className="absolute h-56 w-56 -rotate-90 sm:h-64 sm:w-64" viewBox="0 0 260 260">
                    <circle
                      cx="130" cy="130" r="116"
                      fill="none"
                      stroke="var(--glass-border)"
                      strokeWidth="4"
                    />
                    <circle
                      cx="130" cy="130" r="116"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringCircumference * (1 - progress)}
                      style={{ transition: 'stroke-dashoffset 0.8s linear' }}
                    />
                  </svg>
                  <div className="relative z-10 flex flex-col items-center">
                    <GuideCharacter
                      gender={guideGender}
                      phaseKey={breathState.phaseKey}
                      duration={breathState.duration}
                      isRunning={isRunning}
                      isPaused={isPaused}
                    />
                    <span className="mt-1 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
                      {formatTime(isRunning ? remainingSeconds : durationMinutes * 60)}
                    </span>
                    <span className="font-serif-display text-lg italic" style={{ color: 'var(--accent)' }}>
                      {breathState.label}
                    </span>
                  </div>
                </div>

                <p className="font-serif-display min-h-[3.2rem] max-w-sm text-xl italic leading-snug" style={{ color: 'var(--text-secondary)' }}>
                  {isRunning
                    ? `“${breathState.cue}”`
                    : '“Settle into a comfortable posture, soften your shoulders, and begin when ready.”'}
                </p>

                {/* Primary Controls */}
                <div className="mt-6 flex items-center gap-3">
                  {!isRunning ? (
                    <button
                      onClick={() => startSession(selectedPattern, durationMinutes)}
                      className="accent-button flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold transition-transform hover:scale-105"
                      style={{ color: theme === 'dark' ? '#070b12' : '#ffffff' }}
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Start Practice
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => setIsPaused((p) => !p)}
                        className="accent-button flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:scale-105"
                        style={{ color: theme === 'dark' ? '#070b12' : '#ffffff' }}
                      >
                        {isPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
                        {isPaused ? 'Resume' : 'Pause'}
                      </button>
                      <button
                        onClick={() => finishSession(false)}
                        className="liquid-pill flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-medium transition-transform hover:scale-105"
                      >
                        <Square className="h-3.5 w-3.5" />
                        End
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setVoiceEnabled((v) => !v)}
                    className="liquid-pill flex h-11 w-11 items-center justify-center rounded-full"
                    title={voiceEnabled ? 'Voice Coach On' : 'Voice Coach Off'}
                    aria-label="Toggle voice coach"
                  >
                    {voiceEnabled ? <Mic className="h-4 w-4" style={{ color: 'var(--accent)' }} /> : <MicOff className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={toggleMute}
                    className="liquid-pill flex h-11 w-11 items-center justify-center rounded-full"
                    aria-label="Toggle mute"
                  >
                    {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                </div>
                <p className="mt-4 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  Shortcuts: <kbd className="font-semibold">Space</kbd> Pause/Resume · <kbd className="font-semibold">M</kbd> Mute
                </p>
              </div>

              {/* Right Side Controls */}
              <div className="space-y-4 lg:col-span-2">
                <div className="liquid-glass rounded-3xl p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)' }}>
                      Guide & Voice
                    </h3>
                    <button
                      onClick={() => coachVoice.speak('Take a slow, gentle breath in, and let your shoulders relax.', { force: true })}
                      className="text-xs font-medium"
                      style={{ color: 'var(--accent)' }}
                    >
                      Test Voice
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {[
                      { id: 'female', label: 'Female Guide' },
                      { id: 'male', label: 'Male Guide' },
                    ].map((g) => {
                      const active = guideGender === g.id
                      return (
                        <button
                          key={g.id}
                          onClick={() => setGuideGender(g.id)}
                          className="rounded-xl px-3 py-2 text-xs font-medium transition-all"
                          style={{
                            background: active ? 'var(--accent-soft)' : 'rgba(255,255,255,0.1)',
                            border: active ? '1px solid var(--accent)' : '1px solid var(--glass-border)',
                          }}
                        >
                          {g.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="liquid-glass rounded-3xl p-5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)' }}>
                    Breath Pattern & Duration
                  </h3>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {[...Object.values(BREATH_PATTERNS), customPattern].map((p) => {
                      const active = selectedPattern === p.id
                      return (
                        <button
                          key={p.id}
                          disabled={isRunning}
                          onClick={() => setSelectedPattern(p.id)}
                          className="rounded-xl px-3 py-2 text-left text-xs font-medium transition-all disabled:opacity-50"
                          style={{
                            background: active ? 'var(--accent-soft)' : 'rgba(255,255,255,0.1)',
                            border: active ? '1px solid var(--accent)' : '1px solid var(--glass-border)',
                          }}
                        >
                          {p.name}
                        </button>
                      )
                    })}
                  </div>
                  {selectedPattern === 'custom' && (
                    <div className="mt-3 grid grid-cols-4 gap-2 rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid var(--glass-border)' }}>
                      {[
                        { key: 'inhale', label: 'In', min: 1 },
                        { key: 'hold1', label: 'Hold', min: 0 },
                        { key: 'exhale', label: 'Out', min: 1 },
                        { key: 'hold2', label: 'Rest', min: 0 },
                      ].map(({ key, label, min }) => (
                        <label key={key} className="flex flex-col items-center text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                          <span>{label} (s)</span>
                          <input
                            type="number"
                            min={min}
                            max={15}
                            disabled={isRunning}
                            value={customBreath[key]}
                            onChange={(e) => {
                              const val = Math.max(min, Math.min(15, Number(e.target.value) || min))
                              const next = storageService.saveCustomBreath({ [key]: val })
                              setCustomBreath(next)
                            }}
                            className="mt-1 w-full rounded-lg bg-white px-1 py-1 text-center text-xs font-semibold text-slate-900 outline-none"
                          />
                        </label>
                      ))}
                    </div>
                  )}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <span>Duration</span>
                      <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{durationMinutes} min</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={60}
                      disabled={isRunning}
                      value={durationMinutes}
                      onChange={(e) => {
                        const v = Number(e.target.value)
                        setDurationMinutes(v)
                        setRemainingSeconds(v * 60)
                      }}
                      className="mt-2 w-full"
                    />
                  </div>
                </div>

                <div className="liquid-glass rounded-3xl p-5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)' }}>
                    Hybrid Soundscape
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {AMBIENT_TRACKS.map((t) => {
                      const active = settings.ambientTrack === t.id
                      return (
                        <button
                          key={t.id}
                          onClick={() => handleAmbientChange(t.id)}
                          className="rounded-full px-3 py-1.5 text-xs font-medium transition-all"
                          style={{
                            background: active ? 'var(--accent)' : 'rgba(255,255,255,0.12)',
                            color: active ? (theme === 'dark' ? '#070b12' : '#fff') : 'var(--text-primary)',
                            border: '1px solid var(--glass-border)',
                          }}
                        >
                          {t.label}
                        </button>
                      )
                    })}
                  </div>
                  <label
                    className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors"
                    style={{
                      background: settings.ambientTrack === 'custom' ? 'var(--accent-soft)' : 'rgba(255,255,255,0.1)',
                      border: '1px dashed var(--glass-border)',
                    }}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span className="truncate">{customAudioName || 'Add custom audio file (MP3/WAV)'}</span>
                    <input type="file" accept="audio/*" className="hidden" onChange={handleCustomAudioUpload} />
                  </label>
                  <div className="mt-3 flex items-center gap-3">
                    <Volume2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={settings.ambientVolume}
                      onChange={(e) => handleVolumeChange(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="liquid-glass rounded-3xl p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--text-secondary)' }}>
                      Bells & Intervals
                    </h3>
                    <button
                      onClick={() => audioEngine.playBell(settings.bellStyle, 1)}
                      className="flex items-center gap-1 text-xs font-medium"
                      style={{ color: 'var(--accent)' }}
                    >
                      <Bell className="h-3 w-3" /> Preview
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {BELL_STYLES.map((b) => {
                      const active = settings.bellStyle === b.id
                      return (
                        <button
                          key={b.id}
                          onClick={() => setSettings((s) => ({ ...s, bellStyle: b.id }))}
                          className="rounded-full px-3 py-1.5 text-xs font-medium"
                          style={{
                            background: active ? 'var(--accent-soft)' : 'rgba(255,255,255,0.1)',
                            border: active ? '1px solid var(--accent)' : '1px solid var(--glass-border)',
                          }}
                        >
                          {b.label}
                        </button>
                      )
                    })}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span style={{ color: 'var(--text-secondary)' }}>Interval Bell</span>
                    <select
                      value={settings.intervalMinutes}
                      onChange={(e) => setSettings((s) => ({ ...s, intervalMinutes: Number(e.target.value) }))}
                      className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 outline-none shadow-sm"
                    >
                      <option className="bg-white text-slate-900" value={0}>Off</option>
                      <option className="bg-white text-slate-900" value={1}>Every 1 min</option>
                      <option className="bg-white text-slate-900" value={2}>Every 2 min</option>
                      <option className="bg-white text-slate-900" value={3}>Every 3 min</option>
                      <option className="bg-white text-slate-900" value={5}>Every 5 min</option>
                      <option className="bg-white text-slate-900" value={10}>Every 10 min</option>
                    </select>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {tab === 'history' && (
            <motion.section
              key="history"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Streak', value: `${stats.streak} days`, icon: Flame },
                  { label: 'Total Minutes', value: `${stats.totalMinutes} min`, icon: Clock },
                  { label: 'Sessions', value: stats.totalSessions, icon: CheckCircle2 },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="liquid-glass rounded-3xl p-5 text-center">
                    <Icon className="mx-auto h-5 w-5" style={{ color: 'var(--accent)' }} />
                    <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</p>
                  </div>
                ))}
              </div>

              {/* Weekly Minutes Bar Chart */}
              <div className="liquid-glass rounded-[2rem] p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-display text-2xl font-medium">Last 7 Days</h2>
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Minutes practiced</span>
                </div>
                <div className="mt-5 flex h-32 items-end justify-between gap-2 sm:gap-4">
                  {weeklyData.map((d) => {
                    const heightPct = d.minutes > 0 ? Math.max(12, Math.round((d.minutes / maxWeeklyMinutes) * 100)) : 6
                    return (
                      <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                        <span className="text-[10px] font-semibold" style={{ color: d.minutes > 0 ? 'var(--accent)' : 'var(--text-secondary)' }}>
                          {d.minutes > 0 ? `${d.minutes}m` : ''}
                        </span>
                        <div className="flex h-20 w-full max-w-[36px] items-end justify-center rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                          <div
                            className="w-full rounded-full transition-all duration-500"
                            style={{
                              height: `${heightPct}%`,
                              background: d.minutes > 0 ? 'var(--accent)' : 'var(--glass-border)',
                            }}
                          />
                        </div>
                        <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{d.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="liquid-glass rounded-[2rem] p-6">
                <h2 className="font-serif-display text-2xl font-medium">Reflection Journal</h2>
                {sessions.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      No sessions yet. Complete your first practice to start tracking your journey.
                    </p>
                    <button
                      onClick={() => setTab('coach')}
                      className="accent-button mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold"
                      style={{ color: theme === 'dark' ? '#070b12' : '#fff' }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Start Check-In
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {sessions.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-start justify-between gap-4 rounded-2xl p-4"
                        style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)' }}
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold">{s.patternName}</span>
                            {s.intention && (
                              <span className="rounded-full px-2 py-0.5 text-[10px] font-medium" style={{ background: 'rgba(255,255,255,0.15)' }}>
                                {s.intention}
                              </span>
                            )}
                            <span className="rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                              {s.durationMinutes} min
                            </span>
                            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                              {s.moodBefore} → {s.moodAfter}
                            </span>
                          </div>
                          {s.note && (
                            <p className="font-serif-display mt-1.5 text-base italic" style={{ color: 'var(--text-secondary)' }}>
                              “{s.note}”
                            </p>
                          )}
                          <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            {new Date(s.completedAt).toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={() => setSessions(storageService.deleteSession(s.id))}
                          className="rounded-full p-1.5 opacity-60 transition-opacity hover:opacity-100"
                          aria-label="Delete session"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Floating Bottom Liquid Pill Navigation */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 sm:hidden">
        <nav className="liquid-pill flex w-full max-w-xs items-center justify-around rounded-full p-1.5">
          {[
            { id: 'coach', label: 'Coach', icon: Compass },
            { id: 'timer', label: 'Timer', icon: Clock },
            { id: 'history', label: 'History', icon: History },
          ].map(({ id, label, icon: Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className="relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[10px] font-semibold transition-colors"
                style={{
                  color: active ? (theme === 'dark' ? '#070b12' : '#ffffff') : 'var(--text-secondary)',
                }}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    className="absolute inset-0 -z-10 rounded-full"
                    style={{ background: 'var(--accent)' }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Post-Session Reflection Modal */}
      <AnimatePresence>
        {showReflection && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-lg"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="liquid-glass-strong max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[2rem] p-6 sm:p-8"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                Session Complete
              </p>
              <h2 className="font-serif-display mt-1 text-3xl font-medium">How do you feel now?</h2>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {MOODS.map((m) => {
                  const active = moodAfter === m.id
                  return (
                    <button
                      key={m.id}
                      onClick={() => setMoodAfter(m.id)}
                      className="flex flex-col items-center gap-1 rounded-2xl p-2.5 text-xs font-medium"
                      style={{
                        background: active ? 'var(--accent-soft)' : 'rgba(255,255,255,0.12)',
                        border: active ? '1px solid var(--accent)' : '1px solid var(--glass-border)',
                      }}
                    >
                      <span className="text-lg">{m.emoji}</span>
                      <span>{m.label}</span>
                    </button>
                  )
                })}
              </div>
              <textarea
                rows={3}
                placeholder="Optional note: What came up during your sit?"
                value={journalNote}
                onChange={(e) => setJournalNote(e.target.value)}
                className="mt-4 w-full resize-none rounded-2xl p-3 text-sm outline-none"
                style={{
                  background: 'rgba(255,255,255,0.16)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-primary)',
                }}
              />
              <div className="mt-5 flex justify-end gap-2">
                <button
                  onClick={() => setShowReflection(false)}
                  className="liquid-pill rounded-full px-4 py-2 text-xs font-medium"
                >
                  Skip
                </button>
                <button
                  onClick={handleSaveReflection}
                  className="accent-button rounded-full px-5 py-2 text-xs font-semibold"
                  style={{ color: theme === 'dark' ? '#070b12' : '#fff' }}
                >
                  Save Reflection
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
