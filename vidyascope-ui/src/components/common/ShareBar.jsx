import React, { useState } from 'react'
import { Share2, Check, Copy } from 'lucide-react'

const ShareBar = ({ title, text, url, compact = false }) => {
  const [copied, setCopied] = useState(false)

  const resolvedUrl =
    url || (typeof window !== 'undefined' ? window.location.href : 'https://vidyascope.com')
  const shareText = text || `Check out ${title || 'this page'} on VidyaScope:`
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${resolvedUrl}`)}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resolvedUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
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

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors shadow-2xs ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        }`}
      >
        <Share2 className="h-3.5 w-3.5 shrink-0" />
        <span>Share on WhatsApp</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex items-center gap-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#033C8D] font-semibold transition-colors cursor-pointer ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        }`}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span className="text-emerald-700 font-bold">Copied!</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 shrink-0" />
            <span>Copy Link</span>
          </>
        )}
      </button>
    </div>
  )
}

export default ShareBar
