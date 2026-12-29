import React, { useState, useEffect, useRef, useMemo } from 'react'
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { usePageSEO, SITE_BASE_URL } from './utils/seo'
import Navbar from './components/Navbar'
import LiveAlertTicker from './components/LiveAlertTicker'
import Hero from './components/Hero'
import FeaturesTailored from './components/FeaturesTailored'
import ExploreStreams from './components/ExploreStreams'
import TopColleges from './components/TopColleges'
import TopExamsSection from './components/TopExamsSection'
import WhyVidyaScope from './components/WhyVidyaScope'
import Testimonials from './components/Testimonials'
import BlogSection from './components/BlogSection'
import Footer from './components/Footer'
import CounselingModal from './components/CounselingModal'
import WelcomeGuidancePopup from './components/WelcomeGuidancePopup'
import CompareTray from './components/CompareTray'
import HeartSaveAnimation from './components/HeartSaveAnimation'
import TopProgressBar from './components/common/TopProgressBar'
import RouteLoadingOverlay from './components/common/RouteLoadingOverlay'
import { publicApi } from './api/publicApi'

import { motion, AnimatePresence } from 'framer-motion'

import CollegeCategoryPage from './pages/CollegeCategoryPage'
import CollegeListingPage from './pages/CollegeListingPage'
import CollegeDetailPage from './pages/CollegeDetailPage'
import CollegeComparePage from './pages/CollegeComparePage'
import CoursesPage from './pages/CoursesPage'
import ExamsPage from './pages/ExamsPage'
import ShortlistPage from './pages/ShortlistPage'
import CareerGuidePage from './pages/CareerGuidePage'
import CounselingPage from './pages/CounselingPage'
import BlogListingPage from './pages/BlogListingPage'
import BlogDetailPage from './pages/BlogDetailPage'

const HomePage = ({
  onNavigateListing,
  onNavigateCompare,
  onSelectCollege,
  onOpenCounseling,
  handleHeroSearch,
  handleNavigate,
  handleSelectCategory,
}) => (
  <>
    <Hero
      onNavigateListing={onNavigateListing}
      onNavigateCompare={onNavigateCompare}
      onSelectCollege={onSelectCollege}
      onHeroSearch={handleHeroSearch}
    />
    <FeaturesTailored
      onNavigateListing={onNavigateListing}
      onNavigateCompare={onNavigateCompare}
      onOpenCounseling={onOpenCounseling}
    />
    <ExploreStreams
      onSelectStream={handleSelectCategory}
      onNavigateListing={onNavigateListing}
      onSelectCollege={onSelectCollege}
    />
    <TopColleges
      onSelectCollege={onSelectCollege}
      onNavigateListing={onNavigateListing}
    />
    <TopExamsSection
      onNavigateExams={() => handleNavigate('exams')}
    />
    <WhyVidyaScope onOpenCounseling={onOpenCounseling} />
    <Testimonials />
    <BlogSection onNavigate={handleNavigate} />
  </>
)

