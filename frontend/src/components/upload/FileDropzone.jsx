import { useRef, useState } from 'react'
import { AlertCircle, UploadCloud } from 'lucide-react'
import Button from '../ui/Button'
import { ACCEPTED_FILE_TYPES, MAX_UPLOAD_SIZE_MB } from '../../utils/fileValidation'

export default function FileDropzone({ onFileSelect, error }) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef(null)

  const handleDragEnter = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isDragging) {
      setIsDragging(true)
    }
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const droppedFile = e.dataTransfer?.files?.[0]
    if (droppedFile) {
      onFileSelect(droppedFile)
    }
  }

  const handleInputChange = (e) => {
    const chosenFile = e.target.files?.[0]
    e.target.value = ''
    if (chosenFile) {
      onFileSelect(chosenFile)
    }
  }

  return (
    <div className="space-y-3">
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-7 sm:p-9 text-center transition-colors duration-150 ${
          isDragging
            ? 'border-[#0071e3] bg-[#0071e3]/[0.06] dark:border-[#0a84ff] dark:bg-[#0a84ff]/10'
            : error
              ? 'border-[#ff3b30]/50 bg-[#ff3b30]/[0.04] dark:border-[#ff453a]/50 dark:bg-[#ff453a]/[0.06]'
              : 'border-black/15 dark:border-white/15 bg-[#f5f5f7] dark:bg-[#111113] hover:border-[#0071e3]/50 dark:hover:border-[#0a84ff]/50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_FILE_TYPES}
          onChange={handleInputChange}
          className="sr-only"
          aria-label="Choose a notice file to upload"
        />

        <div className="flex flex-col items-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isDragging
                ? 'bg-[#0071e3]/15 text-[#0071e3] dark:bg-[#0a84ff]/20 dark:text-[#0a84ff]'
                : 'bg-white dark:bg-[#1c1c1e] text-[#0071e3] dark:text-[#0a84ff] border border-black/[0.08] dark:border-white/[0.1] shadow-xs'
            }`}
          >
            <UploadCloud className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
          </div>

          <div className="space-y-1">
            <p className="text-[14px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              {isDragging ? 'Drop your notice file here' : 'Drag and drop your notice file'}
            </p>
            <p className="text-[12px] text-[#6e6e73] dark:text-[#98989d]">
              or select a PDF or photo from your device
            </p>
          </div>

          <Button variant="primary" size="sm" onClick={() => inputRef.current?.click()}>
            Browse Files
          </Button>

          <p className="text-[11px] text-[#86868b] dark:text-[#8e8e93] tabular-nums">
            PDF, JPG, JPEG, PNG · Up to {MAX_UPLOAD_SIZE_MB} MB
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#ff3b30]/25 dark:border-[#ff453a]/30 bg-[#ff3b30]/10 dark:bg-[#ff453a]/15 px-3.5 py-2.5 text-xs text-[#c91c13] dark:text-[#ff6961]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
