import React, { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Menu,
  X,
  ArrowUpRight,
  MessageSquare,
  Heart,
  Search,
  MapPin,
  GraduationCap,
  FileText,
  BookOpen,
} from 'lucide-react'
import logoImg from '../assets/logo.png'
import { publicApi } from '../api/publicApi'
import { formatNirfBadge } from '../utils/collegeDisplay'

const QUICK_SEARCH_TAGS = ['Engineering', 'Medical', 'Management', 'Delhi', 'Punjab', 'Haryana']

const Navbar = ({
  onNavigate,
  currentPage = 'home',
  onOpenCounseling,
  shortlistedCount = 0,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isSavedBumping, setIsSavedBumping] = useState(false)

  // Slide-down Navbar Search Drawer state
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchLoaded, setSearchLoaded] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [allColleges, setAllColleges] = useState([])
  const [allExams, setAllExams] = useState([])
  const [allBlogs, setAllBlogs] = useState([])

  const searchInputRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  // Trigger landing bounce when heart arrives at navbar
  const prevCountRef = useRef(shortlistedCount)
  useEffect(() => {
    if (shortlistedCount > prevCountRef.current) {
      const timer = setTimeout(() => {
        setIsSavedBumping(true)
        setTimeout(() => setIsSavedBumping(false), 600)
      }, 700)
      return () => clearTimeout(timer)
    }
    prevCountRef.current = shortlistedCount
  }, [shortlistedCount])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close search drawer on route change
  useEffect(() => {
    setIsSearchOpen(false)
  }, [location.pathname])

  // Lazy-fetch live colleges, exams & blogs + lock body & Lenis scroll when search opens
  useEffect(() => {
    if (!isSearchOpen) return
    const timer = setTimeout(() => searchInputRef.current?.focus(), 80)

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (window.__lenis) {
      window.__lenis.stop()
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsSearchOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)

    if (!searchLoaded && !searchLoading) {
      setSearchLoading(true)
      Promise.allSettled([
        publicApi.getColleges(),
        publicApi.getExams(),
        publicApi.getBlogs(),
      ])
        .then(([colRes, examRes, blogRes]) => {
          if (colRes.status === 'fulfilled' && Array.isArray(colRes.value)) {
            setAllColleges(colRes.value)
          }
          if (examRes.status === 'fulfilled' && Array.isArray(examRes.value)) {
            setAllExams(examRes.value)
          }
          if (blogRes.status === 'fulfilled' && Array.isArray(blogRes.value)) {
            setAllBlogs(blogRes.value)
          }
          setSearchLoaded(true)
        })
        .finally(() => setSearchLoading(false))
    }

    return () => {
      clearTimeout(timer)
      document.body.style.overflow = prevOverflow
      if (window.__lenis) {
        window.__lenis.start()
      }
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isSearchOpen, searchLoaded, searchLoading])

  // Live filtered search results across colleges, exams & blogs
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []

    const results = []

    allColleges.forEach((c) => {
      const hay = `${c.name || ''} ${c.shortName || ''} ${c.location || ''} ${c.stream || ''} ${c.ownership || ''}`.toLowerCase()
      if (hay.includes(q)) {
        results.push({
          type: 'College',
          id: c.slug || c.id || c._id,
          title: c.name,
          subtitle: [c.location, c.stream ? c.stream.charAt(0).toUpperCase() + c.stream.slice(1) : '', formatNirfBadge(c.nirfRank)].filter(Boolean).join(' • '),
          image: c.logo || c.image || '',
          path: `/colleges/${c.slug || c.id || c._id}`,
        })
      }
    })

    allExams.forEach((ex) => {
      const hay = `${ex.name || ''} ${ex.shortName || ''} ${ex.category || ''} ${ex.conductingBody || ''}`.toLowerCase()
      if (hay.includes(q)) {
        const examSlug = ex.slug || ex.id || ex._id
        results.push({
          type: 'Exam',
          id: examSlug,
          title: ex.name,
          subtitle: [ex.shortName, ex.conductingBody, ex.level].filter(Boolean).join(' • '),
          image: '',
          path: `/exams?exam=${encodeURIComponent(examSlug)}`,
        })
      }
    })

    allBlogs.forEach((b) => {
      const hay = `${b.title || ''} ${b.category || ''} ${b.excerpt || ''}`.toLowerCase()
      if (hay.includes(q)) {
        results.push({
          type: 'Article',
          id: b.slug || b.id || b._id,
          title: b.title,
          subtitle: [b.category, b.readTime].filter(Boolean).join(' • '),
          image: b.coverImage || '',
          path: `/blogs/${b.slug || b.id || b._id}`,
        })
      }
    })

    return results.slice(0, 12)
  }, [searchQuery, allColleges, allExams, allBlogs])

  const navLinks = [
    { id: 'colleges-listing', path: '/colleges', label: 'Colleges' },
    { id: 'courses', path: '/courses', label: 'Courses' },
    { id: 'exams', path: '/exams', label: 'Exams' },
    { id: 'compare', path: '/compare', label: 'Compare' },
    { id: 'career-guide', path: '/career-guide', label: 'Career Guidance' },
    { id: 'blogs', path: '/blogs', label: 'Blogs' },
  ]

  const isLinkActive = (link) => {
    return location.pathname.startsWith(link.path)
  }

  const handleNavClick = (link) => {
    navigate(link.path)
    if (onNavigate) onNavigate(link.id)
    setIsMobileMenuOpen(false)
    setIsSearchOpen(false)
  }

  const handleOpenResult = (item) => {
    setIsSearchOpen(false)
    setSearchQuery('')
    navigate(item.path)
  }

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${
      isScrolled
        ? 'bg-white/95 backdrop-blur-lg border-b border-slate-200/90 shadow-sm'
        : 'bg-white/95 backdrop-blur-md border-b border-border-color'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex items-center justify-between transition-all duration-300 ${
          isScrolled ? 'h-16 sm:h-17' : 'h-18 sm:h-20'
        }`}>

          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                navigate('/')
                if (onNavigate) onNavigate('home')
                setIsSearchOpen(false)
              }}
              className="flex items-center gap-2 cursor-pointer focus:outline-none"
            >
              <img
                src={logoImg}
                alt="VidyaScope"
                className={`w-auto object-contain transition-all duration-300 ${
                  isScrolled ? 'h-10 sm:h-11' : 'h-11 sm:h-13'
                }`}
              />
            </button>
          </div>

          {/* Desktop Navigation Links + Search Trigger */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = isLinkActive(link)

              return (
                <motion.button
                  key={link.id}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleNavClick(link)}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-brand-accent text-brand-primary font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </motion.button>
              )
            })}

            {/* Search Icon Button */}
            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-label="Search colleges, exams, and articles"
              aria-expanded={isSearchOpen}
              className={`ml-1 p-2 rounded-xl transition-colors cursor-pointer flex items-center justify-center ${
                isSearchOpen
                  ? 'bg-[#033C8D] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#033C8D] hover:bg-blue-50/70'
              }`}
              title="Search VidyaScope"
            >
              {isSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-2.5">
            {/* Minimal Saved Colleges Heart Icon with Counter Badge */}
            <motion.div
              animate={isSavedBumping ? { scale: [1, 1.4, 0.9, 1.2, 1] } : { scale: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="relative flex items-center justify-center"
            >
              <button
                type="button"
                onClick={() => {
                  navigate('/shortlist')
                  if (onNavigate) onNavigate('shortlist')
                  setIsSearchOpen(false)
                }}
                className={`relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer flex items-center justify-center ${
                  location.pathname === '/shortlist' ? 'bg-rose-50 text-rose-600' : ''
                }`}
                title={shortlistedCount > 0 ? `${shortlistedCount} Saved Colleges` : 'Saved Colleges'}
              >
                <Heart
                  className={`h-5 w-5 transition-transform duration-200 ${
                    shortlistedCount > 0 ? 'fill-rose-500 text-rose-500' : 'text-slate-600 hover:text-slate-800'
                  }`}
                />
                {shortlistedCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold bg-rose-500 text-white flex items-center justify-center shadow-xs leading-none">
                    {shortlistedCount}
                  </span>
                )}
              </button>
            </motion.div>

            {/* For Institutions External Portal Link */}
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href={import.meta.env.VITE_COLLEGE_PORTAL_URL || "https://onair.vidyascope.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm text-xs font-semibold"
            >
              <span>For Institutions</span>
              <ArrowUpRight className="h-3 w-3 text-slate-400" />
            </motion.a>

            {/* Counseling CTA */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={onOpenCounseling}
              className="btn btn-primary btn-sm text-xs font-bold shadow-2xs"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Get Free Advice</span>
            </motion.button>
          </div>

          {/* Mobile Search, Saved & Menu Toggle */}
          <div className="flex md:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false)
                setIsSearchOpen((prev) => !prev)
              }}
              aria-label="Search"
              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                isSearchOpen ? 'bg-[#033C8D] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                navigate('/shortlist')
                if (onNavigate) onNavigate('shortlist')
                setIsSearchOpen(false)
              }}
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Saved Colleges"
            >
              <Heart className={`h-5 w-5 ${shortlistedCount > 0 ? 'fill-rose-500 text-rose-500' : 'text-slate-500'}`} />
              {shortlistedCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-rose-500 text-white shadow-xs">
                  {shortlistedCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setIsSearchOpen(false)
                setIsMobileMenuOpen(!isMobileMenuOpen)
              }}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5 text-slate-700" />}
            </button>
          </div>

        </div>
      </div>

      {/* VidyaScope Slide-Down Search Panel (flush under navbar, zero gap, body scroll locked) */}
      <AnimatePresence>
        {isSearchOpen && (
          <>
            {/* Dimmed Backdrop Flush Below Navbar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsSearchOpen(false)}
              className="absolute inset-x-0 top-full h-[100vh] bg-slate-950/45 backdrop-blur-[2px] z-30"
            />

            {/* Search Surface Flush Below Navbar */}
            <motion.div
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="absolute inset-x-0 top-full z-40 bg-white border-b border-slate-200/90 shadow-[0_24px_50px_-15px_rgba(15,23,42,0.22)]"
            >
              <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
                {/* Search Input */}
                <div className="relative flex items-center">
                  <Search className="h-4.5 w-4.5 text-[#033C8D] absolute left-4 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search colleges, cities, streams, exams, or articles..."
                    className="w-full pl-11 pr-10 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#033C8D] focus:ring-2 focus:ring-[#033C8D]/15 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Quick Filter Chips when input is empty */}
                {!searchQuery.trim() && (
                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-400">Popular:</span>
                    {QUICK_SEARCH_TAGS.map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => setSearchQuery(tag)}
                        className="px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#033C8D] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                )}

                {/* Live Results List */}
                {searchQuery.trim() && (
                  <div className="mt-3.5 rounded-xl border border-slate-200/90 bg-white overflow-hidden">
                    <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-600">
                        {searchLoading
                          ? 'Searching directory...'
                          : `${searchResults.length} ${searchResults.length === 1 ? 'result' : 'results'} for "${searchQuery.trim()}"`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSearchOpen(false)
                          navigate('/colleges')
                        }}
                        className="font-bold text-[#033C8D] hover:underline cursor-pointer"
                      >
                        Browse All Colleges →
                      </button>
                    </div>

                    {searchResults.length > 0 ? (
                      <div
                        data-lenis-prevent
                        data-lenis-prevent-wheel
                        data-lenis-prevent-touch
                        className="max-h-[55vh] overflow-y-auto overscroll-contain divide-y divide-slate-100"
                      >
                        {searchResults.map((item) => (
                          <button
                            type="button"
                            key={`${item.type}-${item.id}`}
                            onClick={() => handleOpenResult(item)}
                            className="w-full px-4 py-3 flex items-center gap-3.5 hover:bg-blue-50/50 transition-colors text-left cursor-pointer group"
                          >
                            {/* Thumbnail / Icon */}
                            <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200/70 overflow-hidden shrink-0 flex items-center justify-center">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : item.type === 'Exam' ? (
                                <FileText className="h-5 w-5 text-amber-600" />
                              ) : item.type === 'Article' ? (
                                <BookOpen className="h-5 w-5 text-emerald-600" />
                              ) : (
                                <GraduationCap className="h-5 w-5 text-[#033C8D]" />
                              )}
                            </div>

                            {/* Text */}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-slate-900 group-hover:text-[#033C8D] truncate">
                                  {item.title}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
                                    item.type === 'College'
                                      ? 'bg-blue-50 text-[#033C8D]'
                                      : item.type === 'Exam'
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-emerald-50 text-emerald-700'
                                  }`}
                                >
                                  {item.type}
                                </span>
                              </div>
                              {item.subtitle && (
                                <p className="text-xs text-slate-500 mt-0.5 truncate flex items-center gap-1">
                                  {item.type === 'College' && <MapPin className="h-3 w-3 text-slate-400 shrink-0" />}
                                  <span className="truncate">{item.subtitle}</span>
                                </p>
                              )}
                            </div>

                            <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#033C8D] shrink-0 transition-colors" />
                          </button>
                        ))}
                      </div>
                    ) : !searchLoading ? (
                      <div className="px-4 py-8 text-center text-xs text-slate-500">
                        No matches found for &ldquo;{searchQuery.trim()}&rdquo;. Try a college name, city, or stream.
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Dropdown with AnimatePresence */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden bg-white border-b border-border-color px-4 py-4 space-y-1.5 overflow-hidden"
          >
            {navLinks.map((link) => {
              const isActive = isLinkActive(link)

              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-brand-accent text-brand-primary'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </button>
              )
            })}

            <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2">
              <a
                href={import.meta.env.VITE_COLLEGE_PORTAL_URL || "https://onair.vidyascope.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-md w-full justify-center text-xs font-semibold"
              >
                <span>For Institutions</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false)
                  if (onOpenCounseling) onOpenCounseling()
                }}
                className="btn btn-primary btn-md w-full justify-center text-xs font-bold"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Get Free Advice</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
