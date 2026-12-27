import React, { useState, useEffect, useRef } from 'react'
import {
  Search,
  ChevronRight,
  MapPin,
  Building,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { publicApi } from '../api/publicApi'
import { formatNirfBadge, getCleanMetric, formatNaacBadge } from '../utils/collegeDisplay'
import { fadeInUp, staggerContainer } from '../utils/animations'



const Hero = ({
  onNavigateListing,
  onNavigateCompare,
  onSelectCollege,
  onHeroSearch,
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [colleges, setColleges] = useState([])
  const [loading, setLoading] = useState(true)
  const dropdownRef = useRef(null)

  // Fetch strictly REAL published colleges from Database via Backend API
  useEffect(() => {
    let isMounted = true
    const fetchRealColleges = async () => {
      setLoading(true)
      try {
        const data = await publicApi.getColleges({ sort: 'nirf' })
        if (isMounted) {
          setColleges(Array.isArray(data) ? data : [])
        }
      } catch (err) {
        console.error('Error fetching real colleges from backend:', err)
        if (isMounted) setColleges([])
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    fetchRealColleges()
    return () => {
      isMounted = false
    }
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Dynamic Auto-suggestions based solely on real database colleges (Colleges only)
  const filteredSuggestions = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []

    return colleges
      .filter((college) => {
        const nameMatch = college.name && college.name.toLowerCase().includes(q)
        const shortNameMatch = college.shortName && college.shortName.toLowerCase().includes(q)
        return Boolean(nameMatch || shortNameMatch)
      })
      .slice(0, 6)
  }, [searchQuery, colleges])

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault()
    setIsDropdownOpen(false)
    if (onHeroSearch) {
      onHeroSearch({ query: searchQuery.trim(), stream: '' })
    } else if (onNavigateListing) {
      onNavigateListing()
    }
  }



  const handleSelectSuggestion = (collegeId) => {
    setIsDropdownOpen(false)
    if (onSelectCollege) {
      onSelectCollege(collegeId)
    }
  }

  return (
    <section className="relative bg-white border-b border-slate-200/80">
      {/* ================= BOLD NAVY FLAGSHIP HERO BAND ================= */}
      <div
        className="relative overflow-visible pt-12 pb-16 sm:pt-16 sm:pb-20"
        style={{
          background: 'linear-gradient(135deg, #061A3A 0%, #033C8D 65%, #0747A6 100%)',
        }}
      >
        {/* Subtle architectural dot pattern */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Subtle Floating Hero Accent Pills (Desktop Only) */}
          <div className="hidden xl:flex vs-float-slow absolute top-0 left-8 px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-semibold items-center gap-2 pointer-events-none select-none">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{colleges.length > 0 ? `${colleges.length}+ Verified Colleges` : 'Verified Colleges'}</span>
          </div>
          <div className="hidden xl:flex vs-float-slow-alt absolute top-1 right-8 px-3.5 py-2 rounded-xl bg-amber-400/20 backdrop-blur-md border border-amber-300/35 text-amber-200 text-xs font-bold items-center gap-1.5 pointer-events-none select-none">
            <span>★</span>
            <span>2026 Admissions Open</span>
          </div>
          <div className="hidden xl:flex vs-float-slow-alt absolute bottom-0 left-14 px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-blue-100 text-[11px] font-medium pointer-events-none select-none">
            NIRF &amp; NAAC Verified
          </div>
          <div className="hidden xl:flex vs-float-slow absolute bottom-0 right-14 px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-blue-100 text-[11px] font-medium pointer-events-none select-none">
            Free 1-on-1 Counseling
          </div>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="text-center max-w-4xl mx-auto"
          >
            {/* Main Hero Titles */}
            <motion.div variants={fadeInUp} className="space-y-3 mb-8 sm:mb-9">
              <h1 className="text-2xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-white tracking-tight leading-[1.15]">
                Find Your Right College Across India.
              </h1>
              <p className="text-sm sm:text-base text-blue-100/90 max-w-2xl mx-auto font-normal">
                Compare real course fees, official NIRF ranks, entrance cutoffs, and placement records in one place.
              </p>
            </motion.div>

            {/* Crisp High-Contrast Search Bar */}
            <div className="relative z-30 max-w-2xl mx-auto">
              <motion.div
                variants={fadeInUp}
                ref={dropdownRef}
                className="relative z-30 bg-white rounded-2xl p-1.5 sm:p-2 shadow-[0_20px_50px_-12px_rgba(3,15,38,0.45)] border border-white/20"
              >
                {/* Search Form Bar */}
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 stroke-[2.2] pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value)
                      setIsDropdownOpen(true)
                    }}
                    onFocus={() => {
                      if (searchQuery.trim().length > 0) setIsDropdownOpen(true)
                    }}
                    placeholder="Search colleges (e.g. IIT Delhi, Hindu College, AIIMS, MDI)..."
                    className="w-full pl-12 pr-28 sm:pr-32 py-3 sm:py-3.5 rounded-xl bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 font-medium outline-none"
                  />

                  {/* Crisp Navy Search CTA */}
                  <button
                    type="submit"
                    aria-label="Search"
                    className="absolute right-1 top-1/2 -translate-y-1/2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-[#033C8D] hover:bg-[#022B66] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Search className="h-4 w-4 stroke-[2.4]" />
                    <span className="hidden sm:inline">Search</span>
                  </button>
                </form>

                {/* Instant Auto-suggestions Dropdown */}
                <AnimatePresence>
                  {isDropdownOpen && searchQuery.trim().length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 right-0 mt-2.5 bg-white rounded-2xl shadow-[0_24px_60px_-15px_rgba(15,23,42,0.3)] border border-slate-200 overflow-hidden z-50 divide-y divide-slate-100 text-left"
                    >
                      {filteredSuggestions.length > 0 ? (
                        <>
                          <div className="px-4 py-2.5 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                            <span>Matching Colleges</span>
                            <span>{filteredSuggestions.length} Results</span>
                          </div>

                        <div className="max-h-64 overflow-y-auto">
                          {filteredSuggestions.map((item) => (
                            <div
                              key={item.id || item.slug}
                              onClick={() => handleSelectSuggestion(item.id || item.slug)}
                              className="px-5 py-3 hover:bg-blue-50/70 cursor-pointer transition-colors flex items-center justify-between gap-3 group"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0 flex items-center justify-center font-bold text-xs text-[#033C8D]">
                                  {item.image || item.logo ? (
                                    <img
                                      src={item.image || item.logo}
                                      alt={item.name}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    item.name.charAt(0)
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#033C8D] truncate">
                                    {item.name}
                                  </p>
                                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                                    <span className="flex items-center gap-0.5">
                                      <MapPin className="h-3 w-3 text-slate-400" />
                                      {item.location || item.locationContact?.city || 'India'}
                                    </span>
                                    {item.avgPackage && (
                                      <>
                                        <span>•</span>
                                        <span className="font-semibold text-emerald-600">
                                          Avg {item.avgPackage}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 flex-shrink-0">
                                {formatNirfBadge(item.nirfRank) ? (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200/60">
                                    {formatNirfBadge(item.nirfRank)}
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-semibold border border-slate-200/70">
                                    No Rank
                                  </span>
                                )}
                                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-[#033C8D] group-hover:translate-x-0.5 transition-transform" />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="p-3 bg-slate-50 text-center">
                          <button
                            type="button"
                            onClick={handleSearchSubmit}
                            className="text-xs font-bold text-[#033C8D] hover:underline cursor-pointer"
                          >
                            View all results for &quot;{searchQuery}&quot; →
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="p-6 text-center text-xs text-slate-500 space-y-1">
                        <Building className="w-5 h-5 mx-auto text-slate-400 mb-1" />
                        <p className="font-semibold text-slate-700">No colleges found matching &quot;{searchQuery}&quot;</p>
                        <p className="text-[11px] text-slate-400">Search is limited strictly to college names &amp; abbreviations.</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              </motion.div>
            </div>

            {/* Clean Trust Strip */}
            <motion.div
              variants={fadeInUp}
              className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-blue-100/85 font-medium"
            >
              <span>{colleges.length > 0 ? `${colleges.length}+ Colleges` : 'Verified Colleges'}</span>
              <span className="hidden sm:inline text-white/30">•</span>
              <span>Official NIRF &amp; NAAC Data</span>
              <span className="hidden sm:inline text-white/30">•</span>
              <span>Free Admission Counseling</span>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* ================= SMOOTH INFINITE CAMPUS MARQUEE STRIP ================= */}
      {colleges.length > 0 && (
        <div className="bg-slate-50/90 border-b border-slate-200/80 py-3.5 overflow-hidden">
          <div
            className="vs-marquee-wrap relative overflow-hidden"
            style={{
              maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
            }}
          >
            <div className="vs-marquee-track gap-3 px-3">
              {[...colleges.slice(0, 14), ...colleges.slice(0, 14)].map((c, idx) => {
                const cid = c.id || c.slug || c._id
                const nirf = formatNirfBadge(c.nirfRank)
                const naac = formatNaacBadge(c.naacGrade)
                const chipTag = nirf || naac || (c.location ? c.location.split(',')[0] : '')
                return (
                  <button
                    type="button"
                    key={`${cid}-${idx}`}
                    onClick={() => onSelectCollege && onSelectCollege(cid)}
                    className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white border border-slate-200/90 hover:border-[#033C8D]/45 shadow-2xs hover:shadow-sm transition-all text-xs font-bold text-slate-800 hover:text-[#033C8D] shrink-0 cursor-pointer"
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        idx % 3 === 0
                          ? 'bg-[#033C8D]'
                          : idx % 3 === 1
                          ? 'bg-[#F59E0B]'
                          : 'bg-emerald-500'
                      }`}
                    />
                    <span className="max-w-[200px] truncate">{c.shortName || c.name}</span>
                    {chipTag && (
                      <span className="text-[11px] font-semibold text-slate-500 border-l border-slate-200 pl-2">
                        {chipTag}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= POPULAR COLLEGES & UNIVERSITIES (CRISP WHITE DIRECTORY) ================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          variants={fadeInUp}
          className="relative z-10"
        >
          {/* Section Heading */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2 text-left">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Popular Colleges &amp; Universities
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Compare top colleges across India by fees, placements, and campus facilities.
              </p>
            </div>
            {colleges.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigateListing && onNavigateListing()}
                className="text-xs sm:text-sm font-bold text-[#033C8D] hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
              >
                <span>View All Colleges ({colleges.length})</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Dynamic Content Loading & Rendering */}
          {loading ? (
            <div className="p-12 text-center bg-white border border-slate-200/80 rounded-2xl space-y-3">
              <div className="w-8 h-8 border-3 border-[#033C8D] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-semibold text-slate-500">
                Fetching approved institutions from database...
              </p>
            </div>
          ) : colleges.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(() => {
                const pinned = colleges.filter((c) => c.showOnHome)
                const rest = colleges.filter((c) => !c.showOnHome)
                return (pinned.length >= 4 ? pinned : [...pinned, ...rest]).slice(0, 4)
              })().map((college) => {
                const collegeId = college.id || college.slug || college._id
                const highestSalary =
                  getCleanMetric(college.highestPackage) || getCleanMetric(college.placements?.highestDomestic)
                const avgSalary =
                  getCleanMetric(college.avgPackage) || getCleanMetric(college.placements?.avgPackage)
                const locationText =
                  college.location ||
                  (college.locationContact
                    ? `${college.locationContact.city || ''}${college.locationContact.city && college.locationContact.state ? ', ' : ''}${college.locationContact.state || 'India'}`
                    : 'India')
                const nirfLabel = formatNirfBadge(college.nirfRank)
                const naacLabel = formatNaacBadge(college.naacGrade)
                const topBadge = naacLabel || nirfLabel || college.ownership || 'Verified'
                const streamLabel = college.stream
                  ? college.stream.charAt(0).toUpperCase() + college.stream.slice(1)
                  : ''

                return (
                  <motion.div
                    key={collegeId}
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => onSelectCollege && onSelectCollege(collegeId)}
                    className="group bg-white rounded-2xl border border-slate-200/95 hover:border-[#033C8D]/45 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.07)] hover:shadow-[0_16px_34px_-12px_rgba(3,60,141,0.18)] transition-all duration-200 flex flex-col justify-between cursor-pointer p-3.5"
                  >
                    <div>
                      {/* Framed Campus Photo */}
                      <div className="relative h-44 sm:h-48 rounded-xl overflow-hidden bg-slate-100 mb-3.5">
                        <img
                          src={
                            college.image ||
                            college.logo ||
                            'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80'
                          }
                          alt={college.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-black/10 pointer-events-none" />

                        {/* Top-Left Crisp Highlight Badge */}
                        <div className="absolute top-2.5 left-2.5 z-10">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#F59E0B] text-slate-950 text-[11px] font-extrabold tracking-tight shadow-sm">
                            {topBadge}
                          </span>
                        </div>

                        {/* Bottom-Left Compact White Pills */}
                        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex flex-wrap items-center gap-1.5 z-10">
                          {college.ownership && (
                            <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-slate-900 text-[11px] font-semibold shadow-xs">
                              {college.ownership}
                            </span>
                          )}
                          {streamLabel && (
                            <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-slate-900 text-[11px] font-semibold shadow-xs">
                              {streamLabel}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Clean Editorial Typography */}
                      <div className="px-1 space-y-2">
                        <h3
                          className="font-bold text-[15px] sm:text-base text-slate-950 group-hover:text-[#033C8D] transition-colors line-clamp-2 leading-snug"
                          title={college.name}
                        >
                          {college.name}
                        </h3>

                        <div className="space-y-1.5 pt-0.5 text-xs text-slate-600">
                          <p className="flex items-center gap-2 truncate">
                            <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                            <span className="truncate">
                              {locationText}
                              {college.establishmentYear ? ` • Est. ${college.establishmentYear}` : ''}
                            </span>
                          </p>

                          {(avgSalary || highestSalary) && (
                            <p className="flex items-center gap-2 truncate">
                              <TrendingUp className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                              <span className="truncate font-medium text-slate-700">
                                {avgSalary ? `Avg ${avgSalary}` : ''}
                                {avgSalary && highestSalary ? ' • ' : ''}
                                {highestSalary ? `High ${highestSalary}` : ''}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Clean Editorial Bottom Action Row */}
                    <div className="mt-4 pt-3 px-1 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900 group-hover:text-[#033C8D] transition-colors">
                        Know More
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#F59E0B]/20 group-hover:bg-[#033C8D] text-[#033C8D] group-hover:text-white flex items-center justify-center transition-colors">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          ) : (
            <div className="p-14 text-center bg-white border border-slate-200/80 rounded-2xl space-y-2.5">
              <Building className="h-10 w-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">
                No Colleges Available Yet
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Featured colleges will appear here as soon as they are published.
              </p>
            </div>
          )}
        </motion.div>

      </div>
    </section>
  )
}

export default Hero
