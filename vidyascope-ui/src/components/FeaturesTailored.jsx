import React, { useState } from 'react'
import {
  Compass,
  GitCompareArrows,
  ShieldCheck,
  Headphones,
  Award,
  TrendingUp,
  Building2,
  UserCheck,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { fadeInUp } from '../utils/animations'

const featuresData = {
  consultancy: [
    {
      id: 'c1',
      title: 'Find Colleges',
      description: 'Browse colleges across India with clear cutoffs, courses, NAAC grades, and placement records.',
      icon: Compass,
      iconColor: 'bg-blue-50 text-[#033C8D] border border-blue-100',
      action: 'listing',
    },
    {
      id: 'c2',
      title: 'Compare Colleges',
      description: 'Put up to 4 colleges side-by-side to compare fees, average packages, and campus facilities.',
      icon: GitCompareArrows,
      iconColor: 'bg-amber-50 text-amber-600 border border-amber-100',
      action: 'compare',
    },
    {
      id: 'c3',
      title: 'Clear Fee Breakdown',
      description: 'See full program costs upfront—including tuition, hostel, mess charges, and scholarships.',
      icon: ShieldCheck,
      iconColor: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
      action: 'listing',
    },
    {
      id: 'c4',
      title: 'Free Counseling',
      description: 'Talk 1-on-1 with our admission counselors for help with shortlisting, cutoffs, and applications.',
      icon: Headphones,
      iconColor: 'bg-purple-50 text-purple-600 border border-purple-100',
      action: 'counseling',
    },
  ],
  college: [
    {
      id: 'cl1',
      title: 'Official Rankings & Grades',
      description: 'Check NIRF ranks, NAAC grades, and UGC/AICTE approvals in one place without guesswork.',
      icon: Award,
      iconColor: 'bg-blue-50 text-[#033C8D] border border-blue-100',
      action: 'listing',
    },
    {
      id: 'cl2',
      title: 'Real Placement Insights',
      description: 'Focus on average and median packages alongside top recruiters, not just headline numbers.',
      icon: TrendingUp,
      iconColor: 'bg-amber-50 text-amber-600 border border-amber-100',
      action: 'compare',
    },
    {
      id: 'cl3',
      title: 'Hostel & Campus Life',
      description: 'Review hostel availability, mess options, campus area, and student facilities before you apply.',
      icon: Building2,
      iconColor: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
      action: 'listing',
    },
    {
      id: 'cl4',
      title: 'Admission Support',
      description: 'Stay on top of counseling rounds, entrance exam dates, and application deadlines.',
      icon: UserCheck,
      iconColor: 'bg-purple-50 text-purple-600 border border-purple-100',
      action: 'counseling',
    },
  ],
}

// Smooth horizontal directional slide animation variants
const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 90 : -90,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction) => ({
    x: direction > 0 ? -90 : 90,
    opacity: 0,
    transition: {
      duration: 0.25,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
}

const FeaturesTailored = ({ onNavigateListing, onNavigateCompare, onOpenCounseling }) => {
  // Track active tab and transition direction: 1 for right, -1 for left
  const [[activeTab, direction], setActiveTabState] = useState(['consultancy', 0])

  const setTab = (newTab) => {
    if (newTab === activeTab) return
    const dir = newTab === 'college' ? 1 : -1
    setActiveTabState([newTab, dir])
  }

  const handleAction = (action) => {
    if (action === 'listing' && onNavigateListing) onNavigateListing()
    if (action === 'compare' && onNavigateCompare) onNavigateCompare()
    if (action === 'counseling' && onOpenCounseling) onOpenCounseling()
  }

  const items = featuresData[activeTab]

  return (
    <section className="py-16 sm:py-20 bg-white border-b border-slate-100 text-center overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={fadeInUp}
          className="space-y-2 mb-8"
        >
          <span className="text-brand-primary text-xs font-bold tracking-wider uppercase inline-flex items-center gap-1">
            <span>&gt;&gt;</span>
            <span>Features</span>
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#111827]">
            Features Tailored for Your Success
          </h2>
        </motion.div>

        {/* Segmented Switcher Tab with Smooth Floating Pill */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="inline-flex p-1 bg-slate-100 rounded-full border border-slate-200/80 mb-12 relative shadow-2xs"
        >
          <button
            type="button"
            onClick={() => setTab('consultancy')}
            className={`relative z-10 px-6 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeTab === 'consultancy'
                ? 'text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {activeTab === 'consultancy' && (
              <motion.div
                layoutId="activeFeatureTabPill"
                className="absolute inset-0 bg-brand-primary rounded-full shadow-sm -z-10"
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />
            )}
            Consultancy
          </button>
          <button
            type="button"
            onClick={() => setTab('college')}
            className={`relative z-10 px-6 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeTab === 'college'
                ? 'text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {activeTab === 'college' && (
              <motion.div
                layoutId="activeFeatureTabPill"
                className="absolute inset-0 bg-brand-primary rounded-full shadow-sm -z-10"
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />
            )}
            College
          </button>
        </motion.div>

        {/* 4 Clean Columns Grid with Horizontal Directional Slide (No Read More buttons) */}
        <div className="relative overflow-hidden min-h-[220px] pt-4 pb-6 px-4 -mt-4 -mb-6 -mx-4">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeTab}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center"
            >
              {items.map((feat) => {
                const Icon = feat.icon
                return (
                  <motion.div
                    key={feat.id}
                    whileHover={{ y: -6, scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                    onClick={() => handleAction(feat.action)}
                    className="flex flex-col items-center p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-brand-primary/40 shadow-sm hover:shadow-card-hover select-none cursor-pointer group transition-all"
                  >
                    {/* Clean Feature Icon with interactive pulse */}
                    <div className={`w-14 h-14 rounded-2xl ${feat.iconColor} flex items-center justify-center mb-4 shadow-xs group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="h-7 w-7" />
                    </div>

                    {/* Title */}
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-brand-primary transition-colors mb-2">
                      {feat.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      {feat.description}
                    </p>
                  </motion.div>
                )
              })}
            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </section>
  )
}

export default FeaturesTailored
