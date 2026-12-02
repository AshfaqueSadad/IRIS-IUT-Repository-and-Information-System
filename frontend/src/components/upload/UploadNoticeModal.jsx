import { useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import Button from '../ui/Button'
import FileDropzone from './FileDropzone'
import FilePreview from './FilePreview'
import { validateNoticeFile } from '../../utils/fileValidation'

export default function UploadNoticeModal({ isOpen, onClose }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [isPdf, setIsPdf] = useState(false)
  const [error, setError] = useState('')
  const [isReadyConfirmed, setIsReadyConfirmed] = useState(false)

  const modalRef = useRef(null)
  const closeButtonRef = useRef(null)
  const previousFocusRef = useRef(null)

  const previewUrl = useMemo(() => {
    if (!selectedFile) return ''
    return URL.createObjectURL(selectedFile)
  }, [selectedFile])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  useEffect(() => {
    if (!isOpen) return undefined

    previousFocusRef.current = document.activeElement
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus()
    }, 0)

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        if (focusable.length === 0) return

        const first = focusable[0]
        const last = focusable[focusable.length - 1]

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = originalOverflow
      document.removeEventListener('keydown', handleKeyDown)
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus()
      }
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleFileSelect = (file) => {
    setIsReadyConfirmed(false)
    const result = validateNoticeFile(file)

    if (!result.valid) {
      setSelectedFile(null)
      setIsPdf(false)
      setError(result.error)
      return
    }

    setError('')
    setIsPdf(result.isPdf)
    setSelectedFile(file)
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setIsPdf(false)
    setError('')
    setIsReadyConfirmed(false)
  }

  const handleContinue = () => {
    if (!selectedFile) return
    setIsReadyConfirmed(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 dark:bg-black/70 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-modal-title"
        aria-describedby="upload-modal-description"
        className="iris-modal-panel w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1c1c1e] shadow-[0_20px_60px_rgba(0,0,0,0.22)] border border-black/[0.08] dark:border-white/[0.12] flex flex-col"
      >
        {/* Sheet Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-black/[0.07] dark:border-white/[0.09]">
          <div className="space-y-0.5">
            <h2 id="upload-modal-title" className="text-[17px] font-semibold tracking-[-0.012em] text-[#1d1d1f] dark:text-[#f5f5f7] text-balance">
              Upload Notice
            </h2>
            <p id="upload-modal-description" className="text-[12px] text-[#6e6e73] dark:text-[#98989d] text-pretty">
              Select a PDF circular or notice photo to preview before processing.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close upload modal"
            className="p-1.5 rounded-full text-[#86868b] hover:text-[#1d1d1f] hover:bg-black/[0.06] dark:hover:text-[#f5f5f7] dark:hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Sheet Body */}
        <div className="p-5 space-y-4">
          {selectedFile ? (
            <FilePreview
              file={selectedFile}
              previewUrl={previewUrl}
              isPdf={isPdf}
              onRemove={handleRemoveFile}
              onReplace={handleFileSelect}
            />
          ) : (
            <FileDropzone onFileSelect={handleFileSelect} error={error} />
          )}

          {isReadyConfirmed && selectedFile && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-[#28cd41]/30 dark:border-[#30d158]/30 bg-[#28cd41]/10 dark:bg-[#30d158]/15 px-3.5 py-3 text-xs text-[#187d29] dark:text-[#63e284]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p className="font-semibold">File ready for the next stage</p>
                <p className="mt-0.5 text-pretty opacity-90">
                  &ldquo;{selectedFile.name}&rdquo; passed local validation. Backend OCR and metadata extraction will be connected in Week 7+.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sheet Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-black/[0.07] dark:border-white/[0.09] bg-[#fafafa] dark:bg-[#161618] rounded-b-2xl">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!selectedFile}
            onClick={handleContinue}
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  )
}
