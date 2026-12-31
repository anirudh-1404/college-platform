import React, { useState, useEffect, useMemo, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ChevronRight, ChevronLeft, X, Maximize2, Home, MapPin, Star, Heart,
  Calculator, ShieldCheck, Building2, Users,
  Check, AlertCircle, Scale, Layers, GraduationCap, Building,
  Compass, Calendar, ExternalLink, FileText, CheckCircle2, ArrowRight, Clock, Sparkles, Utensils, Download, Eye
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { publicApi } from '../api/publicApi'
import {
  formatNirfBadge,
  formatNaacBadge,
  hasValidRating,
  getPlacementPercent,
  getCleanMetric,
  formatFeesLabel,
} from '../utils/collegeDisplay'
import { usePageSEO, SITE_BASE_URL } from '../utils/seo'
import ShareBar from '../components/common/ShareBar'

const CollegeDetailPage = ({
  collegeId = 'iit-bombay',
  onNavigateHome,
  onNavigateListing,
  onOpenCounseling,
  onSelectCollege,
  isShortlisted = false,
  shortlistedIds = [],
  onToggleShortlist,
  onToggleCompare,
  isCompared = false,
  compareList = [],
}) => {
  const { id } = useParams()
  const effectiveCollegeId = id || collegeId || 'iit-bombay'
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('overview')
  const [calculatorTenure, setCalculatorTenure] = useState(4)
  const [college, setCollege] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [heroSlideIndex, setHeroSlideIndex] = useState(0)
  const [similarColleges, setSimilarColleges] = useState([])
  const similarCarouselRef = useRef(null)
  const isSimilarPausedRef = useRef(false)

  // Reset hero slider when navigating to a different college
  useEffect(() => {
    setHeroSlideIndex(0)
  }, [effectiveCollegeId])

  // Memoized, canonically deduplicated gallery items array (main image first, then gallery)
  const galleryList = useMemo(() => {
    if (!college) return []
    const items = []
    const seenKeys = new Set()

    const getCanonicalImageKey = (rawUrl) => {
      const clean = String(rawUrl || '').trim().split(/[?#]/)[0]
      if (!clean) return ''
      // Cloudinary URLs: strip transformations and version segments so same public_id deduplicates
      const cloudMatch = clean.match(/\/image\/upload\/(?:[^/]+\/)*?(?:v\d+\/)?(.+)$/i)
      if (cloudMatch && cloudMatch[1]) {
        return `cloudinary:${cloudMatch[1].toLowerCase()}`
      }
      return clean.toLowerCase()
    }

    const pushUnique = (url, caption, category = 'Campus') => {
      const cleanUrl = typeof url === 'string' ? url.trim() : ''
      if (!cleanUrl) return
      const key = getCanonicalImageKey(cleanUrl)
      if (!key || seenKeys.has(key)) return
      seenKeys.add(key)
      items.push({ url: cleanUrl, caption, category })
    }

    if (college.image) {
      pushUnique(college.image, `${college.name || 'Campus'} - Main Campus`, 'Main Campus')
    }

    if (Array.isArray(college.gallery) && college.gallery.length > 0) {
      college.gallery.forEach((item, idx) => {
        if (typeof item === 'string' && item.trim()) {
          pushUnique(item, `${college.name || 'Campus'} - Photo ${idx + 1}`, 'Campus')
        } else if (item && typeof item === 'object' && (item.url || item.src)) {
          pushUnique(
            item.url || item.src,
            item.caption || item.title || `${college.name || 'Campus'} - Photo ${idx + 1}`,
            item.category || 'Campus'
          )
        }
      })
    }

    return items
  }, [college])

  // Max 3 images in the top Hero Carousel; remaining images go into Campus Gallery tab
  const heroImages = useMemo(() => galleryList.slice(0, 3), [galleryList])
  const campusGalleryImages = useMemo(() => galleryList.slice(3), [galleryList])

  const handleHeroPrev = (e) => {
    if (e) e.stopPropagation()
    if (heroImages.length <= 1) return
    setHeroSlideIndex((prev) => (prev === 0 ? heroImages.length - 1 : prev - 1))
  }

  const handleHeroNext = (e) => {
    if (e) e.stopPropagation()
    if (heroImages.length <= 1) return
    setHeroSlideIndex((prev) => (prev === heroImages.length - 1 ? 0 : prev + 1))
  }

  const handlePrevImage = (e) => {
    if (e) e.stopPropagation()
    if (galleryList.length === 0) return
    setLightboxIndex((prev) => (prev === null || prev === 0 ? galleryList.length - 1 : prev - 1))
  }

  const handleNextImage = (e) => {
    if (e) e.stopPropagation()
    if (galleryList.length === 0) return
    setLightboxIndex((prev) => (prev === null || prev === galleryList.length - 1 ? 0 : prev + 1))
  }

  const handleCloseLightbox = () => {
    setLightboxIndex(null)
  }

  // Keyboard navigation & lock body scroll when Lightbox is active
  useEffect(() => {
    if (lightboxIndex === null) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCloseLightbox()
      } else if (e.key === 'ArrowLeft') {
        handlePrevImage()
      } else if (e.key === 'ArrowRight') {
        handleNextImage()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [lightboxIndex, galleryList.length])

  const effectiveIsShortlisted =
    isShortlisted ||
    shortlistedIds.includes(effectiveCollegeId) ||
    Boolean(college && (shortlistedIds.includes(college.id) || shortlistedIds.includes(college._id) || shortlistedIds.includes(college.slug)))

  const effectiveIsCompared =
    isCompared ||
    compareList.some(
      (c) =>
        c.id === effectiveCollegeId ||
        c.slug === effectiveCollegeId ||
        Boolean(college && (c.id === college.id || c.id === college._id || c.id === college.slug))
    )

  // Fetch Live College Details from Backend
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const data = await publicApi.getCollegeDetail(effectiveCollegeId)
        if (data) {
          setCollege(data)
          publicApi.trackView({
            path: window.location.pathname,
            pageTitle: `${data.name} - VidyaScope`,
            pageType: 'college_detail',
            collegeId: data.slug || data.id,
            collegeName: data.name,
          })
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }

    setLoading(true)
    fetchDetail()

    const handleDataChange = () => fetchDetail()
    window.addEventListener('vidyascope_college_data_change', handleDataChange)
    window.addEventListener('vidyascope_admin_data_change', handleDataChange)
    window.addEventListener('storage', handleDataChange)

    return () => {
      window.removeEventListener('vidyascope_college_data_change', handleDataChange)
      window.removeEventListener('vidyascope_admin_data_change', handleDataChange)
      window.removeEventListener('storage', handleDataChange)
    }
  }, [effectiveCollegeId])

  // Fetch up to 4 similar colleges in the same stream for internal linking & discovery
  useEffect(() => {
    if (!college?.stream) {
      setSimilarColleges([])
      return
    }
    let cancelled = false
    const currentKeys = new Set(
      [college.slug, college.id, college._id, effectiveCollegeId]
        .filter(Boolean)
        .map((v) => String(v).toLowerCase())
    )

    publicApi
      .getColleges({ stream: college.stream })
      .then((list) => {
        if (cancelled || !Array.isArray(list)) return
        const filtered = list
          .filter((item) => {
            const keys = [item.slug, item.id, item._id].filter(Boolean).map((v) => String(v).toLowerCase())
            return !keys.some((k) => currentKeys.has(k))
          })
          .slice(0, 10)
        setSimilarColleges(filtered)
      })
      .catch(() => {
        if (!cancelled) setSimilarColleges([])
      })

    return () => {
      cancelled = true
    }
  }, [college?.slug, college?.id, college?._id, college?.stream, effectiveCollegeId])

  // Smooth continuous right-to-left auto-scroll for Similar Colleges carousel (pauses on hover/touch)
  useEffect(() => {
    const el = similarCarouselRef.current
    if (!el || similarColleges.length < 4) return

    let frameId
    const step = () => {
      if (!isSimilarPausedRef.current && el) {
        const halfWidth = el.scrollWidth / 2
        if (halfWidth > 0) {
          el.scrollLeft += 0.65
          if (el.scrollLeft >= halfWidth) {
            el.scrollLeft -= halfWidth
          }
        }
      }
      frameId = window.requestAnimationFrame(step)
    }

    frameId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(frameId)
  }, [similarColleges])

  const scrollSimilarBy = (delta) => {
    const el = similarCarouselRef.current
    if (!el) return
    el.scrollBy({ left: delta, behavior: 'smooth' })
  }

  // Dynamic per-college SEO + CollegeOrUniversity & BreadcrumbList JSON-LD
  // Always set self-referencing canonical immediately even before API finishes loading
  const collegeSeo = useMemo(() => {
    const slug = college?.slug || college?.id || effectiveCollegeId
    const canonicalPath = `/colleges/${slug}`
    if (!college) {
      return {
        skip: false,
        title: 'College Profile — Fees, Cutoffs & Placements | VidyaScope',
        canonicalPath,
        jsonLd: null,
      }
    }
    const nirfBadge = formatNirfBadge(college.nirfRank)
    const naacBadge = formatNaacBadge(college.naacGrade)
    const fees = getCleanMetric(college.totalFees)
    const avgPkg = getCleanMetric(college.avgPackage)
    const titleParts = [college.name, 'Fees, Cutoffs & Placements']
    if (nirfBadge) titleParts.push(nirfBadge)

    const descBits = [
      `${college.name}${college.location ? ` (${college.location})` : ''}`,
      fees ? `Total Fees: ${fees}` : null,
      avgPkg ? `Avg Package: ${avgPkg}` : null,
      nirfBadge || null,
      naacBadge || null,
    ].filter(Boolean)

    const customTitle = getCleanMetric(college.seoTitle)
    const customDescription = getCleanMetric(college.metaDescription)

    const finalTitle = customTitle || `${titleParts.join(' | ')} — VidyaScope`
    const description =
      customDescription ||
      (descBits.length > 1
        ? `${descBits.join(' • ')}. Check courses, admission process, cutoffs, and campus gallery on VidyaScope.`
        : (college.description || `Explore ${college.name} fees, courses, cutoffs, and placements on VidyaScope.`).slice(0, 160))

    const streamLabel = college.stream
      ? `${college.stream.charAt(0).toUpperCase()}${college.stream.slice(1)} Colleges`
      : 'Colleges'

    const collegeSchema = {
      '@type': 'CollegeOrUniversity',
      name: college.name,
      url: `${SITE_BASE_URL}${canonicalPath}`,
      description: customDescription || college.description || description,
    }
    if (college.image) collegeSchema.image = college.image
    if (college.logo) collegeSchema.logo = college.logo
    if (college.location) {
      collegeSchema.address = {
        '@type': 'PostalAddress',
        addressLocality: college.location,
        addressCountry: 'IN',
      }
    }

    return {
      skip: false,
      title: finalTitle,
      description,
      canonicalPath,
      image: college.image || college.logo || undefined,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          collegeSchema,
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_BASE_URL },
              { '@type': 'ListItem', position: 2, name: streamLabel, item: `${SITE_BASE_URL}/colleges` },
              { '@type': 'ListItem', position: 3, name: college.name, item: `${SITE_BASE_URL}${canonicalPath}` },
            ],
          },
        ],
      },
    }
  }, [college, effectiveCollegeId])

  usePageSEO(collegeSeo)

  const tabs = [
    { id: 'overview', label: 'Overview & Facts' },
    { id: 'admissions', label: 'Admissions & Process' },
    { id: 'courses', label: 'Courses & Fees' },
    { id: 'cutoffs', label: 'Cutoffs & Eligibility' },
    { id: 'placements', label: 'Placements' },
    { id: 'roi', label: 'ROI & Fee Breakdown' },
    { id: 'gallery', label: 'Campus Gallery' },
  ]

  // Calculate estimated total expenditure
  const annualTotalCost = useMemo(() => {
    if (!college || !college.hiddenCosts) return 0
    const {
      tuitionFeePerYear = 0,
      hostelRentYearly = 0,
      messChargesYearly = 0,
      examinationMiscYearly = 0,
    } = college.hiddenCosts
    return (
      tuitionFeePerYear +
      hostelRentYearly +
      messChargesYearly +
      examinationMiscYearly
    )
  }, [college])

  const estimatedTotalCost = useMemo(() => {
    if (!college) return 0
    const caution = college.hiddenCosts?.cautionDepositOneTime || 0
    return (annualTotalCost * calculatorTenure + caution) / 100000 // In Lakhs
  }, [annualTotalCost, calculatorTenure, college])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 pb-20 animate-pulse">
        {/* Breadcrumb Skeleton */}
        <div className="bg-white border-b border-border-color py-3">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-4 w-56 bg-slate-200 rounded-md" />
          </div>
        </div>

        {/* Hero Cover Skeleton */}
        <div className="bg-white border-b border-border-color">
          <div className="h-48 sm:h-64 md:h-72 w-full bg-slate-200" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-end justify-between">
              <div className="flex gap-4 items-center">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-300 border-4 border-white shadow-sm shrink-0" />
                <div className="space-y-2.5">
                  <div className="h-7 w-64 sm:w-80 bg-slate-300 rounded-lg" />
                  <div className="h-4 w-44 bg-slate-200 rounded-md" />
                  <div className="flex gap-2">
                    <div className="h-5 w-20 bg-slate-200 rounded-full" />
                    <div className="h-5 w-24 bg-slate-200 rounded-full" />
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="h-10 w-28 bg-slate-200 rounded-xl" />
                <div className="h-10 w-36 bg-slate-200 rounded-xl" />
              </div>
            </div>

            {/* Tabs Skeleton */}
            <div className="flex gap-3 mt-8 pt-4 border-t border-slate-100 overflow-x-auto">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-8 w-28 bg-slate-200 rounded-lg shrink-0" />
              ))}
            </div>
          </div>
        </div>

        {/* Content Grid Skeleton */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4">
                <div className="h-6 w-48 bg-slate-300 rounded-md" />
                <div className="h-4 w-full bg-slate-200 rounded-md" />
                <div className="h-4 w-5/6 bg-slate-200 rounded-md" />
                <div className="h-4 w-4/6 bg-slate-200 rounded-md" />
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-20 bg-slate-100 rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4">
                <div className="h-6 w-40 bg-slate-300 rounded-md" />
                <div className="h-12 w-full bg-slate-100 rounded-xl" />
                <div className="h-12 w-full bg-slate-100 rounded-xl" />
                <div className="h-12 w-full bg-slate-100 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!college) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-8 space-y-4">
        <Building className="h-12 w-12 text-slate-300" />
        <h2 className="font-serif text-xl font-bold text-slate-800">College Profile Not Found</h2>
        <p className="text-xs text-slate-500 max-w-sm text-center">
          This institution is either not yet published by the editorial board or has been updated.
        </p>
        <button
          onClick={onNavigateListing}
          className="btn btn-primary btn-sm text-xs cursor-pointer font-bold"
        >
          Browse All Colleges
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-border-color py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-semibold text-text-light">
            <button
              onClick={onNavigateHome}
              className="hover:text-brand-primary cursor-pointer flex items-center gap-1"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </button>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <button
              onClick={() => onNavigateListing && onNavigateListing(college.stream)}
              className="hover:text-brand-primary cursor-pointer capitalize"
            >
              {college.stream} Colleges
            </button>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <span className="text-text-primary font-bold truncate">
              {college.shortName || college.name}
            </span>
          </nav>
        </div>
      </div>

      {/* Split Hero Showcase (Left: Full-Fill 3-Image Carousel, Right: Compact College Info & Actions) */}
      <div className="bg-white border-b border-border-color">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-center">
            {/* Left 7 Columns: Clean Full-Fill Hero Image Carousel (Max 3 Images, Zero Black Sidebars) */}
            <div className="lg:col-span-7 relative h-56 sm:h-72 lg:h-[300px] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-sm group">
              {heroImages.length > 0 ? (
                <>
                  <img
                    src={heroImages[heroSlideIndex]?.url || heroImages[0].url}
                    alt={`${college.name} Campus`}
                    onClick={() => setLightboxIndex(heroSlideIndex)}
                    className="w-full h-full object-cover cursor-pointer transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-black/10 pointer-events-none" />
                </>
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#033C8D] to-indigo-900 flex flex-col items-center justify-center text-white/90">
                  <GraduationCap className="h-12 w-12 mb-2 opacity-80" />
                  <span className="text-sm font-semibold">{college.name}</span>
                </div>
              )}

              {/* Top Badges & Fullscreen Button */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-20 pointer-events-none">
                <div className="flex items-center gap-1.5">
                  {college.stream && (
                    <span className="px-2.5 py-1 rounded-full bg-slate-900/75 backdrop-blur-md text-white text-[11px] font-bold uppercase tracking-wider border border-white/20">
                      {college.stream}
                    </span>
                  )}
                </div>
                {heroImages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(heroSlideIndex)}
                    className="pointer-events-auto w-8 h-8 rounded-full bg-slate-900/65 hover:bg-slate-900/90 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition cursor-pointer"
                    title="View full-screen"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Left / Right Carousel Navigators (Shown when 2–3 hero images exist) */}
              {heroImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handleHeroPrev}
                    aria-label="Previous campus photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleHeroNext}
                    aria-label="Next campus photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              {/* Bottom Centered Slide Dots Only (No caption/title overlay) */}
              {heroImages.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-950/50 backdrop-blur-md">
                  {heroImages.map((_, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation()
                        setHeroSlideIndex(idx)
                      }}
                      aria-label={`Show slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === heroSlideIndex
                          ? 'w-5 bg-white'
                          : 'w-1.5 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right 5 Columns: Compact College Logo, Badges, Title, Location & Actions */}
            <div className="lg:col-span-5 flex flex-col justify-center gap-3.5">
              {/* Logo + Key Badges + Share Button */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 rounded-2xl border border-slate-200 shadow-2xs bg-white overflow-hidden flex-shrink-0 flex items-center justify-center p-1.5">
                    {college.logo ? (
                      <img
                        src={college.logo}
                        alt={`${college.name} Logo`}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#033C8D] to-indigo-900 flex items-center justify-center text-white text-xs font-bold uppercase">
                        {(college.shortName || college.name || 'VS').slice(0, 4)}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {formatNirfBadge(college.nirfRank) && (
                      <span className="px-2.5 py-0.5 rounded-md bg-brand-primary text-white text-[11px] font-bold uppercase shadow-2xs">
                        {formatNirfBadge(college.nirfRank)}
                      </span>
                    )}
                    {college.ownership && (
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-text-secondary text-[11px] font-semibold border border-slate-200">
                        {college.ownership}
                      </span>
                    )}
                    {college.establishmentYear && (
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
                        Est. {college.establishmentYear}
                      </span>
                    )}
                    {getCleanMetric(college.naacGrade) && (
                      <span className="px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[11px] font-semibold border border-purple-200">
                        NAAC {getCleanMetric(college.naacGrade)}
                      </span>
                    )}
                  </div>
                </div>

                <ShareBar
                  variant="icon-light"
                  title={college.name}
                  text={`Check out ${college.name}${college.location ? ` (${college.location})` : ''} — fees, cutoffs & placements on VidyaScope:`}
                  url={`${SITE_BASE_URL}/colleges/${college.slug || college.id || effectiveCollegeId}`}
                />
              </div>

              {/* College Name */}
              <h1 className="font-serif text-2xl sm:text-[28px] font-bold text-text-primary tracking-tight leading-tight">
                {college.name}
              </h1>

              {/* Location & Institutional Metadata */}
              <p className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-text-light font-medium">
                <MapPin className="h-3.5 w-3.5 text-brand-primary flex-shrink-0" />
                <span>{college.location}</span>
                {getCleanMetric(college.campusArea) && (
                  <>
                    <span>•</span>
                    <span>Campus: {getCleanMetric(college.campusArea)}</span>
                  </>
                )}
                {getCleanMetric(college.affiliation) && (
                  <>
                    <span>•</span>
                    <span className="text-text-secondary">{getCleanMetric(college.affiliation)}</span>
                  </>
                )}
              </p>

              {/* Brief 2-line Summary */}
              {getCleanMetric(college.description) && (
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-2">
                  {college.description}
                </p>
              )}

              {/* Action Buttons: Row 1 = Equal 50/50 Save + Compare, Row 2 = Full-width Counseling CTA */}
              <div className="space-y-2.5 pt-2">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleShortlist && onToggleShortlist(college?.id || college?._id || effectiveCollegeId)}
                    className={`btn btn-sm w-full justify-center ${
                      effectiveIsShortlisted
                        ? 'bg-rose-50 border-rose-300 text-rose-600 font-bold'
                        : 'btn-outline bg-white hover:bg-slate-50'
                    } shadow-2xs cursor-pointer`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${effectiveIsShortlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                    <span>{effectiveIsShortlisted ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (onToggleCompare) {
                        onToggleCompare(
                          college || {
                            id: effectiveCollegeId,
                            name: effectiveCollegeId.replace(/-/g, ' ').toUpperCase(),
                            shortName: effectiveCollegeId.replace(/-/g, ' ').toUpperCase(),
                          }
                        )
                      }
                    }}
                    className={`btn btn-sm w-full justify-center ${
                      effectiveIsCompared
                        ? 'bg-[#EBF2FA] text-[#033C8D] border-[#033C8D]/40 font-bold shadow-2xs'
                        : 'btn-outline bg-white hover:bg-slate-50'
                    } shadow-2xs cursor-pointer`}
                  >
                    <Scale className="h-3.5 w-3.5" />
                    <span>{effectiveIsCompared ? 'Comparing' : 'Compare'}</span>
                  </button>
                </div>

                <button
                  onClick={() => {
                    if (onOpenCounseling) {
                      onOpenCounseling({
                        title: `Free Counseling for ${college.name}`,
                        collegeName: college.name,
                        collegeId: college.slug || college._id || college.id,
                        stream: college.stream || 'engineering',
                        source: 'college_detail_page',
                      })
                    }
                  }}
                  className="btn btn-primary btn-md w-full justify-center text-xs font-bold shadow-sm hover:shadow-md transition-all cursor-pointer"
                >
                  <span>Get Free Counseling</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar (only render metrics with real data) */}
          {(getCleanMetric(college.avgPackage) ||
            getCleanMetric(college.totalFees) ||
            getCleanMetric(college.highestPackage) ||
            hasValidRating(college)) && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 border border-slate-200/80 rounded-2xl mt-6">
              {getCleanMetric(college.avgPackage) && (
                <div>
                  <p className="text-[10px] font-semibold text-text-light uppercase tracking-wider">
                    Average Package
                  </p>
                  <p className="text-base sm:text-lg font-extrabold text-emerald-600 mt-0.5">
                    {getCleanMetric(college.avgPackage)}
                  </p>
                </div>
              )}
              {getCleanMetric(college.totalFees) && (
                <div>
                  <p className="text-[10px] font-semibold text-text-light uppercase tracking-wider">
                    {formatFeesLabel(college.feesPeriod)}
                  </p>
                  <p className="text-base sm:text-lg font-bold text-text-primary mt-0.5">
                    {getCleanMetric(college.totalFees)}
                  </p>
                </div>
              )}
              {getCleanMetric(college.highestPackage) && (
                <div>
                  <p className="text-[10px] font-semibold text-text-light uppercase tracking-wider">
                    Highest Placement
                  </p>
                  <p className="text-base sm:text-lg font-bold text-brand-primary mt-0.5">
                    {getCleanMetric(college.highestPackage)}
                  </p>
                </div>
              )}
              {hasValidRating(college) && (
                <div>
                  <p className="text-[10px] font-semibold text-text-light uppercase tracking-wider">
                    Student Rating
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="text-base sm:text-lg font-bold text-text-primary">
                      {college.rating}
                    </span>
                    <span className="text-xs text-text-light font-medium">
                      ({college.reviewsCount})
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Sticky Tab Navigation Bar with Smooth Gliding Active Pill */}
      <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-border-color shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar py-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'text-white font-bold'
                      : 'text-text-secondary hover:text-brand-primary hover:bg-slate-50'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="collegeDetailActiveTab"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-[#033C8D] shadow-xs -z-10"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left 2 Columns: Active Tab View */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="lg:col-span-2 space-y-6"
            >
            
            {/* 1. OVERVIEW & FACTS TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-card">
                  <h2 className="font-serif text-xl font-bold text-text-primary">
                    About {college.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                    {college.description || 'Verified institutional disclosure.'}
                  </p>

                  {college.snapshot && (
                    <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                      <div className="flex items-start gap-2">
                        <ShieldCheck className="h-4 w-4 text-brand-primary flex-shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-text-primary">Accreditation: </strong>
                          <span className="text-text-secondary">{college.snapshot.accreditation}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Users className="h-4 w-4 text-brand-primary flex-shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-text-primary">Faculty: </strong>
                          <span className="text-text-secondary">{college.snapshot.totalFaculty}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Building2 className="h-4 w-4 text-brand-primary flex-shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-text-primary">Hostel Capacity: </strong>
                          <span className="text-text-secondary">{college.snapshot.hostelCapacity}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Layers className="h-4 w-4 text-brand-primary flex-shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-text-primary">Gender Ratio: </strong>
                          <span className="text-text-secondary">{college.snapshot.genderRatio}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Campus Facilities */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-card">
                  <h3 className="font-serif text-lg font-bold text-text-primary mb-3">
                    Campus Facilities & Infrastructure
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {(college.facilities || []).map((fac) => (
                      <div
                        key={fac}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-semibold text-text-primary"
                      >
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>{fac}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Residential Hostels & Housing (If provided) */}
                {college.hostelDetails && (college.hostelDetails.totalHostels || college.hostelDetails.totalCapacity || college.hostelDetails.boysHostelDetails) && (
                  <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-card space-y-4">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-brand-primary" />
                      <h3 className="font-serif text-lg font-bold text-text-primary">
                        Residential Hostels & Accommodation
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {college.hostelDetails.totalHostels && (
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <strong className="text-text-primary">Total Hostels: </strong>
                          <span className="text-text-secondary">{college.hostelDetails.totalHostels}</span>
                        </div>
                      )}
                      {college.hostelDetails.totalCapacity && (
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <strong className="text-text-primary">Hostel Capacity: </strong>
                          <span className="text-text-secondary">{college.hostelDetails.totalCapacity}</span>
                        </div>
                      )}
                      {college.hostelDetails.boysHostelDetails && (
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <strong className="text-text-primary">Boys Hostels: </strong>
                          <span className="text-text-secondary">{college.hostelDetails.boysHostelDetails}</span>
                        </div>
                      )}
                      {college.hostelDetails.girlsHostelDetails && (
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <strong className="text-text-primary">Girls Hostels: </strong>
                          <span className="text-text-secondary">{college.hostelDetails.girlsHostelDetails}</span>
                        </div>
                      )}
                      {college.hostelDetails.messFoodType && (
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                          <strong className="text-text-primary">Mess & Dining: </strong>
                          <span className="text-text-secondary">{college.hostelDetails.messFoodType}</span>
                        </div>
                      )}
                      {college.hostelDetails.annualHostelMessFee && (
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                          <strong className="text-text-primary">Annual Hostel + Mess Fee: </strong>
                          <span className="text-emerald-700 font-bold">{college.hostelDetails.annualHostelMessFee}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. ADMISSIONS & PROCESS TAB */}
            {activeTab === 'admissions' && (
              <div className="space-y-6">
                {/* A. Admission Status, Academic Session & Timeline Card */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-card space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                        </span>
                        <h2 className="font-serif text-lg sm:text-xl font-bold text-text-primary">
                          {college.admissionStatus || college.admissions?.status || 'Admissions Open'}
                        </h2>
                      </div>
                      <p className="text-xs text-text-secondary mt-1">
                        Official enrollment cycle for Academic Year <strong className="text-text-primary font-bold">{college.academicYear || '2026 - 2027'}</strong>
                      </p>
                    </div>
                  </div>

                  {/* Application Timeline Dates */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-text-light uppercase tracking-wider">
                          Application Start Date
                        </p>
                        <p className="text-sm font-bold text-text-primary mt-0.5">
                          {college.applicationStartDate
                            ? new Date(college.applicationStartDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                            : (college.admissions?.applicationStart || 'Announced upon official notification')}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
                        <Clock className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-text-light uppercase tracking-wider">
                          Application Closing Deadline
                        </p>
                        <p className="text-sm font-bold text-rose-600 mt-0.5">
                          {college.applicationEndDate
                            ? new Date(college.applicationEndDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                            : (college.admissions?.applicationEnd || 'Subject to counseling schedule')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* B. Accepted Entrance Examinations */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-card space-y-4">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-text-primary">
                      Accepted Entrance Examinations
                    </h3>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Applicants must obtain qualifying ranks in the following recognized national or institutional entrance tests.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {(college.examAccepted?.length ? college.examAccepted : (college.admissions?.examAccepted || ['JEE Advanced', 'JEE Main'])).map((exam) => (
                      <div
                        key={exam}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-accent text-brand-primary border border-brand-primary/20 text-xs font-bold shadow-2xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-brand-primary" />
                        <span>{exam}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* C. General Eligibility Overview */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-card space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-brand-primary" />
                    <h3 className="font-serif text-lg font-bold text-text-primary">
                      Eligibility & Qualification Criteria
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-text-secondary leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-100">
                    {college.admissionOverview ||
                      'Candidates must meet minimum educational aggregate requirements (e.g., 75% in 10+2 with Physics, Chemistry & Mathematics for B.Tech, or 65% for reserved categories) along with a valid qualifying rank in the designated national entrance test.'}
                  </p>
                </div>

                {/* D. Step-by-Step Admission Process Flow */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-card space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-text-primary">
                        Step-by-Step Admission Process
                      </h3>
                      <p className="text-xs text-text-secondary mt-0.5">
                        Follow the sequence of stages to secure confirmed enrollment.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    {(college.admissionProcessSteps?.length > 0
                      ? college.admissionProcessSteps
                      : (college.admissions?.admissionSteps || [
                          { step: '1', title: 'Appear for Entrance Exam', desc: 'Qualify the national or institutional entrance exam with a competitive rank.' },
                          { step: '2', title: 'Counseling & Choice Locking', desc: 'Register on the designated central counseling portal (e.g., JoSAA / CSAB) and submit branch preferences.' },
                          { step: '3', title: 'Seat Allotment & Acceptance', desc: 'Accept the allotted seat and pay the provisional seat confirmation fee.' },
                          { step: '4', title: 'Physical Verification & Onboarding', desc: 'Report to campus with original documents for document verification and hostel allotment.' },
                        ])
                    ).map((item, idx) => {
                      const stepNum = item.step || idx + 1
                      const title = typeof item === 'string' ? (item.split(':')[0] || `Stage ${stepNum}`) : (item.title || `Stage ${stepNum}`)
                      const desc = typeof item === 'string' ? (item.split(':')[1] || item) : (item.desc || '')

                      return (
                        <div
                          key={idx}
                          className="flex items-start gap-3.5 p-4 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-full bg-brand-primary text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0 shadow-2xs mt-0.5">
                            {stepNum}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs sm:text-sm font-bold text-text-primary">
                              {title}
                            </h4>
                            {desc && (
                              <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                                {desc}
                              </p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 3. COURSES TAB */}
            {activeTab === 'courses' && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold text-text-primary">
                    Courses Offered & Fee Structure
                  </h2>
                  <span className="text-xs font-bold text-brand-primary bg-brand-accent px-2.5 py-1 rounded-md">
                    {college.coursesOffered?.length || 0} Programs
                  </span>
                </div>

                <div className="space-y-3">
                  {(college.coursesOffered || []).map((course) => (
                    <div
                      key={course.id || course.name}
                      className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                        <div>
                          <span className="text-[10px] font-bold text-brand-primary uppercase">
                            {course.degreeLevel || 'Degree Program'}
                          </span>
                          <h4 className="font-serif text-base font-bold text-text-primary">
                            {course.name}
                          </h4>
                        </div>
                        <span className="text-xs font-bold text-text-primary bg-white border border-slate-200 px-2.5 py-1 rounded-md self-start sm:self-auto">
                          {course.fee}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-text-secondary pt-2 border-t border-slate-200/80">
                        <div>
                          <strong className="text-text-primary">Duration:</strong> {course.duration}
                        </div>
                        <div>
                          <strong className="text-text-primary">Seats:</strong> {course.seatIntake}
                        </div>
                        <div>
                          <strong className="text-text-primary">Avg Package:</strong> {course.avgSalary}
                        </div>
                      </div>

                      <p className="text-xs text-text-secondary">
                        <strong className="text-text-primary">Eligibility:</strong> {course.eligibility}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. CUTOFFS TAB */}
            {activeTab === 'cutoffs' && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-card">
                <h2 className="font-serif text-xl font-bold text-text-primary">
                  Entrance Exam Cutoff Ranks (2025–26)
                </h2>

                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-text-primary font-bold">
                        <th className="py-3 px-3.5">Entrance Exam</th>
                        <th className="py-3 px-3.5">Branch / Course</th>
                        <th className="py-3 px-3.5">General Cutoff</th>
                        <th className="py-3 px-3.5">OBC Cutoff</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80">
                      {(college.admissionCutoffs || []).map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-3 px-3.5 font-bold text-brand-primary">{item.exam}</td>
                          <td className="py-3 px-3.5 font-semibold text-text-primary">{item.course}</td>
                          <td className="py-3 px-3.5 text-emerald-600 font-bold">{item.generalCutoff}</td>
                          <td className="py-3 px-3.5 text-text-secondary">{item.obcCutoff}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. PLACEMENTS TAB */}
            {activeTab === 'placements' && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5 shadow-card">
                <h2 className="font-serif text-xl font-bold text-text-primary">
                  Placement Records & Top Recruiters
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {getCleanMetric(college.placements?.highestDomestic || college.highestPackage) && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 text-center">
                      <p className="text-[10px] font-bold text-emerald-800 uppercase">Highest Domestic</p>
                      <p className="text-lg font-bold text-emerald-700 mt-0.5">
                        {getCleanMetric(college.placements?.highestDomestic || college.highestPackage)}
                      </p>
                    </div>
                  )}
                  {getCleanMetric(college.placements?.avgPackage || college.avgPackage) && (
                    <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-100 text-center">
                      <p className="text-[10px] font-bold text-brand-primary uppercase">Average Package</p>
                      <p className="text-lg font-bold text-brand-primary mt-0.5">
                        {getCleanMetric(college.placements?.avgPackage || college.avgPackage)}
                      </p>
                    </div>
                  )}
                  {getPlacementPercent(college) > 0 && (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center col-span-2 sm:col-span-1">
                      <p className="text-[10px] font-bold text-text-secondary uppercase">Placement Rate</p>
                      <p className="text-lg font-bold text-text-primary mt-0.5">
                        {getPlacementPercent(college)}%
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-serif text-sm font-bold text-text-primary mb-2.5">
                    Top Visiting Recruiters
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(college.placements?.topRecruiters || []).map((rec) => (
                      <span
                        key={rec}
                        className="px-3 py-1 rounded-lg bg-slate-100 text-text-primary text-xs font-semibold border border-slate-200"
                      >
                        {rec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. ROI CALCULATOR TAB */}
            {activeTab === 'roi' && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-5 shadow-card">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-text-primary">
                      ROI & Hidden Cost Calculator
                    </h2>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Estimates complete college expenditure including hostel, food, caution deposit vs starting salary.
                    </p>
                  </div>
                  <Calculator className="h-6 w-6 text-brand-primary flex-shrink-0" />
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-text-primary">
                  <span>Program Tenure:</span>
                  {[2, 4, 5].map((yrs) => (
                    <button
                      key={yrs}
                      type="button"
                      onClick={() => setCalculatorTenure(yrs)}
                      className={`px-3 py-1 rounded-lg border transition-colors cursor-pointer ${
                        calculatorTenure === yrs
                          ? 'bg-brand-primary text-white border-brand-primary font-bold'
                          : 'bg-slate-50 text-text-secondary border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {yrs} Years
                    </button>
                  ))}
                </div>

                {college.hiddenCosts && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="flex justify-between py-1 border-b border-slate-200">
                        <span className="text-text-secondary">Tuition Fee ({calculatorTenure} Yrs):</span>
                        <span className="font-bold text-text-primary">
                          ₹{(((college.hiddenCosts.tuitionFeePerYear || 0) * calculatorTenure) / 100000).toFixed(2)} L
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-200">
                        <span className="text-text-secondary">Hostel Rent ({calculatorTenure} Yrs):</span>
                        <span className="font-bold text-text-primary">
                          ₹{(((college.hiddenCosts.hostelRentYearly || 0) * calculatorTenure) / 100000).toFixed(2)} L
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-200">
                        <span className="text-text-secondary">Mess & Food ({calculatorTenure} Yrs):</span>
                        <span className="font-bold text-text-primary">
                          ₹{(((college.hiddenCosts.messChargesYearly || 0) * calculatorTenure) / 100000).toFixed(2)} L
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-200">
                        <span className="text-text-secondary">Caution Money (One-Time):</span>
                        <span className="font-bold text-text-primary">
                          ₹{((college.hiddenCosts.cautionDepositOneTime || 0) / 100000).toFixed(2)} L
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200">
                      <div>
                        <p className="text-[10px] text-text-light font-bold uppercase">Estimated Total Cost</p>
                        <p className="text-xl font-bold text-brand-primary">₹{estimatedTotalCost.toFixed(2)} Lakhs</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-text-light font-bold uppercase">Expected Avg Package</p>
                        <p className="text-xl font-bold text-emerald-600">{college.avgPackage || '₹24.5 LPA'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}


            {/* 7. GALLERY TAB (Shows images beyond the top 3 hero showcase photos) */}
            {activeTab === 'gallery' && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-card">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-text-primary">
                      Campus & Hostel Photos
                    </h2>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Additional campus photos beyond the top {heroImages.length} showcase {heroImages.length === 1 ? 'image' : 'images'}. Click any photo for full-screen view.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-brand-primary bg-brand-accent/50 px-3 py-1 rounded-full border border-brand-primary/20">
                    {campusGalleryImages.length} {campusGalleryImages.length === 1 ? 'Photo' : 'Photos'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {campusGalleryImages.map((item, idx) => (
                    <div
                      key={item.url}
                      onClick={() => setLightboxIndex(idx + 3)}
                      className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-44 sm:h-52 cursor-pointer transition-all duration-300 hover:shadow-lg hover:border-brand-primary"
                      title="Click to view full photo"
                    >
                      <img
                        src={item.url}
                        alt={item.caption || `Campus Photo ${idx + 4}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        loading="lazy"
                      />

                      {/* Top Category Badge */}
                      {item.category && (
                        <div className="absolute top-2.5 left-2.5 z-10">
                          <span className="px-2.5 py-0.5 rounded-md bg-slate-900/70 text-white text-[10px] font-bold backdrop-blur-md border border-white/20 uppercase tracking-wider">
                            {item.category}
                          </span>
                        </div>
                      )}

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-3.5">
                        <div className="self-end">
                          <span className="h-8 w-8 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center border border-white/30 shadow-sm transition-transform group-hover:scale-110">
                            <Maximize2 className="h-4 w-4" />
                          </span>
                        </div>
                        <div className="text-white">
                          <p className="text-xs sm:text-sm font-bold truncate drop-shadow-sm">
                            {item.caption}
                          </p>
                          <span className="text-[10px] text-white/80 font-medium flex items-center gap-1 mt-0.5">
                            <span>Click to view full size</span>
                            <span>→</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {campusGalleryImages.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-500 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 space-y-2">
                      <p className="text-sm font-semibold text-slate-700">
                        {heroImages.length > 0
                          ? `All ${heroImages.length} campus ${heroImages.length === 1 ? 'photo is' : 'photos are'} featured in the top showcase slider.`
                          : 'No campus photography uploaded yet.'}
                      </p>
                      {heroImages.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(0)}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#033C8D] text-white text-xs font-bold hover:bg-[#022F70] transition cursor-pointer"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                          <span>Open Showcase Photos Full-Screen</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            </motion.div>
          </AnimatePresence>

          {/* Right 1 Column: Admissions & Deadlines Card (Sticky on Scroll) */}
          <div className="lg:sticky lg:top-32 space-y-5 self-start z-20">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900">
                  Admissions & Deadlines
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Official admission timeline, entrance eligibility and application desk.
                </p>
              </div>

              {/* Deadlines Box */}
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 space-y-3">
                <div className="flex items-start justify-between gap-2 text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                      Application Starts
                    </span>
                    <span className="font-bold text-slate-800">
                      {college.applicationStartDate || college.admissions?.applicationStart || 'May 2026'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                      Closing Deadline
                    </span>
                    <span className="font-extrabold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200/60 inline-block">
                      {college.applicationEndDate || college.admissions?.applicationEnd || 'July 2026'}
                    </span>
                  </div>
                </div>

                {/* Accepted Entrance Tests */}
                <div className="pt-2 border-t border-slate-200/70 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Accepted Entrance Tests
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(college.examAccepted && college.examAccepted.length > 0
                      ? college.examAccepted
                      : (college.admissions?.examAccepted && college.admissions.examAccepted.length > 0
                          ? college.admissions.examAccepted
                          : ['JEE Advanced', 'JEE Main', 'GATE'])
                    ).map((exam, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-[11px] font-bold shadow-2xs"
                      >
                        {exam}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenCounseling) {
                      onOpenCounseling({
                        title: `Download Brochure - ${college.name}`,
                        collegeName: college.name,
                        collegeId: college.slug || college._id || college.id,
                        portalUrl: college.admissionPortalUrl || college.locationContact?.websiteUrl,
                        stream: college.stream || 'engineering',
                        source: 'brochure_download',
                      })
                    }
                  }}
                  className="btn btn-primary btn-md w-full text-xs font-bold justify-center shadow-xs cursor-pointer flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Official Brochure</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ================= SIMILAR COLLEGES FULL-WIDTH CAROUSEL ================= */}
        {similarColleges.length > 0 && (
          <section className="mt-12 sm:mt-14 pt-8 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#033C8D]">
                  Keep Exploring
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight capitalize mt-0.5">
                  Similar {college.stream} Colleges
                </h2>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => onNavigateListing && onNavigateListing(college.stream)}
                  className="text-xs font-bold text-[#033C8D] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>View all {college.stream} colleges</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollSimilarBy(-310)}
                    aria-label="Scroll similar colleges left"
                    className="w-8 h-8 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#033C8D] flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollSimilarBy(310)}
                    aria-label="Scroll similar colleges right"
                    className="w-8 h-8 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#033C8D] flex items-center justify-center shadow-2xs transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="relative">
              {/* Soft Left & Right Edge Fades (cards emerge from right edge under Admissions box & glide to left edge) */}
              <div className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-slate-50 to-transparent z-10" />
              <div className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-slate-50 to-transparent z-10" />

              <div
                ref={similarCarouselRef}
                onMouseEnter={() => {
                  isSimilarPausedRef.current = true
                }}
                onMouseLeave={() => {
                  isSimilarPausedRef.current = false
                }}
                onTouchStart={() => {
                  isSimilarPausedRef.current = true
                }}
                onTouchEnd={() => {
                  isSimilarPausedRef.current = false
                }}
                className="flex gap-4 sm:gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {(similarColleges.length >= 4
                  ? [...similarColleges, ...similarColleges]
                  : similarColleges
                ).map((item, idx) => {
                  const itemSlug = item.slug || item.id || item._id
                  const itemNirf = formatNirfBadge(item.nirfRank)
                  const itemNaac = formatNaacBadge(item.naacGrade)
                  const itemFees = getCleanMetric(item.totalFees)
                  const itemAvg = getCleanMetric(item.avgPackage)
                  return (
                    <div
                      key={`${itemSlug}-${idx}`}
                      onClick={() => {
                        if (onSelectCollege) onSelectCollege(itemSlug)
                        else navigate(`/colleges/${itemSlug}`)
                      }}
                      className="group w-[268px] sm:w-[290px] shrink-0 bg-white border border-slate-200/90 hover:border-[#033C8D]/50 rounded-2xl overflow-hidden shadow-2xs hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col"
                    >
                      <div className="relative h-40 bg-slate-100 overflow-hidden">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#061A3A] to-[#033C8D] flex items-center justify-center text-white/80">
                            <GraduationCap className="h-9 w-9" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent pointer-events-none" />
                        {(itemNirf || itemNaac) && (
                          <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-md bg-white/95 text-[#033C8D] text-[11px] font-bold shadow-xs">
                            {itemNirf || itemNaac}
                          </span>
                        )}
                        {item.ownership && (
                          <span className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[10px] font-semibold backdrop-blur-xs">
                            {item.ownership}
                          </span>
                        )}
                      </div>

                      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                        <div>
                          <h3 className="text-[15px] font-bold text-slate-950 group-hover:text-[#033C8D] transition-colors line-clamp-2 leading-snug">
                            {item.name}
                          </h3>
                          {item.location && (
                            <p className="mt-1.5 text-xs text-slate-500 flex items-center gap-1.5 truncate">
                              <MapPin className="h-3.5 w-3.5 text-[#033C8D] shrink-0" />
                              <span className="truncate">{item.location}</span>
                            </p>
                          )}
                        </div>

                        {(itemFees || itemAvg) && (
                          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2.5">
                            <div className="min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Avg Package
                              </p>
                              <p className="text-xs font-extrabold text-emerald-700 truncate mt-0.5">
                                {itemAvg || '—'}
                              </p>
                            </div>
                            <div className="min-w-0 text-right">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Total Fees
                              </p>
                              <p className="text-xs font-extrabold text-slate-900 truncate mt-0.5">
                                {itemFees || '—'}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ================= MOBILE STICKY BOTTOM ACTION BAR ================= */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3.5 py-2.5 shadow-[0_-8px_24px_rgba(15,23,42,0.08)]">
        <div className="flex items-center gap-2.5 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => onToggleShortlist && onToggleShortlist(college?.id || college?._id || effectiveCollegeId)}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-all cursor-pointer ${
              effectiveIsShortlisted
                ? 'bg-rose-50 border-rose-300 text-rose-600'
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Heart className={`h-4 w-4 ${effectiveIsShortlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{effectiveIsShortlisted ? 'Saved' : 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (onOpenCounseling) {
                onOpenCounseling({
                  title: `Free Counseling for ${college.name}`,
                  collegeName: college.name,
                  collegeId: college.slug || college._id || college.id,
                  stream: college.stream || 'engineering',
                  source: 'college_detail_mobile_bar',
                })
              }
            }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#033C8D] hover:bg-[#022A66] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <span>Get Free Counseling</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* ================= LIGHTBOX IMAGE PREVIEW MODAL ================= */}
      <AnimatePresence>
        {lightboxIndex !== null && galleryList[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6 select-none"
            onClick={handleCloseLightbox}
          >
            {/* Top Bar: Title, Counter & Close Button */}
            <div
              className="flex items-center justify-between z-10 w-full max-w-6xl mx-auto py-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-white text-xs font-bold border border-white/20">
                  {lightboxIndex + 1} / {galleryList.length}
                </span>
                <span className="text-white/90 text-xs sm:text-sm font-semibold truncate max-w-xs sm:max-w-md">
                  {galleryList[lightboxIndex].caption}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCloseLightbox}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20 hover:scale-105 active:scale-95 shadow-md"
                  title="Close (Esc)"
                  aria-label="Close Preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Center Area: Left Nav Button + Image Viewport + Right Nav Button */}
            <div
              className="relative flex-1 flex items-center justify-center w-full max-w-6xl mx-auto my-2 min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Previous Image Button (Left) */}
              {galleryList.length > 1 && (
                <button
                  type="button"
                  onClick={handlePrevImage}
                  className="absolute left-2 sm:left-4 z-20 w-12 h-12 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20 hover:scale-110 active:scale-95 shadow-2xl backdrop-blur-sm"
                  title="Previous image (Left Arrow)"
                  aria-label="Previous Image"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
              )}

              {/* Main Active Image with Smooth Motion */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={lightboxIndex}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="w-full h-full flex items-center justify-center p-2"
                >
                  <img
                    src={galleryList[lightboxIndex].url}
                    alt={galleryList[lightboxIndex].caption}
                    className="max-h-[72vh] max-w-full object-contain rounded-xl shadow-2xl drop-shadow-2xl border border-white/10"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Next Image Button (Right) */}
              {galleryList.length > 1 && (
                <button
                  type="button"
                  onClick={handleNextImage}
                  className="absolute right-2 sm:right-4 z-20 w-12 h-12 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20 hover:scale-110 active:scale-95 shadow-2xl backdrop-blur-sm"
                  title="Next image (Right Arrow)"
                  aria-label="Next Image"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              )}
            </div>

            {/* Bottom Thumbnail Strip for Instant Jump */}
            {galleryList.length > 1 && (
              <div
                className="z-10 w-full max-w-3xl mx-auto flex items-center justify-center gap-2 overflow-x-auto py-2 custom-scrollbar"
                onClick={(e) => e.stopPropagation()}
              >
                {galleryList.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`relative rounded-lg overflow-hidden shrink-0 h-12 sm:h-14 w-16 sm:w-20 transition-all border-2 cursor-pointer ${
                      lightboxIndex === idx
                        ? 'border-white scale-105 shadow-md ring-2 ring-blue-500'
                        : 'border-transparent opacity-40 hover:opacity-100 hover:scale-100'
                    }`}
                    title={item.caption}
                  >
                    <img
                      src={item.url}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default CollegeDetailPage
