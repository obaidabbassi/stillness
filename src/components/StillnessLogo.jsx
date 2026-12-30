// Unique minimal brand mark for Stillness:
// Three soft concentric ripples meeting a calm central breath droplet.
export default function StillnessLogo({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="15.5" stroke="var(--accent)" strokeWidth="1.2" strokeOpacity="0.32" />
      <circle cx="18" cy="18" r="10.8" stroke="var(--accent)" strokeWidth="1.5" strokeOpacity="0.62" />
      <path
        d="M18 9.2C18 9.2 12.2 15.8 12.2 19.8C12.2 23 14.8 25.6 18 25.6C21.2 25.6 23.8 23 23.8 19.8C23.8 15.8 18 9.2 18 9.2Z"
        fill="var(--accent)"
      />
      <circle cx="18" cy="19.6" r="2.2" fill="#ffffff" fillOpacity="0.88" />
    </svg>
  )
}
