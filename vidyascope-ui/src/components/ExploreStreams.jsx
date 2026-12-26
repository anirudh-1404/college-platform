import React, { useState, useEffect, useMemo } from 'react'
import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { publicApi } from '../api/publicApi'
import { fadeInUp, staggerContainer, cardVariant } from '../utils/animations'
import StreamIllustration from './StreamIllustration'

// Master metadata catalogue for streams with clean labels & subtle accent styling
const STREAM_METADATA = {
  engineering: {
    id: 'engineering',
    title: 'Engineering',
    iconBg: 'bg-blue-50/80',
    borderHover: 'hover:border-[#033C8D]/35',
  },
  management: {
    id: 'management',
    title: 'Management',
    iconBg: 'bg-orange-50/80',
    borderHover: 'hover:border-orange-300',
  },
  commerce: {
    id: 'commerce',
    title: 'Commerce & Banking',
    iconBg: 'bg-sky-50/80',
    borderHover: 'hover:border-sky-300',
  },
  medical: {
    id: 'medical',
    title: 'Medical',
    iconBg: 'bg-rose-50/80',
    borderHover: 'hover:border-rose-300',
  },
  law: {
    id: 'law',
    title: 'Law & Legal',
    iconBg: 'bg-purple-50/80',
    borderHover: 'hover:border-purple-300',
  },
  science: {
    id: 'science',
    title: 'Science & Research',
    iconBg: 'bg-cyan-50/80',
    borderHover: 'hover:border-cyan-300',
  },
  arts: {
    id: 'arts',
    title: 'Arts & Humanities',
    iconBg: 'bg-amber-50/80',
    borderHover: 'hover:border-amber-300',
  },
}

const ExploreStreams = ({ onSelectStream, onNavigateListing }) => {
  const [colleges, setColleges] = useState([])
  const [loading, setLoading] = useState(true)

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

  // 100% Dynamic detection: Only keep streams that actually have >= 1 published college, with live counts
  const activeStreams = useMemo(() => {
    if (!colleges || colleges.length === 0) return []

    const streamMap = {}
    colleges.forEach((c) => {
      const rawStream = (c.stream || 'engineering').toLowerCase().trim()
      if (!streamMap[rawStream]) {
        streamMap[rawStream] = { count: 0 }
      }
      streamMap[rawStream].count += 1
    })

    const presentStreamIds = Object.keys(streamMap).filter(
      (streamId) => streamMap[streamId] && streamMap[streamId].count > 0
    )

    return presentStreamIds
      .map((streamId) => {
        const count = streamMap[streamId].count
        if (STREAM_METADATA[streamId]) {
          return { ...STREAM_METADATA[streamId], count }
        }
        const formattedTitle = streamId
          .split(/[-_\s]+/)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ')
        return {
          id: streamId,
          title: formattedTitle,
          iconBg: 'bg-indigo-50/80',
          borderHover: 'hover:border-indigo-300',
          count,
        }
      })
      .sort((a, b) => b.count - a.count)
  }, [colleges])

  const handleClick = (streamId) => {
    if (onSelectStream) {
      onSelectStream(streamId)
    } else if (onNavigateListing) {
      onNavigateListing({ stream: streamId })
    }
  }

  // Loading skeleton matching the horizontal card layout
  if (loading) {
    return (
      <section className="py-12 sm:py-16 bg-slate-50/60 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-4 w-32 bg-slate-200 rounded-full mx-auto mb-3 animate-pulse" />
          <div className="h-8 w-64 bg-slate-200 rounded-xl mx-auto mb-10 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-24 rounded-2xl bg-white border border-slate-100 shadow-2xs p-4 flex items-center gap-4 animate-pulse"
              >
                <div className="w-14 h-14 rounded-xl bg-slate-100 shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-28 bg-slate-200 rounded" />
                  <div className="h-3 w-20 bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (activeStreams.length === 0) {
    return null
  }

  return (
    <section className="py-12 sm:py-16 bg-slate-50/60 border-b border-slate-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={fadeInUp}
          className="text-center space-y-1.5 mb-8 sm:mb-11"
        >
          <span className="text-brand-primary text-xs font-bold tracking-wider uppercase inline-flex items-center gap-1">
            <span>&gt;&gt;</span>
            <span>Academic Disciplines</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            Explore by Field of Study
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Pick your stream to explore verified colleges, fees, cutoffs, and placements.
          </p>
        </motion.div>

        {/* Horizontal Stream Cards Grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          variants={staggerContainer}
          className={`grid gap-4 sm:gap-5 ${
            activeStreams.length === 1
              ? 'max-w-xs sm:max-w-sm mx-auto grid-cols-1'
              : activeStreams.length === 2
              ? 'max-w-2xl mx-auto grid-cols-1 sm:grid-cols-2'
              : activeStreams.length === 3
              ? 'max-w-5xl mx-auto grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {activeStreams.map((stream) => (
            <motion.button
              type="button"
              key={stream.id}
              variants={cardVariant}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.985 }}
              onClick={() => handleClick(stream.id)}
              className={`w-full text-left bg-white rounded-2xl border border-slate-200/75 px-5 py-4.5 flex items-center gap-4 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.09)] hover:shadow-[0_14px_30px_-10px_rgba(3,60,141,0.16)] transition-all duration-200 cursor-pointer group ${stream.borderHover}`}
            >
              {/* Left: Automatic Colorful Illustration */}
              <div
                className={`w-14 h-14 rounded-xl ${stream.iconBg} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}
              >
                <StreamIllustration streamId={stream.id} className="w-11 h-11" />
              </div>

              {/* Right: Stream Name + Live College Count */}
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] sm:text-base font-bold text-slate-900 group-hover:text-brand-primary transition-colors leading-snug">
                  {stream.title}
                </h3>
                <div className="mt-1 inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-slate-500 group-hover:text-brand-primary transition-colors">
                  <span>
                    {stream.count} {stream.count === 1 ? 'College' : 'Colleges'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

export default ExploreStreams
