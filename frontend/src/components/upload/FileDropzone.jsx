import { useRef, useState } from 'react'
import { AlertCircle, UploadCloud } from 'lucide-react'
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
    // Reset value so the user can re-select the same file after removal/error
    e.target.value = ''
    if (chosenFile) {
      onFileSelect(chosenFile)
    }
  }

  const handleBrowseClick = () => {
    inputRef.current?.click()
  }

  return (
    <div className="space-y-3">
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
          isDragging
            ? 'border-emerald-600 bg-emerald-50/80'
            : error
              ? 'border-red-300 bg-red-50/40'
              : 'border-slate-300 bg-slate-50/60 hover:border-emerald-400 hover:bg-emerald-50/30'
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
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isDragging
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}
          >
            <UploadCloud className="w-6 h-6" aria-hidden="true" />
          </div>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900">
              {isDragging ? 'Drop your notice file here' : 'Drag and drop your notice file here'}
            </p>
            <p className="text-xs text-slate-500">
              or click below to browse from your device
            </p>
          </div>

          <button
            type="button"
            onClick={handleBrowseClick}
            className="inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 transition-colors cursor-pointer"
          >
            Browse Files
          </button>

          <p className="text-[11px] text-slate-500">
            Supported formats: PDF, JPG, JPEG, PNG · Max size: {MAX_UPLOAD_SIZE_MB} MB
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}

