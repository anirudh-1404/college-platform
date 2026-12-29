import React, { useState, useEffect, useMemo, useRef } from 'react'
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
  MapPin,
  ArrowRight,
  ArrowUpRight,
  Award,
  Sprout,
  Compass,
  Utensils,
  Tv,
  Music,
  Wrench,
  HeartPulse,
  Dumbbell,
  Leaf,
  Shirt,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { publicApi } from '../api/publicApi'
import { fadeInUp } from '../utils/animations'
import { hasRealCollegeImage } from '../utils/collegeDisplay'

// Automatic icon, color & label resolver for any stream from DB
const STREAM_LABELS = {
  engineering: 'Engineering',
  medical: 'Medical',
  management: 'Management',
  commerce: 'Commerce & Banking',
  arts: 'Arts & Humanities',
  science: 'Science',
  law: 'Law',
  education: 'Education',
  agriculture: 'Agriculture',
  pharmacy: 'Pharmacy',
  architecture: 'Architecture',
  design: 'Design',
  hospitality: 'Hotel & Hospitality',
  media: 'Media & Mass Comm.',
  computer: 'IT & Computer Applications',
  dental: 'Dental',
  nursing: 'Nursing',
  paramedical: 'Paramedical',
  vocational: 'Vocational',
}

const getStreamStyle = (streamId = '') => {
  const s = String(streamId).toLowerCase().trim()
  if (s.includes('med') || s.includes('mbbs') || s.includes('health')) return { icon: Stethoscope, color: 'text-sky-600' }
  if (s.includes('eng') || s.includes('btech') || s.includes('tech')) return { icon: Cog, color: 'text-blue-600' }
  if (s.includes('manag') || s.includes('mba') || s.includes('bba') || s.includes('busi')) return { icon: Building2, color: 'text-indigo-600' }
  if (s.includes('art') || s.includes('human')) return { icon: BookOpen, color: 'text-blue-700' }
  if (s.includes('sci') || s.includes('res') || s.includes('bio') || s.includes('phys')) return { icon: FlaskConical, color: 'text-cyan-600' }
  if (s.includes('law') || s.includes('legal') || s.includes('llb')) return { icon: Gavel, color: 'text-fuchsia-600' }
  if (s.includes('comm') || s.includes('bank') || s.includes('fin') || s.includes('acc')) return { icon: Landmark, color: 'text-amber-600' }
  if (s.includes('edu') || s.includes('bed')) return { icon: GraduationCap, color: 'text-purple-600' }
  if (s.includes('agri')) return { icon: Sprout, color: 'text-emerald-600' }
  if (s.includes('pharm')) return { icon: Pill, color: 'text-rose-600' }
  if (s.includes('arch')) return { icon: Compass, color: 'text-sky-700' }
  if (s.includes('des')) return { icon: Palette, color: 'text-amber-500' }
  if (s.includes('hotel') || s.includes('hosp')) return { icon: Utensils, color: 'text-orange-500' }
  if (s.includes('media') || s.includes('jour') || s.includes('mass')) return { icon: Tv, color: 'text-purple-500' }
  if (s.includes('perf') || s.includes('music')) return { icon: Music, color: 'text-pink-600' }
  if (s.includes('voc')) return { icon: Wrench, color: 'text-teal-600' }
  if (s.includes('comp') || s.includes('bca') || s.includes('mca') || s === 'it') return { icon: Monitor, color: 'text-blue-600' }
  if (s.includes('dent') || s.includes('nurs') || s.includes('para')) return { icon: HeartPulse, color: 'text-teal-600' }
  if (s.includes('phys') && s.includes('edu')) return { icon: Dumbbell, color: 'text-violet-600' }
  if (s.includes('ayur') || s.includes('unani')) return { icon: Leaf, color: 'text-green-600' }
  if (s.includes('fash')) return { icon: Shirt, color: 'text-amber-600' }
  return { icon: GraduationCap, color: 'text-[#033C8D]' }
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
const COLLEGES_PER_FILTER = 8

const ExploreStreams = ({ onSelectStream, onNavigateListing, onSelectCollege }) => {
  const [colleges, setColleges] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('all')
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const dropdownContainerRef = useRef(null)

  // Close More Categories popover on outside click or Escape
  useEffect(() => {
    if (!isMoreOpen) return
    const handleClickOutside = (e) => {
      if (dropdownContainerRef.current && !dropdownContainerRef.current.contains(e.target)) {
        setIsMoreOpen(false)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsMoreOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMoreOpen])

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
      .map(([streamId, count]) => {
        const style = getStreamStyle(streamId)
        return {
          id: streamId,
          title: formatStreamTitle(streamId),
          icon: style.icon,
          color: style.color,
          count,
        }
      })
      .sort((a, b) => b.count - a.count)
  }, [colleges])

  // Filtered colleges sorted alphabetically (A -> Z)
  const filteredColleges = useMemo(() => {
    const list =
      activeFilter === 'all'
        ? colleges
        : colleges.filter(
            (c) => (c.stream || 'engineering').toLowerCase().trim() === activeFilter
          )

    return [...list].sort((a, b) =>
      (a.name || '').localeCompare(b.name || '', 'en', { sensitivity: 'base' })
    )
  }, [colleges, activeFilter])

  const displayedColleges = useMemo(() => {
    const withRealPhotos = filteredColleges.filter(hasRealCollegeImage)
    const pool = withRealPhotos.length > 0 ? withRealPhotos : filteredColleges
    return pool.slice(0, COLLEGES_PER_FILTER)
  }, [filteredColleges])

  const navigateToListingWithFilter = (streamId) => {
    setIsMoreOpen(false)
    if (onSelectStream) {
      onSelectStream(streamId)
    } else if (onNavigateListing) {
      onNavigateListing(streamId === 'all' ? undefined : { stream: streamId })
    }
  }

  const handleCardClick = (college) => {
    const slugOrId = college.slug || college.id || college._id
    if (onSelectCollege && slugOrId) {
      onSelectCollege(slugOrId)
    }
  }

  // Loading skeleton
  if (loading) {
    return (
      <section className="py-10 sm:py-14 bg-[#F4F7FB] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-6 w-56 bg-slate-200 rounded-lg mx-auto mb-6 animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="h-[104px] rounded-xl bg-white border border-slate-200/80 animate-pulse"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl bg-white border border-slate-200/80 animate-pulse"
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

  const visibleStreams = activeStreams.slice(0, MAX_VISIBLE_STREAMS)
  const remainingStreams = activeStreams.slice(MAX_VISIBLE_STREAMS)
  const activeFilterLabel =
    activeFilter === 'all' ? 'All' : formatStreamTitle(activeFilter)

  return (
    <section className="py-10 sm:py-14 bg-[#F4F7FB] border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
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

        {/* Horizontal Category Tile Bar + More Categories Popover */}
        <div ref={dropdownContainerRef} className="relative">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
            variants={fadeInUp}
            className="flex flex-wrap justify-center gap-3"
          >
            {/* 1. All Colleges Tile */}
            <button
              type="button"
              onClick={() => {
                setActiveFilter('all')
                setIsMoreOpen(false)
              }}
              className={`relative overflow-hidden flex-1 min-w-[138px] max-w-[175px] h-[106px] px-3 py-3.5 rounded-xl transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer group ${
                activeFilter === 'all'
                  ? 'bg-[#033C8D] text-white shadow-md hover:bg-[#022F70]'
                  : 'bg-white border border-slate-200/85 hover:border-[#033C8D]/40 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] hover:shadow-[0_10px_24px_-8px_rgba(3,60,141,0.18)]'
              }`}
            >
              <GraduationCap
                className={`h-6 w-6 mb-1.5 transition-transform duration-200 group-hover:-translate-y-0.5 ${
                  activeFilter === 'all'
                    ? 'text-white'
                    : 'text-[#1E3A5F] group-hover:text-[#033C8D]'
                }`}
                strokeWidth={1.8}
              />
              <span
                className={`text-[13px] font-bold leading-tight ${
                  activeFilter === 'all'
                    ? 'text-white'
                    : 'text-[#1E293B] group-hover:text-[#033C8D]'
                }`}
              >
                All Colleges
              </span>
              <span
                className={`text-[15px] font-extrabold mt-0.5 tabular-nums ${
                  activeFilter === 'all' ? 'text-white/95' : 'text-[#0F172A]'
                }`}
              >
                {colleges.length.toLocaleString('en-IN')}
              </span>
              <span
                className={`absolute bottom-0 left-0 right-0 h-[3.5px] bg-[#F59E0B] transition-transform duration-200 origin-center ${
                  activeFilter === 'all' ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                }`}
              />
            </button>

            {/* 2. Dynamic Stream Tiles */}
            {visibleStreams.map((stream) => {
              const IconComponent = stream.icon
              const isActive = activeFilter === stream.id
              return (
                <button
                  type="button"
                  key={stream.id}
                  onClick={() => {
                    setActiveFilter(stream.id)
                    setIsMoreOpen(false)
                  }}
                  className={`relative overflow-hidden flex-1 min-w-[138px] max-w-[175px] h-[106px] px-3 py-3.5 rounded-xl transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer group ${
                    isActive
                      ? 'bg-[#033C8D] text-white shadow-md hover:bg-[#022F70]'
                      : 'bg-white border border-slate-200/85 hover:border-[#033C8D]/40 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] hover:shadow-[0_10px_24px_-8px_rgba(3,60,141,0.18)]'
                  }`}
                >
                  <IconComponent
                    className={`h-6 w-6 mb-1.5 transition-transform duration-200 group-hover:-translate-y-0.5 ${
                      isActive ? 'text-white' : stream.color
                    }`}
                    strokeWidth={1.9}
                  />
                  <span
                    className={`text-[12.5px] font-bold leading-tight line-clamp-1 w-full px-1 ${
                      isActive
                        ? 'text-white'
                        : 'text-[#1E293B] group-hover:text-[#033C8D]'
                    }`}
                  >
                    {stream.title}
                  </span>
                  <span
                    className={`text-[15px] font-extrabold mt-0.5 tabular-nums ${
                      isActive ? 'text-white/95' : 'text-[#0F172A]'
                    }`}
                  >
                    {stream.count.toLocaleString('en-IN')}
                  </span>
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[3.5px] bg-[#F59E0B] transition-transform duration-200 origin-center ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </button>
              )
            })}

            {/* 3. More Categories Dropdown Trigger Tile (only when extra categories exist) */}
            {remainingStreams.length > 0 && (
              <button
                type="button"
                onClick={() => setIsMoreOpen((prev) => !prev)}
                aria-expanded={isMoreOpen}
                className={`relative overflow-hidden flex-1 min-w-[138px] max-w-[175px] h-[106px] px-3 py-3.5 rounded-xl bg-white transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer group ${
                  isMoreOpen
                    ? 'border-2 border-[#033C8D] shadow-[0_12px_28px_-8px_rgba(3,60,141,0.22)]'
                    : 'border border-slate-200/85 hover:border-[#033C8D]/40 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] hover:shadow-[0_10px_24px_-8px_rgba(3,60,141,0.18)]'
                }`}
              >
                <LayoutGrid
                  className="h-6 w-6 mb-1.5 text-[#033C8D] transition-transform duration-200 group-hover:-translate-y-0.5"
                  strokeWidth={1.9}
                />
                <span
                  className={`text-[12.5px] font-bold leading-tight ${
                    isMoreOpen ? 'text-[#033C8D]' : 'text-[#1E293B] group-hover:text-[#033C8D]'
                  }`}
                >
                  More Categories
                </span>
                {isMoreOpen ? (
                  <ChevronUp className="h-4 w-4 text-[#033C8D] mt-1" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-500 group-hover:text-[#033C8D] mt-1" />
                )}
                <span
                  className={`absolute bottom-0 left-0 right-0 h-[3px] bg-[#F59E0B] transition-transform duration-200 origin-center ${
                    isMoreOpen ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </button>
            )}
          </motion.div>

          {/* Floating Popover Dropdown: Only Remaining (Non-Repeated) Categories */}
          <AnimatePresence>
            {isMoreOpen && remainingStreams.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="relative sm:absolute sm:right-0 sm:top-full mt-3 w-full sm:w-[560px] lg:w-[680px] max-w-full bg-white rounded-2xl border border-slate-200/90 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] p-5 z-40"
              >
                {/* Popover Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                      More
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-xs font-extrabold tabular-nums">
                      {remainingStreams.length}
                    </span>
                    <span className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                      Categories
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateToListingWithFilter('all')}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#033C8D] hover:underline cursor-pointer"
                  >
                    <span>View All Categories</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Remaining Categories Grid -> Click jumps to College Listing Page with filter */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {remainingStreams.map((stream) => {
                    const IconComponent = stream.icon
                    return (
                      <button
                        type="button"
                        key={stream.id}
                        onClick={() => navigateToListingWithFilter(stream.id)}
                        className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-blue-50/70 hover:border-[#033C8D]/30 transition-all text-left cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <IconComponent
                            className={`h-4 w-4 shrink-0 ${stream.color}`}
                            strokeWidth={1.9}
                          />
                          <span className="text-xs sm:text-[13px] font-semibold text-slate-800 group-hover:text-[#033C8D] truncate">
                            {stream.title}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-slate-500 group-hover:text-[#033C8D] tabular-nums shrink-0">
                          {stream.count.toLocaleString('en-IN')}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Filtered Alphabetical Colleges Grid (Up to 8 Colleges A -> Z) */}
        <div className="mt-8 sm:mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                {activeFilter === 'all'
                  ? 'All Colleges (A–Z)'
                  : `${activeFilterLabel} Colleges (A–Z)`}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600 tabular-nums">
                Showing {displayedColleges.length} of {filteredColleges.length}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayedColleges.map((college) => (
              <button
                type="button"
                key={college.slug || college.id || college._id}
                onClick={() => handleCardClick(college)}
                className="text-left bg-white rounded-2xl border border-slate-200/85 hover:border-[#033C8D]/40 overflow-hidden shadow-[0_2px_12px_-4px_rgba(15,23,42,0.07)] hover:shadow-[0_14px_28px_-10px_rgba(3,60,141,0.18)] transition-all duration-200 flex flex-col justify-between cursor-pointer group"
              >
                {/* Compact Header Banner + Logo */}
                <div className="relative h-28 w-full bg-gradient-to-br from-[#033C8D]/10 via-slate-100 to-amber-50 overflow-hidden">
                  {college.image ? (
                    <img
                      src={college.image}
                      alt={college.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/15 to-transparent" />

                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-xs text-[10px] font-bold uppercase tracking-wide text-[#033C8D]">
                    {formatStreamTitle(college.stream || 'engineering')}
                  </span>

                  <div className="absolute bottom-2.5 left-3 w-10 h-10 rounded-xl bg-white p-1 shadow-sm border border-slate-100 flex items-center justify-center overflow-hidden">
                    {college.logo ? (
                      <img
                        src={college.logo}
                        alt={`${college.shortName || college.name} logo`}
                        loading="lazy"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <GraduationCap className="h-5 w-5 text-[#033C8D]" />
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#033C8D] transition-colors line-clamp-2 leading-snug">
                      {college.name}
                    </h4>
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500 truncate">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{college.location || 'India'}</span>
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700 truncate">
                      <Award className="h-3.5 w-3.5 text-[#F59E0B] shrink-0" />
                      <span className="truncate">
                        {college.naacGrade && !/not\s*confirmed|n\/?a|none/i.test(college.naacGrade)
                          ? `NAAC ${college.naacGrade}`
                          : college.ownership || 'Verified'}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-bold text-[#033C8D] shrink-0">
                      Details
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* View More Button -> College Listing Page with active filter */}
          <div className="mt-7 text-center">
            <button
              type="button"
              onClick={() => navigateToListingWithFilter(activeFilter)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#033C8D] hover:bg-[#022F70] text-white text-sm font-bold shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
            >
              <span>
                {activeFilter === 'all'
                  ? 'View More Colleges'
                  : `View More ${activeFilterLabel} Colleges`}
              </span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ExploreStreams
