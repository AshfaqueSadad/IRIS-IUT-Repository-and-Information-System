import { useState } from 'react'
import { Check, Copy, Download, Share2 } from 'lucide-react'
import Button from '../ui/Button'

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
      showTemporaryFeedback('Link copied to clipboard.')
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
      showTemporaryFeedback('Download started.')
    } catch {
      showTemporaryFeedback('Failed to download the original document.')
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={handleDownload}
          disabled={!hasFile}
          aria-label="Download original document"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
          Download
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleCopyLink}
          aria-label="Copy notice link"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#187d29] dark:text-[#63e284]" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Copy className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
          )}
          {copied ? 'Copied' : 'Copy Link'}
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleShare}
          aria-label="Share notice"
        >
          <Share2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
          Share
        </Button>
      </div>

      <div aria-live="polite" className="min-h-4 text-[11px] text-[#0071e3] dark:text-[#0a84ff] font-medium">
        {feedback}
      </div>
    </div>
  )
}
