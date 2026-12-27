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
    <section className="py-14 sm:py-18 bg-white border-b border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Left-aligned Header + Right Segmented Switcher */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={fadeInUp}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#033C8D]">
              Built for Students &amp; Parents
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight mt-1">
              Everything You Need to Shortlist Smarter
            </h2>
          </div>

          {/* Segmented Switcher Tab with Smooth Gliding Pill */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/90 relative self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setTab('consultancy')}
              className={`relative z-10 px-5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'consultancy'
                  ? 'text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {activeTab === 'consultancy' && (
                <motion.div
                  layoutId="activeFeatureTabPill"
                  className="absolute inset-0 bg-[#033C8D] rounded-lg shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              For Students
            </button>
            <button
              type="button"
              onClick={() => setTab('college')}
              className={`relative z-10 px-5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'college'
                  ? 'text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {activeTab === 'college' && (
                <motion.div
                  layoutId="activeFeatureTabPill"
                  className="absolute inset-0 bg-[#033C8D] rounded-lg shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              Campus Insights
            </button>
          </div>
        </motion.div>

        {/* Clean 4-Column Numbered Architectural Strip (01–04) */}
        <div className="relative overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeTab}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-slate-200 rounded-2xl overflow-hidden bg-white"
            >
              {items.map((feat, idx) => {
                const Icon = feat.icon
                return (
                  <button
                    type="button"
                    key={feat.id}
                    onClick={() => handleAction(feat.action)}
                    className="text-left p-6 border-r border-b border-slate-200 hover:bg-slate-50/90 transition-colors cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-mono text-xs font-extrabold text-[#F59E0B] tracking-wider">
                          0{idx + 1}
                        </span>
                        <Icon className="h-5 w-5 text-slate-400 group-hover:text-[#033C8D] transition-colors" strokeWidth={1.8} />
                      </div>

                      <h3 className="text-base font-bold text-slate-950 group-hover:text-[#033C8D] transition-colors mb-1.5">
                        {feat.title}
                      </h3>

                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                        {feat.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#033C8D]">
                      <span>Explore</span>
                      <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                    </div>
                  </button>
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
