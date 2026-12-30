# Meditation & Mindfulness Coach Website — Project Plan

> **Vision:** A calm, distraction-free web application that acts like a **complete personal meditation coach**—guiding users step by step from check-in and breathing warm-ups to timed sessions, gentle cues, journaling, and long-term habit building.

---

## 1. Core Experience Flow (The "Complete Coach" Journey)

1. **Daily Check-In (Before Session)**
   - Ask how the user is feeling (Stressed, Anxious, Tired, Restless, Neutral, Calm).
   - Ask available time (2, 5, 10, 15, 20, or 30+ minutes).
   - Recommend a tailored session automatically (e.g., *Box Breathing for Anxiety*, *Body Scan for Sleep*, *Focus Anchor for Work*).

2. **Pre-Session Preparation**
   - Posture & environment checklist (sit comfortably, relax shoulders, soften gaze/close eyes).
   - Optional 30–60 second breathing warm-up before the main timer begins.
   - Choice of soundscape (Rain, Forest, Ocean, Soft Drone, Silence) and bell style (Tibetan Bowl, Soft Chime, Woodblock).

3. **Guided Timer Session (Core Feature)**
   - Clean, distraction-free circular/breathing-ring timer.
   - **Interval Bells:** Gentle chimes at user-defined intervals (e.g., every 2 or 5 minutes) to bring attention back.
   - **On-Screen & Voice/Text Prompts:** Step-by-step coaching cues (e.g., *"Inhale for 4s → Hold for 4s → Exhale for 4s → Hold for 4s"*, or *"Notice the sensation of your breath at your nostrils"*).
   - **Controls:** Pause, Resume, End Early, Mute/Adjust Ambient Volume, Toggle Screen Wake Lock (keeps screen awake).
   - **End-of-Session Closing Bell:** Three soft bells fading out smoothly.

4. **Post-Session Reflection**
   - Quick mood rating *after* the session (compare Before vs. After).
   - Optional 1-line journal note (*"What came up during your sit?"*).
   - Streak & total minutes celebration (calm, non-gamified encouragement).

---

## 2. Key Modules & Features

### A. Meditation Timer & Breathwork Studio
- Custom duration slider (1–120 minutes).
- Preset breathwork patterns:
  - **Box Breathing (4-4-4-4)** — focus & calm.
  - **4-7-8 Breathing** — relaxation & sleep.
  - **Coherent Breathing (5-5)** — nervous system balance.
  - **Custom Pattern** — user sets Inhale / Hold / Exhale / Hold.
- Visual pacer ring that smoothly expands and contracts with each breath.
- Interval bells and ending chime selection.

### B. Guided Programs & Courses (Coaching Paths)
- **7-Day Foundations:** Learn posture, breath awareness, handling wandering thoughts, and consistency.
- **Stress & Anxiety Relief:** Grounding exercises, 5-4-3-2-1 sensory check, rapid breath resets.
- **Deep Focus:** Single-point focus and pre-work clarity sessions.
- **Sleep & Wind-Down:** Progressive muscle relaxation and body scan scripts.
- **Loving-Kindness (Metta):** Compassion-building guided practices.

### C. Soundscape Mixer
- Layered ambient audio using Web Audio API (no heavy downloads required for synthesized sounds) + optional local audio tracks:
  - Rain, Wind, Ocean Waves, White/Pink/Brown Noise, Soft Singing Bowl drone.
- Individual volume sliders per layer.

### D. Progress, Streaks & Journal
- Daily streak counter (with gentle "grace day" option so users don't quit if they miss a day).
- Weekly & monthly total minutes chart.
- Mood shift history (Before vs. After session).
- Searchable reflection journal.

### E. Reminders & Habit Support
- Optional daily practice reminder time.
- Minimalist dark/light calm themes (e.g., *Dawn*, *Sage Forest*, *Midnight*).

---

## 3. Suggested Tech Stack (Simple & Modern)

| Layer | Recommendation | Why |
| :--- | :--- | :--- |
| **Frontend** | React + Vite + Tailwind CSS | Fast, responsive, ideal for layered Liquid Glass surfaces |
| **Animations** | Framer Motion + CSS transitions | Silky-smooth breathing ring, specular sheen, and calm fades |
| **Audio Engine** | Web Audio API (synthesized) + custom MP3/audio upload | Built-in offline bells/ambience plus support for your own audio files |
| **State & Storage** | Repository/service layer backed by `localStorage` | Works offline immediately, structured for easy cloud sync & user accounts later |
| **PWA Support** | Service Worker + Web Manifest | Installable on mobile & desktop, offline-ready |

---

## 4. Pages & Information Architecture

```text
/                 → Home / Today's Coach (Check-in + Quick Start)
/timer            → Distraction-Free Timer & Breathwork Pacer
/programs         → Guided Multi-Day Courses & Technique Library
/journal          → Past Sessions, Mood Trends & Notes
/progress         → Streaks, Total Minutes & Weekly Calendar
/settings         → Theme, Default Bell, Ambient Audio & Reminders
```

---

## 5. Design Principles (UI/UX)

- **Apple Liquid Glass Aesthetic:** Layered frosted translucency (`backdrop-filter: blur`), crisp hairline inner borders, subtle specular highlights, and floating pill navigation over soft, slowly shifting ambient gradients.
- **Adaptive Light / Dark Toggle:** Airy frosted light mode and deep serene dark mode, both maintaining comfortable contrast.
- **Guided In-Session Coaching:** Visual breathing ring paired with calm text cues and gentle interval/closing chimes.
- **Zero Clutter During Practice:** Hide navigation and distractions once the timer starts.
- **Gentle Feedback:** Smooth fades instead of jarring popups or loud alerts.
- **Accessible:** High contrast text, keyboard shortcuts (`Space` to pause/resume, `M` to mute), reduced-motion option.

---

## 6. Development Roadmap (Phased Approach)

- **Phase 1 — Core MVP**
  - Home check-in that recommends a session.
  - Working circular meditation timer with interval bells & ending chime.
  - Visual breathing pacer (Box Breathing, 4-7-8, Coherent, Custom).
  - Basic ambient sound mixer (Rain, Brown Noise, Soft Drone).
  - `localStorage` session history & streak counter.

- **Phase 2 — Complete Coach Experience**
  - Pre-session posture/intention screen & post-session mood/journal reflection.
  - Guided text/audio coaching scripts for key programs (Foundations, Stress, Sleep, Focus).
  - Progress dashboard with weekly stats and mood-shift comparison.

- **Phase 3 — Polish & Extras**
  - Voice narration / TTS option for eyes-closed coaching.
  - PWA offline installation & Screen Wake Lock API.
  - Optional user accounts & cloud sync.
  - Multiple calming color themes.

---

## 7. Confirmed Decisions
- **Stack:** React + Vite + Tailwind CSS + Framer Motion
- **UI Style:** Apple Liquid Glass with adaptive Light/Dark toggle
- **Coaching Mode:** Text cues + visual breathing ring + gentle chimes
- **Audio:** Hybrid — built-in synthesized Web Audio API sounds/bells + support for adding custom audio files
- **Persistence:** `localStorage` for MVP behind a clean storage service layer, ready for user accounts & cloud sync later

## 8. Next Step
Whenever you're ready, tell me to start **Phase 1** and I'll scaffold the React + Vite project and build the Liquid Glass UI shell, daily check-in, timer, breathing pacer, and hybrid audio mixer.
