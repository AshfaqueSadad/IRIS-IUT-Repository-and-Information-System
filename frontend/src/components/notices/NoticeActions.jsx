import { useState } from 'react'
import { Check, Copy, Download, Share2 } from 'lucide-react'

export default function NoticeActions({ notice }) {
  const [feedback, setFeedback] = useState('')
  const [copied, setCopied] = useState(false)

  const shareUrl = window.location.href
  const hasFile = Boolean(notice?.file_url)

  const showTemporaryFeedback = (message) => {
    setFeedback(message)
    window.setTimeout(() => {
      setFeedback('')
    }, 3000)
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      showTemporaryFeedback('Notice link copied to clipboard.')
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      showTemporaryFeedback('Could not copy link automatically. Please copy the URL from the address bar.')
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: notice.title,
          text: `${notice.title} (${notice.department})`,
          url: shareUrl,
        })
        showTemporaryFeedback('Notice shared.')
        return
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }
    await handleCopyLink()
  }

  const handleDownload = async () => {
    if (!hasFile) {
      showTemporaryFeedback('Original document file is unavailable for download.')
      return
    }

    try {
      const link = document.createElement('a')
      link.href = notice.file_url
      const ext = notice.file_type === 'image/png' ? 'png' : notice.file_type === 'image/jpeg' ? 'jpg' : 'pdf'
      link.download = `${notice.id || 'iris-notice'}.${ext}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      showTemporaryFeedback('Document download started.')
    } catch {
      showTemporaryFeedback('Failed to download the original document.')
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!hasFile}
          aria-label="Download original document"
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
            hasFile
              ? 'bg-emerald-800 text-white hover:bg-emerald-900 cursor-pointer'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          aria-label="Copy notice link"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4" aria-hidden="true" />
          )}
          {copied ? 'Copied' : 'Copy Link'}
        </button>

        <button
          type="button"
          onClick={handleShare}
          aria-label="Share notice"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
        >
          <Share2 className="w-4 h-4" aria-hidden="true" />
          Share
        </button>
      </div>

      <div aria-live="polite" className="min-h-4 text-xs text-emerald-800 font-medium">
        {feedback}
      </div>
    </div>
  )
}

