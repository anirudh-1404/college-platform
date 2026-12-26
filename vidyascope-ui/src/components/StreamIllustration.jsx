import React from 'react'

const resolveIllustrationKey = (streamId = '') => {
  const s = String(streamId).toLowerCase().trim()
  if (s.includes('eng') || s.includes('btech') || s.includes('tech')) return 'engineering'
  if (s.includes('manag') || s.includes('mba') || s.includes('bba') || s.includes('busi')) return 'management'
  if (s.includes('comm') || s.includes('bank') || s.includes('fin') || s.includes('acc')) return 'commerce'
  if (s.includes('med') || s.includes('mbbs') || s.includes('health') || s.includes('nurs') || s.includes('dent')) return 'medical'
  if (s.includes('law') || s.includes('legal') || s.includes('llb')) return 'law'
  if (s.includes('sci') || s.includes('res') || s.includes('phys') || s.includes('bio')) return 'science'
  if (s.includes('art') || s.includes('human') || s.includes('media') || s.includes('jour')) return 'arts'
  if (s.includes('pharm')) return 'pharmacy'
  if (s.includes('des') || s.includes('arch') || s.includes('fash')) return 'design'
  if (s.includes('comp') || s.includes('bca') || s.includes('mca') || s === 'it') return 'computer'
  return 'default'
}

const StreamIllustration = ({ streamId, className = 'w-10 h-10' }) => {
  const key = resolveIllustrationKey(streamId)

  switch (key) {
    case 'engineering':
      // Microchip & precision circuit blueprint
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Chip pins */}
          <path
            d="M17 7v5m7-5v5m7-5v5M17 36v5m7-5v5m7-5v5M7 17h5m-5 7h5m-5 7h5m24-14h5m-5 7h5m-5 7h5"
            stroke="#3B82F6"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Outer chip */}
          <rect x="12" y="12" width="24" height="24" rx="5.5" fill="#033C8D" />
          {/* Inner glowing core */}
          <rect x="17.5" y="17.5" width="13" height="13" rx="3" fill="#38BDF8" />
          <path d="M21.5 24h5M24 21.5v5" stroke="#033C8D" strokeWidth="2.2" strokeLinecap="round" />
          {/* Corner nodes */}
          <circle cx="15.5" cy="15.5" r="1.2" fill="#93C5FD" />
          <circle cx="32.5" cy="32.5" r="1.2" fill="#93C5FD" />
        </svg>
      )

    case 'management':
      // Executive strategy compass + ascending trajectory
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Layered strategy card */}
          <rect x="8" y="13" width="32" height="26" rx="6" fill="#4338CA" />
          <rect x="12" y="9" width="24" height="8" rx="3" fill="#818CF8" />
          {/* Rising trend arrow */}
          <path
            d="M14 31l7-7 5 4 8-9"
            stroke="#FDE047"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M29 19h5v5"
            stroke="#FDE047"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Milestone dots */}
          <circle cx="14" cy="31" r="2.2" fill="#FFFFFF" />
          <circle cx="21" cy="24" r="2.2" fill="#FFFFFF" />
          <circle cx="26" cy="28" r="2.2" fill="#FFFFFF" />
        </svg>
      )

    case 'commerce':
      // Sleek financial portfolio & candlestick bars
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Rounded ledger card */}
          <rect x="8" y="10" width="32" height="28" rx="6" fill="#065F46" />
          {/* Bars */}
          <rect x="14" y="25" width="4.5" height="8" rx="2" fill="#6EE7B7" />
          <rect x="21.75" y="20" width="4.5" height="13" rx="2" fill="#34D399" />
          <rect x="29.5" y="15" width="4.5" height="18" rx="2" fill="#FBBF24" />
          {/* Top accent curve */}
          <path d="M14 18c4-3 10-3 15-1" stroke="#A7F3D0" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )

    case 'medical':
      // Modern stethoscope & live heartbeat wave
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Soft medical pill card */}
          <rect x="8" y="10" width="32" height="28" rx="8" fill="#0F766E" />
          {/* Heartbeat ECG wave */}
          <path
            d="M11 25h6l3-8 4.5 14 3.5-9 2.5 3H37"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Coral pulse dot */}
          <circle cx="34.5" cy="16" r="3.2" fill="#FB7185" />
        </svg>
      )

    case 'law':
      // Open legal codex + golden gavel crest
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M9 13c5-2 10-1 15 2 5-3 10-4 15-2v23c-5-2-10-1-15 2-5-3-10-4-15-2V13z"
            fill="#6D28D9"
          />
          <path d="M24 15v23" stroke="#DDD6FE" strokeWidth="2" />
          <path d="M13 20h7m-7 5h7m8-5h7m-7 5h7" stroke="#EDE9FE" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="11" r="4" fill="#F59E0B" />
        </svg>
      )

    case 'science':
      // Orbital atom with glowing nucleus
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <ellipse cx="24" cy="24" rx="17" ry="7.5" transform="rotate(30 24 24)" stroke="#0284C7" strokeWidth="2.3" />
          <ellipse cx="24" cy="24" rx="17" ry="7.5" transform="rotate(-30 24 24)" stroke="#06B6D4" strokeWidth="2.3" />
          <ellipse cx="24" cy="24" rx="17" ry="7.5" transform="rotate(90 24 24)" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="24" cy="24" r="5" fill="#0369A1" />
          <circle cx="24" cy="24" r="2.2" fill="#BAE6FD" />
        </svg>
      )

    case 'arts':
      // Creative layered geometric prism & fountain nib
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="21" r="10" fill="#FB7185" fillOpacity="0.88" />
          <circle cx="29" cy="22" r="9.5" fill="#FBBF24" fillOpacity="0.85" />
          <circle cx="24" cy="30" r="9" fill="#8B5CF6" fillOpacity="0.85" />
          <circle cx="24" cy="24" r="3" fill="#FFFFFF" />
        </svg>
      )

    case 'pharmacy':
      // Dual-tone capsule & leaf molecule
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="11" y="17" width="26" height="14" rx="7" transform="rotate(-35 24 24)" fill="#0D9488" />
          <path d="M22.5 22.5l8.5-6a7 7 0 0 1 8 11.5l-8.5 6-8-11.5z" fill="#99F6E4" />
          <circle cx="34" cy="34" r="5.5" fill="#0F766E" />
          <path d="M34 31.5v5m-2.5-2.5h5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    case 'design':
      // Bezier pen & studio grid
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="9" width="30" height="30" rx="7" fill="#BE185D" />
          <path d="M16 32l4-12 12-4-4 12-12 4z" fill="#FBCFE8" />
          <circle cx="24" cy="24" r="2.5" fill="#BE185D" />
        </svg>
      )

    case 'computer':
      // Terminal window with code spark
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="10" width="32" height="28" rx="6" fill="#1E293B" />
          <circle cx="14" cy="16" r="1.5" fill="#FB7185" />
          <circle cx="19" cy="16" r="1.5" fill="#FBBF24" />
          <circle cx="24" cy="16" r="1.5" fill="#34D399" />
          <path d="M15 25l4 3.5-4 3.5m7 0h8" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    default:
      // VidyaScope academic crest / graduation cap
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 10L6 18.5 24 27l18-8.5L24 10z" fill="#033C8D" />
          <path d="M13 22v9c0 3 5 6 11 6s11-3 11-6v-9l-11 5.2L13 22z" fill="#3B82F6" />
          <path d="M40 19.5v9" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="30" r="2.2" fill="#F59E0B" />
        </svg>
      )
  }
}

export default StreamIllustration
