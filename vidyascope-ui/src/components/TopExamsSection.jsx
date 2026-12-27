import React, { useState, useEffect, useMemo } from 'react'
import { FileText, ArrowRight, BookOpen } from 'lucide-react'
import { motion } from 'framer-motion'
import { publicApi } from '../api/publicApi'
import { fadeInUp, staggerContainer, cardVariant } from '../utils/animations'

const categoryLabels = {
  engineering: 'Engineering (B.Tech)',
  management: 'Management (MBA)',
  medical: 'Medical (NEET)',
  law: 'Law (CLAT)',
  design: 'Design & Architecture',
  'applied-sciences': 'Sciences & Humanities',
}

const TopExamsSection = ({ onNavigateExams }) => {
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  // Fetch live exams from backend database
  useEffect(() => {
    const fetchLiveExams = async () => {
      setLoading(true)
      try {
        const data = await publicApi.getExams()
        setExams(data || [])
      } catch (err) {
        console.error('Failed to fetch live exams for homepage:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchLiveExams()
  }, [])

  // Dynamically derive unique categories from live exams entered by admin
  const dynamicCategories = useMemo(() => {
    if (!exams || exams.length === 0) return []
    const uniqueRaw = Array.from(new Set(exams.map((e) => e.category).filter(Boolean)))
    if (uniqueRaw.length === 0) return []

    return [
      { id: 'all', label: 'All Exams' },
      ...uniqueRaw.map((cat) => ({
        id: cat,
        label: categoryLabels[cat.toLowerCase()] || cat.charAt(0).toUpperCase() + cat.slice(1),
      })),
    ]
  }, [exams])

  // Filter exams based on active dynamic tab
  const displayedExams = useMemo(() => {
    if (activeTab === 'all') return exams.slice(0, 6)
    return exams.filter((e) => e.category === activeTab).slice(0, 6)
  }, [exams, activeTab])

  // Colors for icon badges
  const badgeColors = [
    'bg-blue-100 text-blue-700',
    'bg-amber-100 text-amber-700',
    'bg-emerald-100 text-emerald-700',
    'bg-purple-100 text-purple-700',
    'bg-rose-100 text-rose-700',
    'bg-indigo-100 text-indigo-700',
  ]

  return (
    <section className="py-14 sm:py-18 bg-[#F8FAFC] border-b border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Left-Aligned Header + Dynamic Filter Pills */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={fadeInUp}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#033C8D]">
              Entrance Exams
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight mt-1">
              Top Entrance Exams
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
              Check exam dates, eligibility, syllabus highlights, and colleges accepting each score.
            </p>
          </div>

          {dynamicCategories.length > 1 && (
            <div className="inline-flex flex-wrap gap-1.5">
              {dynamicCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveTab(cat.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    activeTab === cat.id
                      ? 'bg-[#033C8D] text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-[#033C8D]/40 hover:text-slate-900'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Crisp Navy-Badge Exam Cards Grid */}
        {displayedExams.length > 0 ? (
          <motion.div
            key={activeTab}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-left mb-9"
          >
            {displayedExams.map((exam) => {
              const shortTag = exam.shortName || (exam.name || 'EXAM').split(' ').slice(0, 2).join(' ')
              return (
                <motion.div
                  key={exam.id || exam.slug}
                  variants={cardVariant}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  onClick={onNavigateExams}
                  className="bg-white border border-slate-200/95 hover:border-[#033C8D]/45 rounded-2xl p-5 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_30px_-12px_rgba(3,60,141,0.16)] transition-all flex flex-col justify-between group cursor-pointer"
                >
                  <div className="space-y-3">
                    {/* Deep Navy Acronym Badge + Level/Mode */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-lg bg-[#061A3A] text-white text-xs font-extrabold tracking-wide truncate max-w-[65%]">
                        {shortTag}
                      </span>
                      <span className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-md shrink-0">
                        {exam.level || exam.examMode || exam.mode || 'National'}
                      </span>
                    </div>

                    {/* Exam Title & Conducting Body */}
                    <div>
                      <h3 className="text-base font-bold text-slate-950 group-hover:text-[#033C8D] transition-colors leading-snug line-clamp-1">
                        {exam.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
                        {[exam.conductingBody, exam.mode || exam.examMode, exam.examDates].filter(Boolean).join(' • ') || 'National Entrance Examination'}
                      </p>
                    </div>

                    {/* Eligibility / Overview */}
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {exam.overview || exam.description || exam.eligibility || 'Check exam dates, eligibility criteria, and participating colleges.'}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-3.5 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500 truncate max-w-[60%]">
                      {exam.eligibility ? exam.eligibility.slice(0, 32) : 'Syllabus & Cutoffs'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-extrabold text-[#033C8D]">
                      <span>Details</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        ) : (
          <div className="p-12 mb-8 bg-white rounded-2xl border border-slate-200 max-w-xl mx-auto text-center space-y-2.5">
            <BookOpen className="h-8 w-8 text-slate-400 mx-auto" />
            <h4 className="text-base font-bold text-slate-800">
              {loading ? 'Loading Entrance Exams...' : 'No Entrance Exams Published Yet'}
            </h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {loading ? 'Fetching exam schedules...' : 'Entrance exam guides and schedules will appear here soon.'}
            </p>
          </div>
        )}

        {/* All Exams CTA */}
        <div className="text-center">
          <button
            type="button"
            onClick={onNavigateExams}
            className="px-6 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-[#033C8D] hover:text-[#033C8D] text-xs font-bold text-slate-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <span>Explore All Entrance Exams</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

      </div>
    </section>
  )
}

export default TopExamsSection
