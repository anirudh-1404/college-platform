import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  X,
  CheckCircle2,
  Check,
  Loader2,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { publicApi } from '../api/publicApi'
import logoImg from '../assets/logo.png'

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi NCR',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

const BENEFITS = [
  'Real course fees, hostel costs & NIRF ranks',
  'Shortlist matched to your entrance exam score',
  '400+ verified Indian universities & colleges',
  'Free callback — zero spam or hidden charges',
]

const WelcomeGuidancePopup = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    courseInterest: '',
    state: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Open on every fresh website visit and page reload
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsOpen(true)
    }, 900)
    return () => clearTimeout(timer)
  }, [])

  // Lock background scroll (including Lenis) and allow Escape to close
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    window.__lenis?.stop?.()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.__lenis?.start?.()
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  const handleClose = () => {
    setIsOpen(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const cleanName = formData.name.trim()
    const cleanPhone = formData.phone.replace(/\D/g, '')
    const cleanEmail = formData.email.trim()
    const cleanCourse = formData.courseInterest.trim()

    if (!cleanName) {
      setError('Please enter your full name.')
      return
    }
    if (cleanPhone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    setSubmitting(true)
    try {
      const currentPath =
        typeof window !== 'undefined' ? window.location.pathname : '/'

      const res = await publicApi.submitInquiry({
        name: cleanName,
        phone: `+91 ${cleanPhone}`,
        email: cleanEmail,
        stream: cleanCourse || 'General',
        preferredLocation: formData.state || 'Not Specified',
        source: 'welcome_popup',
        notes: [
          cleanCourse ? `Course Interest: ${cleanCourse}` : null,
          formData.state ? `State: ${formData.state}` : null,
          `Submitted from: ${currentPath}`,
        ]
          .filter(Boolean)
          .join(' | '),
      })

      if (res && res.success) {
        setSubmitted(true)
      } else {
        setError(res?.message || 'Could not submit right now. Please try again.')
      }
    } catch {
      setError('Network issue while submitting. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={handleClose}
          data-lenis-prevent
          className="fixed inset-0 z-[110] bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[740px] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close popup"
              className="absolute top-4 right-4 z-20 w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Editorial Panel — Crisp Light Slate (No Dark Gradient / No Blur Orbs) */}
              <div className="md:col-span-5 bg-[#F4F7FC] border-b md:border-b-0 md:border-r border-slate-200/90 p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  {/* Brand Mark */}
                  <div className="flex items-center gap-2">
                    <img
                      src={logoImg}
                      alt="VidyaScope"
                      className="h-7 w-7 object-contain"
                    />
                    <span className="text-sm font-extrabold tracking-tight text-[#033C8D]">
                      VidyaScope
                    </span>
                  </div>

                  {/* Clean Editorial Copy */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#033C8D]">
                      2026–27 Admissions
                    </p>
                    <h2 className="font-serif text-xl sm:text-[22px] font-bold text-slate-950 leading-snug tracking-tight">
                      Confused between colleges?
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Talk to a VidyaScope counselor for clear fee structures, cutoffs, and admission dates.
                    </p>
                  </div>

                  {/* Compact Clean Checklist */}
                  <ul className="space-y-2.5 pt-2 border-t border-slate-200/80 hidden md:block">
                    {BENEFITS.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs text-slate-700 leading-snug"
                      >
                        <span className="mt-0.5 w-4 h-4 rounded-full bg-[#033C8D]/10 text-[#033C8D] flex items-center justify-center shrink-0">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Subtle Bottom Note */}
                <div className="hidden md:flex items-center justify-between pt-4 border-t border-slate-200/80 text-[11px] font-semibold text-slate-500">
                  <span>100% Free Guidance</span>
                  <span className="text-slate-700">Mon–Sat</span>
                </div>
              </div>

              {/* Right Clean Form Panel — Equal Balanced Padding */}
              <div className="md:col-span-7 p-6 flex flex-col justify-center">
                {submitted ? (
                  <div className="py-8 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-serif text-xl font-bold text-slate-950">
                        Request Received
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 max-w-xs mx-auto leading-relaxed">
                        Thanks, <strong className="text-slate-900">{formData.name}</strong>. Our advisor will reach out shortly with tailored college options.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#033C8D] hover:bg-[#022A66] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <span>Continue Exploring</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="pr-8 pb-1">
                      <h3 className="text-[15px] font-extrabold text-slate-950 tracking-tight">
                        Request a Free Callback
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Takes less than 30 seconds.
                      </p>
                    </div>

                    {error && (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter your full name"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#033C8D]/15 focus:border-[#033C8D] transition-all"
                      />
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone Number <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-[#033C8D]/15 focus-within:border-[#033C8D] overflow-hidden transition-all">
                        <span className="px-3 py-2 text-xs sm:text-sm font-semibold text-slate-600 bg-slate-50 border-r border-slate-200 select-none">
                          +91
                        </span>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                            }))
                          }
                          placeholder="10-digit mobile number"
                          className="w-full px-3 py-2 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#033C8D]/15 focus:border-[#033C8D] transition-all"
                      />
                    </div>

                    {/* Course Interest + State */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Course Interest
                        </label>
                        <input
                          type="text"
                          value={formData.courseInterest}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, courseInterest: e.target.value }))
                          }
                          placeholder="e.g. B.Tech, MBA, MBBS"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#033C8D]/15 focus:border-[#033C8D] transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          State
                        </label>
                        <select
                          value={formData.state}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, state: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#033C8D]/15 focus:border-[#033C8D] transition-all cursor-pointer"
                        >
                          <option value="">Select state</option>
                          {INDIAN_STATES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Footer Buttons — Tight Equal Spacing */}
                    <div className="pt-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleClose}
                        className="px-2 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                      >
                        Maybe later
                      </button>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#033C8D] hover:bg-[#022A66] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <span>Get Free Guidance</span>
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null
}

export default WelcomeGuidancePopup
