import React from 'react'
import { XCircle, CheckCircle2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { fadeInUp, cardVariant, staggerContainer } from '../utils/animations'

const comparisons = [
  {
    parameter: 'Placement Figures',
    conventionalTitle: 'Only Highest Package Highlighted',
    conventionalDesc: 'Many sites spotlight a single top offer while hiding what most students in the batch actually earn.',
    vidyascopeTitle: 'Average & Median Focus',
    vidyascopeDesc: 'We highlight realistic average and median packages alongside top recruiters so you can judge true ROI.',
  },
  {
    parameter: 'College Rankings',
    conventionalTitle: 'Paid & Sponsored Lists',
    conventionalDesc: 'Promotional lists often push paid colleges to the top without clearly showing official ranking data.',
    vidyascopeTitle: 'Clear Official Rankings',
    vidyascopeDesc: 'We display actual NIRF ranks, rank bands, and NAAC grades clearly—and hide them when not available.',
  },
  {
    parameter: 'Fee Details',
    conventionalTitle: 'Incomplete Tuition Numbers',
    conventionalDesc: 'Listing only first-year tuition makes it hard for families to plan the real total cost of a degree.',
    vidyascopeTitle: 'Complete Course & Hostel Costs',
    vidyascopeDesc: 'View program-length fees along with hostel, mess, and recurring charges so there are no surprises later.',
  },
  {
    parameter: 'Information Quality',
    conventionalTitle: 'Outdated & Unchecked Pages',
    conventionalDesc: 'Old brochures and copied pages often leave students with wrong admission dates and eligibility rules.',
    vidyascopeTitle: 'Reviewed Campus Profiles',
    vidyascopeDesc: 'College pages are checked and kept up to date with clear admission steps, exams accepted, and course lists.',
  },
]

const WhyVidyaScope = () => {
  return (
    <section className="bg-white border-b border-border-color py-16 sm:py-24 text-left overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={fadeInUp}
          className="max-w-3xl mb-12"
        >
          <span className="text-[11px] font-mono font-bold tracking-widest text-slate-500 uppercase">
            Why VidyaScope
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-slate-950 mt-1">
            Why Students &amp; Parents Trust VidyaScope
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 font-normal leading-relaxed">
            Choosing a college is one of the biggest decisions for any family. We focus on clear, honest details so you can compare campuses with confidence.
          </p>
        </motion.div>

        {/* Forensic Truth Ledger Table */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          variants={fadeInUp}
          className="border border-slate-300 rounded-2xl overflow-hidden bg-white shadow-sm"
        >
          
          {/* Table Header */}
          <div className="grid grid-cols-1 md:grid-cols-12 bg-slate-900 text-white text-xs font-mono font-bold uppercase tracking-wider py-4 px-6 border-b border-slate-800">
            <div className="md:col-span-3 text-slate-400">What Matters</div>
            <div className="md:col-span-4 text-rose-300 flex items-center gap-1.5 mt-2 md:mt-0">
              <XCircle className="h-4 w-4 text-rose-400" />
              <span>Typical College Portals</span>
            </div>
            <div className="md:col-span-5 text-emerald-300 flex items-center gap-1.5 mt-2 md:mt-0">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>The VidyaScope Way</span>
            </div>
          </div>

          {/* Table Body Rows */}
          <div className="divide-y divide-slate-200 text-xs">
            {comparisons.map((row, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                className="grid grid-cols-1 md:grid-cols-12 p-6 hover:bg-slate-50/70 transition-colors gap-4 items-start"
              >
                {/* Parameter Tag */}
                <div className="md:col-span-3">
                  <span className="font-serif text-sm font-bold text-slate-900 block">
                    {row.parameter}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                    0{idx + 1}
                  </span>
                </div>

                {/* Conventional Portals Practice */}
                <div className="md:col-span-4 p-4 rounded-xl bg-rose-50/50 border border-rose-100 space-y-1">
                  <p className="font-bold text-rose-950 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    <span>{row.conventionalTitle}</span>
                  </p>
                  <p className="text-slate-600 leading-relaxed font-normal">
                    {row.conventionalDesc}
                  </p>
                </div>

                {/* VidyaScope Standard */}
                <div className="md:col-span-5 p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-1">
                  <p className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                    <span>{row.vidyascopeTitle}</span>
                  </p>
                  <p className="text-slate-700 leading-relaxed font-normal">
                    {row.vidyascopeDesc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </motion.div>

      </div>
    </section>
  )
}

export default WhyVidyaScope