const App = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [selectedStream, setSelectedStream] = useState('all')
  const [selectedCollegeId, setSelectedCollegeId] = useState(null)
  const [isCounselingModalOpen, setIsCounselingModalOpen] = useState(false)
  const [counselingContext, setCounselingContext] = useState(null)
  const [heroSearchQuery, setHeroSearchQuery] = useState('')
  const [heartAnimTrigger, setHeartAnimTrigger] = useState(0)

  // Route-level SEO + Homepage WebSite & FAQPage JSON-LD (detail/exam pages manage their own granular SEO)
  const routeSeo = useMemo(() => {
    const p = location.pathname
    if (p.startsWith('/colleges/') || p.startsWith('/blogs/') || p === '/exams' || p === '/career-guide') {
      return { skip: true }
    }
    if (p === '/') {
      return {
        skip: false,
        title: 'VidyaScope — Compare Colleges, Fees, Cutoffs & Placements in India',
        description:
          'Compare verified colleges and universities across India with real course fees, official NIRF ranks, entrance exams (JEE, NEET, CUET, CAT, CLAT), and placement records.',
        canonicalPath: '/',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              name: 'VidyaScope',
              url: SITE_BASE_URL,
              potentialAction: {
                '@type': 'SearchAction',
                target: `${SITE_BASE_URL}/colleges?q={search_term_string}`,
                'query-input': 'required name=search_term_string',
              },
            },
            {
              '@type': 'FAQPage',
              mainEntity: [
                {
                  '@type': 'Question',
                  name: 'How does VidyaScope collect college cutoff ranks and placement data?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'We gather data from official counseling authorities (JoSAA, JAC, MCC, State CETs), NIRF disclosures, and official college admission brochures.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'What does the fee breakdown include?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Along with tuition fees for each program duration, we list hostel rent, mess charges, and one-time deposits whenever available so you can estimate your real total cost.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'Are NIRF ranks and NAAC grades official?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Yes. We display official NIRF ranks, rank bands, and NAAC grades as published, and hide ranking badges for colleges that are not ranked.',
                  },
                },
                {
                  '@type': 'Question',
                  name: 'How do I compare two or more colleges side-by-side?',
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: 'Click "Compare" on any college card or open the Compare page from the top menu to compare up to 4 colleges across fees, placements, exams accepted, and facilities.',
                  },
                },
              ],
            },
          ],
        },
      }
    }

    const staticRoutes = {
      '/colleges': {
        title: 'Top Colleges & Universities in India — Fees, NIRF Rank & Placements | VidyaScope',
        description:
          'Browse and filter verified Engineering, Management, Medical, Law, Design, and Science colleges across India by state, ownership, fees, and NIRF rank.',
      },
      '/categories': {
        title: 'Explore Colleges by Stream & Field of Study | VidyaScope',
        description:
          'Discover top Indian colleges grouped by Engineering, MBA, Medical, Law, Architecture, Pharmacy, and Arts & Humanities.',
      },
      '/courses': {
        title: 'Top Degree Courses in India — B.Tech, MBA, MBBS, BBA, LLB & More | VidyaScope',
        description:
          'Compare degree programs, duration, eligibility, entrance exams, and career scope across undergraduate and postgraduate courses in India.',
      },
      '/compare': {
        title: 'Compare Indian Colleges Side-by-Side — Fees, Placements & Cutoffs | VidyaScope',
        description:
          'Compare up to 4 Indian colleges side-by-side across NIRF rank, tuition fees, average & highest placement packages, and accepted exams.',
      },
      '/career-guide': {
        title: 'Career Guides & Roadmaps for Indian Students | VidyaScope',
        description:
          'Step-by-step career roadmaps, entrance exams, top colleges, and salary insights for students after Class 12 and graduation.',
      },
      '/blogs': {
        title: 'Admission News, Exam Guides & College Insights | VidyaScope Blog',
        description:
          'Read practical guides on JEE, NEET, CUET, CAT, college counseling, and campus selection across India.',
      },
      '/counseling': {
        title: 'Free College Admission Counseling | VidyaScope',
        description:
          'Get personalized college shortlisting, fee breakdown, and admission counseling for top Indian universities.',
      },
      '/shortlist': {
        title: 'Your Shortlisted Colleges | VidyaScope',
        description: 'Review and compare the colleges you have saved on VidyaScope.',
      },
    }

    const match = staticRoutes[p]
    return {
      skip: false,
      title: match?.title || 'VidyaScope — Indian College Discovery & Admission Platform',
      description: match?.description,
      canonicalPath: p,
      jsonLd: null,
    }
  }, [location.pathname])

  usePageSEO(routeSeo)

  const handleOpenCounseling = (ctx) => {
    if (ctx && typeof ctx === 'object') {
      setCounselingContext(ctx)
    } else {
      setCounselingContext(null)
    }
    setIsCounselingModalOpen(true)
  }

  // Persistent Comparison State
  const [compareList, setCompareList] = useState(() => {
    try {
      const saved = localStorage.getItem('vidyascope_compare')
      return saved ? JSON.parse(saved) : []
    } catch (e) {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('vidyascope_compare', JSON.stringify(compareList))
    } catch (e) {
      console.warn('Compare storage error', e)
    }
  }, [compareList])

  // Persistent Shortlist / Favorite State
  const [shortlistedIds, setShortlistedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('vidyascope_shortlist')
      return saved ? JSON.parse(saved) : []
    } catch (e) {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('vidyascope_shortlist', JSON.stringify(shortlistedIds))
    } catch (e) {
      console.warn('Shortlist storage error', e)
    }
  }, [shortlistedIds])

  // Page Route Transition Loading State
  const [isRouteLoading, setIsRouteLoading] = useState(false)
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    setIsRouteLoading(true)
    window.scrollTo({ top: 0, behavior: 'instant' })

    const timer = setTimeout(() => {
      setIsRouteLoading(false)
    }, 360)

    return () => clearTimeout(timer)
  }, [location.pathname, location.search])

  // Automatic Website Traffic & Visitor Telemetry
  // (College detail pages track themselves with full collegeName in CollegeDetailPage.jsx to avoid double-counting)
  useEffect(() => {
    const p = location.pathname
    if (p.startsWith('/colleges/')) return

    let pageType = 'other'
    if (p === '/') pageType = 'home'
    else if (p === '/colleges') pageType = 'college_listing'
    else if (p === '/courses') pageType = 'courses'
    else if (p === '/exams') pageType = 'exams'
    else if (p === '/compare') pageType = 'compare'
    else if (p === '/counseling') pageType = 'counseling'
    else if (p === '/blogs') pageType = 'blogs'
    else if (p.startsWith('/blogs/')) pageType = 'blog_detail'
    else if (p === '/career-guide') pageType = 'career_guide'
    else if (p === '/shortlist') pageType = 'shortlist'

    publicApi.trackView({
      path: p,
      pageTitle: document.title,
      pageType,
      collegeId: null,
    })
  }, [location.pathname])

  // Navigation Handlers
  const handleNavigate = (page, param) => {
    switch (page) {
      case 'home':
        navigate('/')
        break
      case 'colleges-listing':
        navigate('/colleges')
        break
      case 'colleges-categories':
        navigate('/categories')
        break
      case 'college-detail':
        navigate(`/colleges/${param || selectedCollegeId || 'iit-bombay'}`)
        break
      case 'courses':
        navigate('/courses')
        break
      case 'exams':
        navigate('/exams')
        break
      case 'compare':
        navigate('/compare')
        break
      case 'shortlist':
        navigate('/shortlist')
        break
      case 'career-guide':
        if (param) {
          navigate(`/career-guide?id=${encodeURIComponent(param)}`)
        } else {
          navigate('/career-guide')
        }
        break
      case 'blogs':
        navigate('/blogs')
        break
      case 'blog-detail':
        if (param) {
          navigate(`/blogs/${param}`)
        } else {
          navigate('/blogs')
        }
        break
      case 'counseling':
        navigate('/counseling')
        break
      default:
        navigate('/')
    }
  }

  const handleSelectCategory = (streamId) => {
    setSelectedStream(streamId)
    setHeroSearchQuery('')
    navigate('/colleges')
  }

  const handleSelectCollege = (collegeId) => {
    setSelectedCollegeId(collegeId)
    navigate(`/colleges/${collegeId}`)
  }

  const handleHeroSearch = (searchData) => {
    if (searchData && searchData.query) {
      setHeroSearchQuery(searchData.query)
    }
    if (searchData && searchData.stream) {
      setSelectedStream(searchData.stream)
    }
    navigate('/colleges')
  }

  // Compare List Handlers
  const handleToggleCompare = (college) => {
    if (!college) return
    const collegeId = college.id || college._id || college.slug
    setCompareList((prev) => {
      const exists = prev.some((item) => (item.id || item._id || item.slug) === collegeId)
      if (exists) {
        return prev.filter((item) => (item.id || item._id || item.slug) !== collegeId)
      } else {
        if (prev.length >= 4) {
          alert('You can compare up to 4 colleges at a time.')
          return prev
        }
        return [
          ...prev,
          {
            ...college,
            id: collegeId,
            name: college.name,
            shortName: college.shortName || college.name,
            image: college.image || college.logo,
          },
        ]
      }
    })
  }

  const handleAddCompare = (college) => {
    if (!college) return
    const collegeId = college.id || college._id || college.slug
    if (compareList.length >= 4) {
      alert('You can compare up to 4 colleges at a time.')
      return
    }
    if (!compareList.some((c) => (c.id || c._id || c.slug) === collegeId)) {
      setCompareList((prev) => [
        ...prev,
        {
          ...college,
          id: collegeId,
          name: college.name,
          shortName: college.shortName || college.name,
          image: college.image || college.logo,
        },
      ])
    }
  }

  // Shortlist Handlers
  const handleToggleShortlist = (collegeId) => {
    setShortlistedIds((prev) => {
      const isAlreadyShortlisted = prev.includes(collegeId)
      if (!isAlreadyShortlisted) {
        // Trigger center heart animation when saving
        setHeartAnimTrigger(Date.now())
        return [...prev, collegeId]
      } else {
        return prev.filter((id) => id !== collegeId)
      }
    })
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-text-primary selection:bg-brand-primary selection:text-white antialiased font-sans">
      
      {/* 0. Top Screen Glowing Progress Bar */}
      <TopProgressBar />

      {/* 0.1 Route Loading Frosted Indicator */}
      <RouteLoadingOverlay isLoading={isRouteLoading} />

      {/* 1. Top Real-time Regulatory & Cutoff Ticker */}
      <LiveAlertTicker />

      {/* 2. Primary Navigation Bar */}
      <Navbar
        onNavigate={handleNavigate}
        onOpenCounseling={() => setIsCounselingModalOpen(true)}
        shortlistedCount={shortlistedIds.length}
      />

      {/* 3. Page Content with Route Transitions */}
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="flex-grow"
        >
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  onNavigateListing={() => navigate('/colleges')}
                  onNavigateCompare={() => navigate('/compare')}
                  onSelectCollege={handleSelectCollege}
                  onOpenCounseling={() => setIsCounselingModalOpen(true)}
                  handleHeroSearch={handleHeroSearch}
                  handleNavigate={handleNavigate}
                  handleSelectCategory={handleSelectCategory}
                />
              }
            />

            <Route
              path="/categories"
              element={
                <CollegeCategoryPage
                  onSelectCategory={handleSelectCategory}
                  onNavigateHome={() => navigate('/')}
                />
              }
            />

            <Route
              path="/colleges"
              element={
                <CollegeListingPage
                  onNavigateHome={() => navigate('/')}
                  selectedStream={selectedStream}
                  onSelectStream={(stream) => setSelectedStream(stream)}
                  onNavigateBack={() => navigate('/categories')}
                  onSelectCollege={handleSelectCollege}
                  compareList={compareList}
                  onToggleCompare={handleToggleCompare}
                  onClearCompare={() => setCompareList([])}
                  onNavigateCompare={() => navigate('/compare')}
                  shortlistedIds={shortlistedIds}
                  onToggleShortlist={handleToggleShortlist}
                  initialSearchQuery={heroSearchQuery}
                />
              }
            />

            <Route
              path="/colleges/:id"
              element={
                <CollegeDetailPage
                  collegeId={selectedCollegeId}
                  onNavigateHome={() => navigate('/')}
                  onNavigateListing={(stream) => {
                    if (stream && typeof stream === 'string') {
                      setSelectedStream(stream)
                    }
                    navigate('/colleges')
                  }}
                  onOpenCounseling={handleOpenCounseling}
                  onSelectCollege={handleSelectCollege}
                  shortlistedIds={shortlistedIds}
                  onToggleShortlist={handleToggleShortlist}
                  compareList={compareList}
                  onToggleCompare={handleToggleCompare}
                />
              }
            />

            <Route
              path="/courses"
              element={
                <CoursesPage
                  onNavigateHome={() => navigate('/')}
                  onSelectCollegeDetail={handleSelectCollege}
                  onOpenCounseling={() => handleOpenCounseling()}
                />
              }
            />

            <Route
              path="/exams"
              element={
                <ExamsPage
                  onNavigateHome={() => navigate('/')}
                  onNavigateColleges={() => navigate('/colleges')}
                  onOpenCounseling={() => handleOpenCounseling()}
                />
              }
            />

            <Route
              path="/compare"
              element={
                <CollegeComparePage
                  selectedColleges={compareList}
                  onRemoveCollege={(id) =>
                    setCompareList((prev) => prev.filter((item) => (item.id || item._id || item.slug) !== id))
                  }
                  onAddCollege={handleAddCompare}
                  onClearAll={() => setCompareList([])}
                  onNavigateHome={() => navigate('/')}
                  onNavigateListing={() => navigate('/colleges')}
                  onOpenCounseling={() => handleOpenCounseling()}
                  onSelectCollege={handleSelectCollege}
                />
              }
            />

            <Route
              path="/shortlist"
              element={
                <ShortlistPage
                  shortlistedIds={shortlistedIds}
                  onToggleShortlist={handleToggleShortlist}
                  onClearShortlist={() => setShortlistedIds([])}
                  onSelectCollege={handleSelectCollege}
                  onNavigateHome={() => navigate('/')}
                  onNavigateColleges={() => navigate('/colleges')}
                  onOpenCounseling={() => handleOpenCounseling()}
                  compareList={compareList}
                  onToggleCompare={handleToggleCompare}
                  onNavigateCompare={() => navigate('/compare')}
                />
              }
            />

            <Route
              path="/career-guide"
              element={
                <CareerGuidePage
                  onNavigateHome={() => navigate('/')}
                  onOpenCounseling={() => handleOpenCounseling()}
                  onNavigateColleges={(filter) => {
                    if (filter && filter.stream) {
                      setSelectedStream(filter.stream)
                    }
                    navigate('/colleges')
                  }}
                  onNavigateCourses={() => navigate('/courses')}
                  onNavigateExams={() => navigate('/exams')}
                  onSelectCollege={handleSelectCollege}
                />
              }
            />

            <Route
              path="/counseling"
              element={<CounselingPage onNavigateHome={() => navigate('/')} />}
            />

            <Route
              path="/blogs"
              element={
                <BlogListingPage
                  onNavigateHome={() => navigate('/')}
                  onNavigateDetail={(slug) => navigate(`/blogs/${slug}`)}
                  onOpenCounseling={handleOpenCounseling}
                />
              }
            />

            <Route
              path="/blogs/:slug"
              element={
                <BlogDetailPage
                  onNavigateHome={() => navigate('/')}
                  onNavigateListing={() => navigate('/blogs')}
                  onOpenCounseling={handleOpenCounseling}
                  onSelectCollege={handleSelectCollege}
                />
              }
            />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.main>
      </AnimatePresence>

      {/* Centralized Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenCounseling={handleOpenCounseling}
      />

      {/* Global Quick Counseling Lead Modal */}
      <CounselingModal
        isOpen={isCounselingModalOpen}
        context={counselingContext}
        onClose={() => {
          setIsCounselingModalOpen(false)
          setCounselingContext(null)
        }}
      />

      {/* Auto-Open Website Visit & Reload Guidance Popup */}
      <WelcomeGuidancePopup />

      {/* Floating Bottom-Right Compare Drawer */}
      {location.pathname !== '/compare' && (
        <CompareTray
          selectedColleges={compareList}
          onRemoveCollege={(id) =>
            setCompareList((prev) => prev.filter((item) => (item.id || item._id || item.slug) !== id))
          }
          onClearAll={() => setCompareList([])}
          onCompareNow={() => navigate('/compare')}
        />
      )}

      {/* Floating Center Heart Pop & Flight Animation on College Save */}
      <HeartSaveAnimation
        triggerKey={heartAnimTrigger}
        onComplete={() => setHeartAnimTrigger(0)}
      />

    </div>
  )
}

export default App