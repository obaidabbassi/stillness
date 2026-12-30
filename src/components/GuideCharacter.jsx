import { motion } from 'framer-motion'

// Attractive, serene animated meditating guide (Female / Male)
// with layered breathing motion: shoulder & torso rise, glowing heart orb,
// concentric breath ripples, and gently drifting light motes.
export default function GuideCharacter({
  gender = 'female',
  phaseKey = 'ready',
  duration = 4,
  isRunning = false,
  isPaused = false,
}) {
  const active = isRunning && !isPaused
  const isInhale = active && (phaseKey === 'inhale' || phaseKey === 'hold1')
  const isExhale = active && (phaseKey === 'exhale' || phaseKey === 'hold2')
  const isHold = active && (phaseKey === 'hold1' || phaseKey === 'hold2')

  const torsoScaleY = isInhale ? 1.07 : isExhale ? 0.96 : 1
  const shoulderY = isInhale ? -5 : isExhale ? 3 : 0
  const headY = isInhale ? -6 : isExhale ? 2.5 : 0

  return (
    <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full sm:h-32 sm:w-32">
      {/* Concentric breathing ripple rings kept strictly inside the timer circle */}
      <motion.div
        animate={{
          scale: isInhale ? 1.1 : isExhale ? 0.88 : 0.96,
          opacity: isInhale ? 0.48 : isExhale ? 0.12 : 0.22,
        }}
        transition={{ duration, ease: 'easeInOut' }}
        className="pointer-events-none absolute h-24 w-24 rounded-full sm:h-28 sm:w-28"
        style={{ border: '1px solid var(--accent)' }}
      />
      <motion.div
        animate={{
          scale: isInhale ? 1.04 : isExhale ? 0.84 : 0.94,
          opacity: isInhale ? 0.65 : isExhale ? 0.2 : 0.32,
        }}
        transition={{ duration: duration * 0.92, ease: 'easeInOut' }}
        className="pointer-events-none absolute h-24 w-24 rounded-full sm:h-28 sm:w-28"
        style={{
          background: 'radial-gradient(circle, var(--accent-glow), transparent 72%)',
        }}
      />

      {/* Soft drifting breath motes kept compact inside the ring */}
      {active && [0, 1, 2, 3].map((i) => {
        const angle = (i * 90 + 45) * (Math.PI / 180)
        const x = Math.cos(angle) * 34
        const y = Math.sin(angle) * 30
        return (
          <motion.span
            key={i}
            animate={{
              x: isInhale ? x * 1.1 : x * 0.82,
              y: isInhale ? y - 8 : y + 4,
              opacity: isInhale ? [0.25, 0.9, 0.45] : [0.45, 0.12, 0.2],
            }}
            transition={{ duration, ease: 'easeInOut' }}
            className="pointer-events-none absolute h-1.5 w-1.5 rounded-full"
            style={{
              background: 'var(--accent)',
              boxShadow: '0 0 8px var(--accent)',
            }}
          />
        )
      })}

      {/* Animated SVG Meditating Guide */}
      <svg
        viewBox="0 0 160 150"
        className="relative z-10 h-full w-full"
        fill="none"
        aria-label={`Animated ${gender} meditation guide`}
      >
        <defs>
          <linearGradient id="guideBody" x1="80" y1="22" x2="80" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.98" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.58" />
          </linearGradient>
          <radialGradient id="heartGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="60%" stopColor="var(--accent)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground cushion shadow */}
        <ellipse cx="80" cy="128" rx="48" ry="8" fill="var(--accent-soft)" />

        {/* Crossed legs (lotus base) */}
        <path
          d="M36 116C39 101 56 96 80 96C104 96 121 101 124 116C124 123 105 127 80 127C55 127 36 123 36 116Z"
          fill="url(#guideBody)"
          opacity="0.78"
        />
        {/* Subtle lap fold */}
        <path
          d="M52 114C62 119 98 119 108 114"
          stroke="#ffffff"
          strokeOpacity="0.24"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Animated torso, shoulders & flowing arms */}
        <motion.g
          animate={{ y: shoulderY, scaleY: torsoScaleY }}
          style={{ originX: '80px', originY: '104px' }}
          transition={{ duration, ease: 'easeInOut' }}
        >
          <path
            d={
              gender === 'male'
                ? 'M49 72C51 58 64 53 80 53C96 53 109 58 111 72L118 104C106 106 94 102 80 102C66 102 54 106 42 104L49 72Z'
                : 'M53 72C55 59 66 54 80 54C94 54 105 59 107 72L113 104C102 106 92 102 80 102C68 102 58 106 47 104L53 72Z'
            }
            fill="url(#guideBody)"
          />

          {/* Soft shoulder highlight */}
          <path
            d="M57 65C63 59 97 59 103 65"
            stroke="#ffffff"
            strokeOpacity="0.28"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Glowing heart-center breath orb */}
          <motion.circle
            cx="80"
            cy="78"
            r="16"
            fill="url(#heartGlow)"
            animate={{
              scale: isInhale ? 1.38 : isExhale ? 0.72 : 0.95,
              opacity: isInhale ? 0.95 : isHold ? 0.8 : 0.42,
            }}
            transition={{ duration, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="80"
            cy="78"
            r="4.5"
            fill="#ffffff"
            animate={{
              scale: isInhale ? 1.45 : isExhale ? 0.78 : 1,
              opacity: isInhale ? 0.95 : 0.55,
            }}
            transition={{ duration, ease: 'easeInOut' }}
          />

          {/* Hands resting softly on knees */}
          <circle cx="48" cy="104" r="4.8" fill="var(--accent)" />
          <circle cx="112" cy="104" r="4.8" fill="var(--accent)" />
        </motion.g>

        {/* Animated head + serene crown halo */}
        <motion.g
          animate={{ y: headY }}
          transition={{ duration, ease: 'easeInOut' }}
        >
          <motion.circle
            cx="80"
            cy="37"
            r="22"
            stroke="var(--accent)"
            strokeWidth="0.9"
            strokeOpacity="0.45"
            animate={{
              scale: isInhale ? 1.18 : isExhale ? 0.94 : 1,
              opacity: isInhale ? 0.7 : 0.25,
            }}
            transition={{ duration, ease: 'easeInOut' }}
          />

          <circle cx="80" cy="37" r={gender === 'male' ? 13.5 : 12.5} fill="url(#guideBody)" />

          {/* Gentle hair accent for female / male silhouette */}
          {gender === 'female' ? (
            <>
              <circle cx="80" cy="21" r="5.8" fill="var(--accent)" />
              <path
                d="M68 35C69 26 91 26 92 35"
                stroke="#ffffff"
                strokeOpacity="0.34"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </>
          ) : (
            <path
              d="M68 32C71 24 89 24 92 32"
              stroke="#ffffff"
              strokeOpacity="0.34"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}

          {/* Peaceful closed eyes & subtle smile */}
          <path d="M73.5 37.5C75 39 77 39 78 37.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.88" />
          <path d="M82 37.5C83 39 85 39 86.5 37.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.88" />
          <path d="M77.5 42.5C79 43.8 81 43.8 82.5 42.5" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.65" />
        </motion.g>
      </svg>
    </div>
  )
}
