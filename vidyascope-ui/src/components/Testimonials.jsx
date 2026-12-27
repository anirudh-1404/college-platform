import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { fadeInUp, cardVariant, staggerContainer } from '../utils/animations'

const Testimonials = () => {
  const [openIndex, setOpenIndex] = useState(0)

  const faqs = [
    {
      q: 'How does VidyaScope collect college cutoff ranks and placement data?',
      a: 'We gather data from official counseling authorities (JoSAA, JAC, MCC, State CETs), NIRF disclosures, and official college admission brochures.',
    },
    {
      q: 'What does the fee breakdown include?',
      a: 'Along with tuition fees for each program duration, we list hostel rent, mess charges, and one-time deposits whenever available so you can estimate your real total cost.',
    },
    {
      q: 'Are NIRF ranks and NAAC grades official?',
      a: 'Yes. We display official NIRF ranks, rank bands, and NAAC grades as published, and hide ranking badges for colleges that are not ranked.',
    },
    {
      q: 'How do I compare two or more colleges side-by-side?',
      a: 'Click "Compare" on any college card or open the Compare page from the top menu to compare up to 4 colleges across fees, placements, exams accepted, and facilities.',
    },
  ]

  return (
    <section className="py-14 sm:py-20 bg-[#F8FAFC] border-b border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Editorial Heading (4 Cols) */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeInUp}
            className="lg:col-span-4 lg:sticky lg:top-28 space-y-2.5"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-[#033C8D]">
              Support &amp; Clarity
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-snug">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Quick answers about how we list college fees, official rankings, and side-by-side comparisons.
            </p>
          </motion.div>

          {/* Right Crisp Bordered FAQ Accordion (8 Cols) */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
            variants={staggerContainer}
            className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200/80 overflow-hidden shadow-2xs"
          >
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index

              return (
                <motion.div key={index} variants={cardVariant}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    className="w-full px-5 sm:px-6 py-4.5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/70 transition-colors"
                  >
                    <span className="text-sm sm:text-[15px] font-bold text-slate-950">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 flex-shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-[#033C8D]' : 'text-slate-400'
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 pt-0.5 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Testimonials
