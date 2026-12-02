import { useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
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

  // Revoke object URL when replaced, removed, or when the modal unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  // Prevent background scrolling, manage focus, and handle Escape / Tab trapping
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[1px] p-4"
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
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl border border-slate-200 flex flex-col"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div className="space-y-1">
            <h2 id="upload-modal-title" className="text-lg font-bold text-slate-900">
              Upload Notice
            </h2>
            <p id="upload-modal-description" className="text-xs text-slate-600">
              Select a PDF circular or notice image (JPG, JPEG, PNG) to preview before processing.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close upload modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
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
              className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-900"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">File ready for the next stage</p>
                <p className="text-emerald-800 mt-0.5">
                  &ldquo;{selectedFile.name}&rdquo; passed local validation. Backend OCR and metadata extraction will be connected in Week 7+.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-4 border-t border-slate-200 bg-slate-50 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedFile}
            onClick={handleContinue}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
              selectedFile
                ? 'bg-emerald-800 text-white hover:bg-emerald-900 cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}
