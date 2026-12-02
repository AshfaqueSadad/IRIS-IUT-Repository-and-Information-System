import { useRef } from 'react'
import { FileText, Image as ImageIcon, RefreshCw, Trash2 } from 'lucide-react'
import { ACCEPTED_FILE_TYPES, formatFileSize } from '../../utils/fileValidation'

export default function FilePreview({ file, previewUrl, isPdf, onRemove, onReplace }) {
  const replaceInputRef = useRef(null)

  const handleReplaceChange = (e) => {
    const nextFile = e.target.files?.[0]
    // Reset value so re-selecting the same file works reliably
    e.target.value = ''
    if (nextFile) {
      onReplace(nextFile)
    }
  }

  const fileTypeLabel = file.type || (isPdf ? 'application/pdf' : 'Image file')

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
      {/* Preview Viewport */}
      <div className="rounded-lg border border-slate-200 bg-white p-3 flex items-center justify-center overflow-hidden">
        {isPdf ? (
          previewUrl ? (
            <object
              data={previewUrl}
              type="application/pdf"
              aria-label={`PDF preview of ${file.name}`}
              className="w-full h-64 sm:h-72 rounded"
            >
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-slate-600">
                <FileText className="w-12 h-12 text-emerald-700" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-800">
                  PDF preview is unavailable in this browser
                </p>
                <p className="text-xs text-slate-500">
                  Your PDF file is selected and ready to continue.
                </p>
              </div>
            </object>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-slate-600">
              <FileText className="w-12 h-12 text-emerald-700" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-800">{file.name}</p>
            </div>
          )
        ) : (
          <img
            src={previewUrl}
            alt={`Preview of ${file.name}`}
            className="max-h-64 sm:max-h-72 w-auto max-w-full object-contain rounded"
          />
        )}
      </div>

      {/* File Metadata & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
            {isPdf ? (
              <FileText className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ImageIcon className="w-4 h-4" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate" title={file.name}>
              {file.name}
            </p>
            <p className="text-xs text-slate-500">
              {formatFileSize(file.size)} · {fileTypeLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={replaceInputRef}
            type="file"
            accept={ACCEPTED_FILE_TYPES}
            onChange={handleReplaceChange}
            className="sr-only"
            aria-label="Replace selected notice file"
          />
          <button
            type="button"
            onClick={() => replaceInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Replace
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>
    </div>
  )
}

