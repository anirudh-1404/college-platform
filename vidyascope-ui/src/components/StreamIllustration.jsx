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

const StreamIllustration = ({ streamId, className = 'w-11 h-11' }) => {
  const key = resolveIllustrationKey(streamId)

  switch (key) {
    case 'engineering':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Gear behind */}
          <circle cx="33" cy="17" r="7" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.8" />
          <circle cx="33" cy="17" r="2.8" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.6" />
          {/* Engineer torso */}
          <path d="M9 40c0-6.6 5.4-11 12-11s12 4.4 12 11v2H9v-2z" fill="#1E3A8A" />
          <path d="M18 29l3 5 3-5" fill="#FFFFFF" />
          {/* Face */}
          <circle cx="21" cy="21" r="6.5" fill="#FDBA74" />
          {/* Safety helmet */}
          <path d="M13.5 18.5c0-4.4 3.4-8 7.5-8s7.5 3.6 7.5 8H13.5z" fill="#F59E0B" />
          <rect x="12" y="17.5" width="18" height="2.6" rx="1.3" fill="#D97706" />
          <rect x="19.5" y="10.5" width="3" height="7" rx="1.2" fill="#FDE68A" />
        </svg>
      )

    case 'management':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Rising bar chart card */}
          <rect x="19" y="8" width="21" height="17" rx="3.5" fill="#ECFDF5" stroke="#059669" strokeWidth="1.8" />
          <rect x="23" y="18" width="3" height="4" rx="1" fill="#34D399" />
          <rect x="28" y="15" width="3" height="7" rx="1" fill="#10B981" />
          <rect x="33" y="12" width="3" height="10" rx="1" fill="#047857" />
          {/* Briefcase */}
          <rect x="8" y="21" width="24" height="18" rx="3.5" fill="#F97316" />
          <path d="M16 21v-3a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
          <path d="M8 28.5h24" stroke="#FDBA74" strokeWidth="1.8" />
          <rect x="18" y="26.5" width="4" height="4" rx="1" fill="#FFF7ED" />
        </svg>
      )

    case 'commerce':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Monitor / ledger */}
          <rect x="11" y="17" width="28" height="19" rx="3" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
          <path d="M21 36v4m6-4v4m-10 0h16" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" />
          {/* Bank pediment inside */}
          <path d="M17 24l8-4.5 8 4.5H17z" fill="#0284C7" />
          <path d="M19.5 24v7m3.7-7v7m3.6-7v7m3.7-7v7" stroke="#0369A1" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M17 31.5h16" stroke="#0369A1" strokeWidth="1.8" strokeLinecap="round" />
          {/* Gold coin */}
          <circle cx="13" cy="14" r="6.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1.8" />
          <text x="13" y="17" textAnchor="middle" fill="#78350F" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">
            ₹
          </text>
        </svg>
      )

    case 'medical':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Shield */}
          <path
            d="M24 6l14 5.5v11.2c0 9.1-5.9 16.5-14 19.3-8.1-2.8-14-10.2-14-19.3V11.5L24 6z"
            fill="#EF4444"
          />
          <path
            d="M24 8.5l11.5 4.5v9.7c0 7.6-4.8 13.9-11.5 16.5V8.5z"
            fill="#DC2626"
          />
          {/* White circle & cross */}
          <circle cx="24" cy="23" r="8.5" fill="#FFFFFF" />
          <rect x="22" y="18" width="4" height="10" rx="1.2" fill="#EF4444" />
          <rect x="19" y="21" width="10" height="4" rx="1.2" fill="#EF4444" />
        </svg>
      )

    case 'law':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Pillar */}
          <path d="M24 10v28" stroke="#6D28D9" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="15" y="37" width="18" height="3.5" rx="1.7" fill="#5B21B6" />
          {/* Beam */}
          <path d="M11 16h26" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="11" r="2.8" fill="#F59E0B" />
          {/* Left pan */}
          <path d="M13 16l-4 10h8l-4-10z" stroke="#8B5CF6" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M8.5 26a4.5 4.5 0 0 0 9 0h-9z" fill="#FBBF24" />
          {/* Right pan */}
          <path d="M35 16l-4 10h8l-4-10z" stroke="#8B5CF6" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M30.5 26a4.5 4.5 0 0 0 9 0h-9z" fill="#FBBF24" />
        </svg>
      )

    case 'science':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Conical flask */}
          <path
            d="M19 9h10m-8 0v9.5L12.5 34a4 4 0 0 0 3.5 6h16a4 4 0 0 0 3.5-6L27 18.5V9"
            fill="#ECFEFF"
            stroke="#0891B2"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Liquid */}
          <path d="M15.2 29h17.6l2.2 4.3a2.8 2.8 0 0 1-2.5 4.2h-17a2.8 2.8 0 0 1-2.5-4.2L15.2 29z" fill="#06B6D4" />
          {/* Bubbles */}
          <circle cx="22" cy="24" r="2" fill="#22D3EE" />
          <circle cx="27" cy="20" r="1.5" fill="#67E8F9" />
          <circle cx="25" cy="33" r="1.8" fill="#CFFAFE" />
        </svg>
      )

    case 'arts':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Palette */}
          <path
            d="M24 8C14.6 8 7 15.2 7 24c0 8.5 7 15.5 15.8 15.5 2.4 0 4.2-1.5 4.2-3.6 0-1-.4-1.8-1-2.5-.6-.7-.9-1.4-.9-2.2 0-1.9 1.5-3.2 3.5-3.2h4.2c4.5 0 8.2-3.5 8.2-7.8C41 13.3 33.4 8 24 8z"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="1.8"
          />
          <circle cx="15.5" cy="21" r="2.7" fill="#EF4444" />
          <circle cx="21" cy="14.5" r="2.7" fill="#3B82F6" />
          <circle cx="29" cy="14.5" r="2.7" fill="#10B981" />
          <circle cx="34" cy="21" r="2.7" fill="#8B5CF6" />
          <circle cx="16.5" cy="29" r="2.5" fill="#F97316" />
        </svg>
      )

    case 'pharmacy':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="11" y="17" width="26" height="14" rx="7" transform="rotate(-35 24 24)" fill="#14B8A6" />
          <path d="M22.5 22.5l8.5-6a7 7 0 0 1 8 11.5l-8.5 6-8-11.5z" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.6" />
          <circle cx="34" cy="34" r="6" fill="#0D9488" />
          <path d="M34 31v6m-3-3h6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    case 'design':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="10" width="22" height="28" rx="3.5" fill="#FDF2F8" stroke="#DB2777" strokeWidth="1.8" />
          <path d="M27 17l11 11-4 4-11-11 4-4z" fill="#6366F1" />
          <path d="M38 28l2 6-6-2 4-4z" fill="#F59E0B" />
          <circle cx="17" cy="20" r="3.5" fill="#EC4899" />
          <path d="M13 31h10" stroke="#F472B6" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    case 'computer':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="11" width="30" height="21" rx="3" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <path d="M6 35h36a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="#1D4ED8" />
          <path d="M19 18l-4 3.5 4 3.5m10-7l4 3.5-4 3.5m-4-8l-2 9" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          {/* Graduation cap */}
          <path d="M24 10L6 18.5 24 27l18-8.5L24 10z" fill="#033C8D" />
          <path d="M13 22v9c0 3 5 6 11 6s11-3 11-6v-9l-11 5.2L13 22z" fill="#3B82F6" />
          <path d="M40 19.5v9" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="30" r="2.2" fill="#F59E0B" />
        </svg>
      )
  }
}

export default StreamIllustration
