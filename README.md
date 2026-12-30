# Stillness — Meditation & Mindfulness Coach

A serene, frosted-glass meditation and mindfulness web application built with **React**, **Vite**, **Tailwind CSS**, and **Framer Motion**. Designed to act like a complete personal meditation coach—guiding users from daily check-in and posture arrival to timed breathwork, ambient soundscapes, spoken coaching cues, and post-session reflection.

---

## ✨ Features

- **Apple-Inspired Liquid Glass UI** — Multi-layered translucent frosted cards, specular highlights, floating pill navigation, and adaptive **Light / iPhone OLED Dark (`#000000`)** themes.
- **Daily Check-In & Tailored Coach** — Select your current mood, set an intention (*Peace, Clarity, Letting Go, Focus, Gratitude, Self-Compassion*), and receive an instant session recommendation.
- **Animated Meditating Guide (Female / Male)** — Serene SVG guide inside the breathing ring whose shoulders, torso, glowing heart orb, and crown halo move in sync with *Inhale / Hold / Exhale*.
- **Natural Spoken Voice Guide** — Calm, slow-paced Web Speech API coaching with **Female / Male** voice selection, ranking Neural/Natural voices first, plus a *Test Voice* preview.
- **Guided Breathwork & Custom Builder** — Includes *Box Breathing (4-4-4-4)*, *4-7-8*, *Coherent Breathing (5-5)*, *Open Awareness*, and a **Custom Rhythm** builder saved to `localStorage`.
- **Hybrid Web Audio Soundscapes & Bells** — Offline-ready synthesized **Soft Rain**, **Jungle Birds**, **Brown Noise**, **Ocean Waves**, **Bowl Drone**, plus custom MP3/WAV upload. Includes 6 bell styles (*Tibetan Bowl, Crystal Bowl 432Hz, Zen Gong, Soft Chime, Raindrop, Woodblock*) and interval chimes.
- **7-Day Foundations Program & Quick Resets** — Interactive Day 1 → Day 7 guided path with check-off tracking, plus 60-second *Physiological Sigh* and 2-minute *5-4-3-2-1 Grounding* resets.
- **Reflection Journal, Streaks & Weekly Chart** — Post-session *Before vs. After* mood rating, optional reflection notes, streak counter, and a **Last 7 Days** minutes bar chart.
- **Mobile-First & Responsive** — Bottom floating pill navigation on phones with safe-area padding, keyboard shortcuts (`Space` pause/resume, `M` mute), Screen Wake Lock, and PWA manifest.

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 4 |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
| **Audio** | Web Audio API + Web Speech API |
| **Persistence** | `localStorage` behind a clean `storageService` abstraction (ready for future cloud sync) |

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

---

## 🗺 Future Roadmap

- Multi-track layered ambient audio mixer
- User authentication & cloud sync (Supabase / Firebase)
- Offline Service Worker caching (full PWA install)
- Daily practice reminders

---

## 📄 License

MIT
