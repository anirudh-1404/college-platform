import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  X,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  Compass,
  PhoneCall,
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

const HIGHLIGHTS = [
  {
    icon: GraduationCap,
    text: 'Compare real fees, cutoffs & NIRF ranks across 400+ Indian colleges',
  },
  {
    icon: Compass,
    text: 'Shortlist courses matched to your JEE, NEET, CUET, CAT or CLAT score',
  },
  {
    icon: PhoneCall,
    text: 'Free 1-on-1 call with an admission advisor — zero consultation fee',
  },
  {
    icon: ShieldCheck,
    text: 'No spam calls — we reach out only about the colleges you ask for',
  },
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

  // Open on every fresh website visit and page reload (after a brief smooth delay)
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
          transition={{ duration: 0.2 }}
          onClick={handleClose}
          data-lenis-prevent
          className="fixed inset-0 z-[110] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[780px] bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden my-auto"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close popup"
              className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Editorial Navy Panel (VidyaScope Brand Identity) */}
              <div className="md:col-span-5 bg-gradient-to-br from-[#061A3A] via-[#072659] to-[#033C8D] text-white p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden">
                <div className="pointer-events-none absolute -top-20 -right-16 w-48 h-48 rounded-full bg-[#F5C542]/10 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-16 w-44 h-44 rounded-full bg-sky-400/10 blur-2xl" />

                <div className="relative z-10 space-y-5">
                  <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-2.5 py-1.5 backdrop-blur-xs">
                    <img
                      src={logoImg}
                      alt="VidyaScope"
                      className="h-5 w-5 object-contain bg-white rounded-md p-0.5"
                    />
                    <span className="text-xs font-bold tracking-tight text-white">
                      VidyaScope Guidance Desk
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-serif text-xl sm:text-2xl font-bold leading-snug tracking-tight text-white">
                      Need help shortlisting the right college?
                    </h2>
                    <p className="text-xs text-blue-100/85 leading-relaxed">
                      Share your preferred course and state — our counselor will help you compare real fees, cutoffs, and admission dates.
                    </p>
                  </div>

                  <ul className="space-y-3 pt-1 hidden md:block">
                    {HIGHLIGHTS.map((item, idx) => {
                      const Icon = item.icon
                      return (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-blue-50/90 leading-relaxed">
                          <span className="mt-0.5 w-5 h-5 rounded-md bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-[#F5C542]">
                            <Icon className="h-3 w-3" />
                          </span>
                          <span>{item.text}</span>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                <div className="relative z-10 pt-5 mt-5 border-t border-white/15 hidden md:flex items-center justify-between text-[11px] text-blue-200/80">
                  <span>100% Free Counseling</span>
                  <span className="text-[#F5C542] font-semibold">2026–27 Admissions</span>
                </div>
              </div>

              {/* Right Clean Form Panel */}
              <div className="md:col-span-7 p-5 sm:p-7">
                {submitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-serif text-xl font-bold text-slate-950">
                        Request Received
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                        Thanks, <strong className="text-slate-900">{formData.name}</strong>. Our VidyaScope advisor will reach out shortly with tailored college options.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="mt-2 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#033C8D] hover:bg-[#022A66] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <span>Continue Exploring Colleges</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div className="pr-8">
                      <h3 className="text-base font-extrabold text-slate-950 tracking-tight">
                        Get Free Admission Guidance
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Fill in your details below — takes less than 30 seconds.
                      </p>
                    </div>

                    {error && (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter your full name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#033C8D]/20 focus:border-[#033C8D] transition-all"
                      />
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Phone Number <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/60 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#033C8D]/20 focus-within:border-[#033C8D] overflow-hidden transition-all">
                        <span className="px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-600 bg-slate-100/90 border-r border-slate-200 select-none">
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
                          className="w-full px-3 py-2.5 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#033C8D]/20 focus:border-[#033C8D] transition-all"
                      />
                    </div>

                    {/* Course Interest + State */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Course Interest
                        </label>
                        <input
                          type="text"
                          value={formData.courseInterest}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, courseInterest: e.target.value }))
                          }
                          placeholder="e.g. B.Tech CSE, MBA, MBBS"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#033C8D]/20 focus:border-[#033C8D] transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          State
                        </label>
                        <select
                          value={formData.state}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, state: e.target.value }))
                          }
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#033C8D]/20 focus:border-[#033C8D] transition-all cursor-pointer"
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

                    {/* Footer Buttons */}
                    <div className="pt-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleClose}
                        className="px-3 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                      >
                        Maybe later
                      </button>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#033C8D] hover:bg-[#022A66] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-sm hover:shadow transition-all cursor-pointer"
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
