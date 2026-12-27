import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Share2, Check, Copy, X, Mail, Send, Globe } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const ShareBar = ({ title, text, url, compact = false, variant = 'button', className = '' }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const resolvedUrl =
    url || (typeof window !== 'undefined' ? window.location.href : 'https://vidyascope.com')
  const shareTitle = title || 'VidyaScope'
  const shareText = text || `Check out ${shareTitle} on VidyaScope:`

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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resolvedUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const el = document.createElement('textarea')
      el.value = resolvedUrl
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: resolvedUrl,
        })
        setIsOpen(false)
      } catch {
        // User cancelled native share sheet
      }
    }
  }

  const channels = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${resolvedUrl}`)}`,
      bg: 'bg-[#25D366] hover:bg-[#1EBE5D] text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M12.031 2C6.506 2 2.011 6.495 2.011 12.02c0 1.766.462 3.49 1.339 5.008L2 22l5.106-1.338a9.975 9.975 0 004.925 1.298h.004c5.524 0 10.02-4.496 10.02-10.02C22.055 6.495 17.555 2 12.031 2zm5.822 14.222c-.246.693-1.431 1.326-1.992 1.409-.511.076-1.158.108-1.869-.118-.431-.137-.985-.32-1.694-.626-2.98-1.287-4.927-4.293-5.076-4.492-.149-.199-1.212-1.613-1.212-3.077 0-1.464.767-2.183 1.039-2.481.272-.298.594-.372.792-.372.198 0 .396.002.569.01.183.009.428-.069.67.511.246.594.841 2.058.915 2.207.074.149.124.323.025.521-.099.198-.149.322-.297.496-.149.174-.312.388-.446.521-.149.149-.304.31-.13.608.173.298.771 1.272 1.656 2.061 1.138 1.014 2.097 1.329 2.395 1.478.297.149.471.124.644-.074.174-.199.743-.868.941-1.166.198-.298.396-.248.669-.149.272.099 1.734.818 2.031.967.297.149.495.223.569.347.075.124.075.718-.171 1.411z" />
        </svg>
      ),
    },
    {
      name: 'Telegram',
      href: `https://t.me/share/url?url=${encodeURIComponent(resolvedUrl)}&text=${encodeURIComponent(shareText)}`,
      bg: 'bg-sky-500 hover:bg-sky-600 text-white',
      icon: <Send className="h-5 w-5" />,
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(resolvedUrl)}`,
      bg: 'bg-slate-900 hover:bg-slate-800 text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(resolvedUrl)}`,
      bg: 'bg-[#0A66C2] hover:bg-[#004182] text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    {
      name: 'Email',
      href: `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(`${shareText}\n\n${resolvedUrl}`)}`,
      bg: 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200',
      icon: <Mail className="h-5 w-5" />,
    },
  ]

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const triggerButton =
    variant === 'icon-glass' ? (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setIsOpen(true)
        }}
        aria-label={`Share ${shareTitle}`}
        title="Share"
        className={`w-9 h-9 rounded-xl bg-slate-900/75 hover:bg-slate-900/95 text-white backdrop-blur-md border border-white/20 flex items-center justify-center shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer ${className}`}
      >
        <Share2 className="h-4 w-4" />
      </button>
    ) : variant === 'icon-light' ? (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setIsOpen(true)
        }}
        aria-label={`Share ${shareTitle}`}
        title="Share"
        className={`w-9 h-9 rounded-xl bg-white hover:bg-slate-50 text-slate-600 hover:text-[#033C8D] border border-slate-200 hover:border-[#033C8D]/40 flex items-center justify-center shadow-2xs transition-all active:scale-95 cursor-pointer shrink-0 ${className}`}
      >
        <Share2 className="h-4 w-4" />
      </button>
    ) : (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setIsOpen(true)
        }}
        aria-label={`Share ${shareTitle}`}
        className={`inline-flex items-center gap-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#033C8D] hover:border-[#033C8D]/40 font-semibold transition-all shadow-2xs cursor-pointer ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs'
        } ${className}`}
      >
        <Share2 className="h-3.5 w-3.5 shrink-0" />
        <span>Share</span>
      </button>
    )

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[100] bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setIsOpen(false)}
          data-lenis-prevent
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4 border-b border-slate-100">
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-slate-950">Share</h3>
                <p className="text-xs text-slate-500 truncate mt-0.5">{shareTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close share modal"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Social Channels */}
            <div className="p-5 space-y-5">
              <div className="grid grid-cols-5 gap-2.5">
                {channels.map((ch) => (
                  <a
                    key={ch.name}
                    href={ch.href}
                    target={ch.name === 'Email' ? '_self' : '_blank'}
                    rel="noopener noreferrer"
                    onClick={() => setIsOpen(false)}
                    className="flex flex-col items-center gap-1.5 group cursor-pointer"
                  >
                    <span
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 active:scale-95 ${ch.bg}`}
                    >
                      {ch.icon}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-600 group-hover:text-slate-900">
                      {ch.name}
                    </span>
                  </a>
                ))}
              </div>

              {/* Copy Link Input Row */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Page Link
                </label>
                <div className="flex items-center gap-2 p-1.5 pl-3 rounded-xl bg-slate-50 border border-slate-200">
                  <input
                    type="text"
                    readOnly
                    value={resolvedUrl}
                    onFocus={(e) => e.target.select()}
                    className="flex-1 min-w-0 bg-transparent text-xs text-slate-700 font-medium outline-none truncate"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                      copied
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#033C8D] hover:bg-[#022A66] text-white'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Native Device Share (if supported) */}
              {canNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Globe className="h-3.5 w-3.5 text-[#033C8D]" />
                  <span>More Share Options</span>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return (
    <>
      {triggerButton}
      {typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null}
    </>
  )
}

export default ShareBar
