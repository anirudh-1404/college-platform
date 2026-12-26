import React, { useState, useEffect, useMemo } from 'react'
import {
  GraduationCap,
  Stethoscope,
  Cog,
  Building2,
  BookOpen,
  FlaskConical,
  Gavel,
  Landmark,
  Monitor,
  Palette,
  Pill,
  LayoutGrid,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { publicApi } from '../api/publicApi'
import { fadeInUp } from '../utils/animations'

// Automatic icon & label resolver for any stream from DB
const STREAM_LABELS = {
  engineering: 'Engineering',
  medical: 'Medical',
  management: 'Management',
  commerce: 'Commerce & Banking',
  arts: 'Arts & Humanities',
  science: 'Science',
  law: 'Law',
  pharmacy: 'Pharmacy',
  design: 'Design',
  computer: 'Computer & IT',
}

const getStreamIcon = (streamId = '') => {
  const s = String(streamId).toLowerCase().trim()
  if (s.includes('med') || s.includes('mbbs') || s.includes('health') || s.includes('nurs')) return Stethoscope
  if (s.includes('eng') || s.includes('btech') || s.includes('tech')) return Cog
  if (s.includes('manag') || s.includes('mba') || s.includes('bba') || s.includes('busi')) return Building2
  if (s.includes('art') || s.includes('human') || s.includes('media') || s.includes('jour')) return BookOpen
  if (s.includes('sci') || s.includes('res') || s.includes('bio') || s.includes('phys')) return FlaskConical
  if (s.includes('law') || s.includes('legal') || s.includes('llb')) return Gavel
  if (s.includes('comm') || s.includes('bank') || s.includes('fin') || s.includes('acc')) return Landmark
  if (s.includes('comp') || s.includes('bca') || s.includes('mca') || s === 'it') return Monitor
  if (s.includes('des') || s.includes('arch') || s.includes('fash')) return Palette
  if (s.includes('pharm')) return Pill
  return GraduationCap
}

const formatStreamTitle = (streamId = '') => {
  const key = String(streamId).toLowerCase().trim()
  if (STREAM_LABELS[key]) return STREAM_LABELS[key]
  return key
    .split(/[-_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

const MAX_VISIBLE_STREAMS = 6

const ExploreStreams = ({ onSelectStream, onNavigateListing }) => {
  const [colleges, setColleges] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAllStreams, setShowAllStreams] = useState(false)

  // Fetch live published colleges from backend
  useEffect(() => {
    let isMounted = true
    const loadPublishedColleges = async () => {
      try {
        const data = await publicApi.getColleges()
        if (isMounted) {
          setColleges(Array.isArray(data) ? data : [])
          setLoading(false)
        }
      } catch (err) {
        console.error('ExploreStreams fetch error:', err)
        if (isMounted) setLoading(false)
      }
    }
    loadPublishedColleges()
    return () => {
      isMounted = false
    }
  }, [])

  // Dynamic stream counts from live published colleges
  const activeStreams = useMemo(() => {
    if (!colleges || colleges.length === 0) return []

    const streamMap = {}
    colleges.forEach((c) => {
      const rawStream = (c.stream || 'engineering').toLowerCase().trim()
      streamMap[rawStream] = (streamMap[rawStream] || 0) + 1
    })

    return Object.entries(streamMap)
      .filter(([, count]) => count > 0)
      .map(([streamId, count]) => ({
        id: streamId,
        title: formatStreamTitle(streamId),
        icon: getStreamIcon(streamId),
        count,
      }))
      .sort((a, b) => b.count - a.count)
  }, [colleges])

  const handleSelectAll = () => {
    if (onNavigateListing) {
      onNavigateListing()
    } else if (onSelectStream) {
      onSelectStream('all')
    }
  }

  const handleSelectStream = (streamId) => {
    if (onSelectStream) {
      onSelectStream(streamId)
    } else if (onNavigateListing) {
      onNavigateListing({ stream: streamId })
    }
  }

  // Loading skeleton matching the horizontal tile strip
  if (loading) {
    return (
      <section className="py-10 sm:py-12 bg-[#F4F7FB] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-6 w-56 bg-slate-200 rounded-lg mx-auto mb-6 animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="h-[104px] rounded-xl bg-white border border-slate-200/80 animate-pulse"
              />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (activeStreams.length === 0) {
    return null
  }

  const hasExtraStreams = activeStreams.length > MAX_VISIBLE_STREAMS
  const visibleStreams =
    hasExtraStreams && !showAllStreams
      ? activeStreams.slice(0, MAX_VISIBLE_STREAMS)
      : activeStreams

  return (
    <section className="py-10 sm:py-14 bg-[#F4F7FB] border-b border-slate-200/70 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={fadeInUp}
          className="text-center space-y-1 mb-7 sm:mb-9"
        >
          <span className="text-brand-primary text-xs font-bold tracking-wider uppercase inline-flex items-center gap-1">
            <span>&gt;&gt;</span>
            <span>Academic Disciplines</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Explore by Field of Study
          </h2>
        </motion.div>

        {/* Horizontal Category Tile Bar */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          variants={fadeInUp}
          className="flex flex-wrap justify-center gap-3"
        >
          {/* 1. Featured Primary Tile: All Colleges */}
          <button
            type="button"
            onClick={handleSelectAll}
            className="relative overflow-hidden flex-1 min-w-[138px] max-w-[175px] h-[106px] px-3 py-3.5 rounded-xl bg-[#033C8D] hover:bg-[#022F70] text-white shadow-md hover:shadow-lg transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer group"
          >
            <GraduationCap className="h-6 w-6 text-white mb-1.5 transition-transform duration-200 group-hover:-translate-y-0.5" strokeWidth={1.8} />
            <span className="text-[13px] font-bold leading-tight text-white">
              All Colleges
            </span>
            <span className="text-[15px] font-extrabold text-white/95 mt-0.5 tabular-nums">
              {colleges.length.toLocaleString('en-IN')}
            </span>
            {/* Signature Gold Bottom Bar */}
            <span className="absolute bottom-0 left-0 right-0 h-[3.5px] bg-[#F59E0B]" />
          </button>

          {/* 2. Dynamic Stream Tiles */}
          {visibleStreams.map((stream) => {
            const IconComponent = stream.icon
            return (
              <button
                type="button"
                key={stream.id}
                onClick={() => handleSelectStream(stream.id)}
                className="relative overflow-hidden flex-1 min-w-[138px] max-w-[175px] h-[106px] px-3 py-3.5 rounded-xl bg-white border border-slate-200/85 hover:border-[#033C8D]/40 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] hover:shadow-[0_10px_24px_-8px_rgba(3,60,141,0.18)] transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer group"
              >
                <IconComponent
                  className="h-6 w-6 text-[#1E3A5F] group-hover:text-[#033C8D] mb-1.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                />
                <span className="text-[13px] font-bold leading-tight text-[#1E293B] group-hover:text-[#033C8D] line-clamp-1 w-full px-1">
                  {stream.title}
                </span>
                <span className="text-[15px] font-extrabold text-[#0F172A] mt-0.5 tabular-nums">
                  {stream.count.toLocaleString('en-IN')}
                </span>
                {/* Subtle gold hover indicator at bottom */}
                <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#F59E0B] scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-center" />
              </button>
            )
          })}

          {/* 3. More Categories Tile */}
          <button
            type="button"
            onClick={() => {
              if (hasExtraStreams) {
                setShowAllStreams((prev) => !prev)
              } else {
                handleSelectAll()
              }
            }}
            className="relative overflow-hidden flex-1 min-w-[138px] max-w-[175px] h-[106px] px-3 py-3.5 rounded-xl bg-white border border-slate-200/85 hover:border-[#033C8D]/40 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] hover:shadow-[0_10px_24px_-8px_rgba(3,60,141,0.18)] transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer group"
          >
            <LayoutGrid
              className="h-6 w-6 text-[#1E3A5F] group-hover:text-[#033C8D] mb-1.5 transition-transform duration-200 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
            />
            <span className="text-[13px] font-bold leading-tight text-[#1E293B] group-hover:text-[#033C8D]">
              {hasExtraStreams && showAllStreams ? 'Show Less' : 'More Categories'}
            </span>
            {hasExtraStreams && showAllStreams ? (
              <ChevronUp className="h-4 w-4 text-slate-500 group-hover:text-[#033C8D] mt-1" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500 group-hover:text-[#033C8D] mt-1" />
            )}
            <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#F59E0B] scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-center" />
          </button>
        </motion.div>
      </div>
    </section>
  )
}

export default ExploreStreams
