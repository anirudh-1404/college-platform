import React, { useState, useEffect, useMemo } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { publicApi } from '../api/publicApi'
import { fadeInUp, staggerContainer, cardVariant } from '../utils/animations'
import StreamIllustration from './StreamIllustration'

// Master metadata catalogue with VidyaScope brand accents & concise degree tags
const STREAM_METADATA = {
  engineering: {
    id: 'engineering',
    title: 'Engineering',
    tags: 'B.Tech • M.Tech • BE',
    podBg: 'from-blue-50 to-sky-100/80 ring-blue-200/70',
    pillBg: 'bg-blue-50 text-[#033C8D]',
    accentBar: 'bg-[#033C8D]',
    borderHover: 'hover:border-[#033C8D]/40',
  },
  management: {
    id: 'management',
    title: 'Management',
    tags: 'MBA • PGDM • BBA',
    podBg: 'from-indigo-50 to-violet-100/80 ring-indigo-200/70',
    pillBg: 'bg-indigo-50 text-indigo-700',
    accentBar: 'bg-indigo-600',
    borderHover: 'hover:border-indigo-400/50',
  },
  commerce: {
    id: 'commerce',
    title: 'Commerce & Banking',
    tags: 'B.Com • Finance • CA',
    podBg: 'from-emerald-50 to-teal-100/80 ring-emerald-200/70',
    pillBg: 'bg-emerald-50 text-emerald-700',
    accentBar: 'bg-emerald-600',
    borderHover: 'hover:border-emerald-400/50',
  },
  medical: {
    id: 'medical',
    title: 'Medical',
    tags: 'MBBS • BDS • Allied',
    podBg: 'from-teal-50 to-rose-50 ring-teal-200/70',
    pillBg: 'bg-teal-50 text-teal-700',
    accentBar: 'bg-teal-600',
    borderHover: 'hover:border-teal-400/50',
  },
  law: {
    id: 'law',
    title: 'Law & Legal',
    tags: 'BA LLB • LLM • CLAT',
    podBg: 'from-purple-50 to-fuchsia-100/70 ring-purple-200/70',
    pillBg: 'bg-purple-50 text-purple-700',
    accentBar: 'bg-purple-600',
    borderHover: 'hover:border-purple-400/50',
  },
  science: {
    id: 'science',
    title: 'Science & Research',
    tags: 'B.Sc • M.Sc • PhD',
    podBg: 'from-cyan-50 to-sky-100/80 ring-cyan-200/70',
    pillBg: 'bg-cyan-50 text-cyan-700',
    accentBar: 'bg-cyan-600',
    borderHover: 'hover:border-cyan-400/50',
  },
  arts: {
    id: 'arts',
    title: 'Arts & Humanities',
    tags: 'BA • Media • Design',
    podBg: 'from-rose-50 to-amber-100/70 ring-rose-200/70',
    pillBg: 'bg-rose-50 text-rose-700',
    accentBar: 'bg-rose-500',
    borderHover: 'hover:border-rose-400/50',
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

  // 100% Dynamic detection: Only keep streams with >= 1 published college, sorted by live count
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
          tags: 'Verified Programs',
          podBg: 'from-slate-50 to-blue-100/70 ring-slate-200/80',
          pillBg: 'bg-slate-100 text-slate-700',
          accentBar: 'bg-[#033C8D]',
          borderHover: 'hover:border-[#033C8D]/40',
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
      <section className="py-12 sm:py-16 bg-gradient-to-b from-slate-50/80 to-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-4 w-32 bg-slate-200 rounded-full mx-auto mb-3 animate-pulse" />
          <div className="h-8 w-64 bg-slate-200 rounded-xl mx-auto mb-10 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-[92px] rounded-2xl bg-white border border-slate-100 shadow-2xs p-4 flex items-center gap-3.5 animate-pulse"
              >
                <div className="w-13 h-13 rounded-2xl bg-slate-100 shrink-0" />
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
    <section className="py-12 sm:py-16 bg-gradient-to-b from-slate-50/80 to-white border-b border-slate-100 overflow-hidden">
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
            Choose your discipline to compare verified colleges, cutoffs, fees, and placement data.
          </p>
        </motion.div>

        {/* VidyaScope Horizontal Stream Cards */}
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
              className={`relative overflow-hidden w-full text-left bg-white rounded-2xl border border-slate-200/80 pl-4 pr-3.5 py-4 flex items-center gap-3.5 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.08)] hover:shadow-[0_14px_30px_-10px_rgba(3,60,141,0.16)] transition-all duration-200 cursor-pointer group ${stream.borderHover}`}
            >
              {/* Subtle left accent bar on hover */}
              <span
                className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${stream.accentBar} opacity-0 group-hover:opacity-100 transition-opacity duration-200`}
              />

              {/* Left: Gradient-tinted Illustration Pod */}
              <div
                className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${stream.podBg} ring-1 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}
              >
                <StreamIllustration streamId={stream.id} className="w-9 h-9" />
              </div>

              {/* Center: Title, Degree Micro-Tags & Live Count Pill */}
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-bold text-slate-900 group-hover:text-brand-primary transition-colors leading-tight truncate">
                  {stream.title}
                </h3>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">
                  {stream.tags}
                </p>
                <span
                  className={`inline-flex items-center mt-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${stream.pillBg}`}
                >
                  {stream.count} {stream.count === 1 ? 'College' : 'Colleges'}
                </span>
              </div>

              {/* Far Right: Circular Action Arrow */}
              <div className="w-8 h-8 rounded-full bg-slate-100/90 text-slate-500 group-hover:bg-[#033C8D] group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-200">
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

export default ExploreStreams
