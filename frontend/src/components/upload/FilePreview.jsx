import { useRef } from 'react'
import { FileText, Image as ImageIcon, RefreshCw, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import { ACCEPTED_FILE_TYPES, formatFileSize } from '../../utils/fileValidation'

export default function FilePreview({ file, previewUrl, isPdf, onRemove, onReplace }) {
  const replaceInputRef = useRef(null)

  const handleReplaceChange = (e) => {
    const nextFile = e.target.files?.[0]
    e.target.value = ''
    if (nextFile) {
      onReplace(nextFile)
    }
  }

  const fileTypeLabel = file.type || (isPdf ? 'application/pdf' : 'Image file')

  return (
    <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-[#f5f5f7] dark:bg-[#111113] p-4 space-y-4">
      {/* Preview Viewport */}
      <div className="rounded-xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#1c1c1e] p-3 flex items-center justify-center overflow-hidden">
        {isPdf ? (
          previewUrl ? (
            <object
              data={previewUrl}
              type="application/pdf"
              aria-label={`PDF preview of ${file.name}`}
              className="w-full h-64 sm:h-72 rounded-lg"
            >
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-[#6e6e73] dark:text-[#98989d]">
                <FileText className="w-12 h-12 text-[#0071e3] dark:text-[#0a84ff]" strokeWidth={1.75} aria-hidden="true" />
                <p className="text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                  PDF preview is unavailable in this browser
                </p>
                <p className="text-xs">
                  Your PDF file is selected and ready to continue.
                </p>
              </div>
            </object>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-[#6e6e73] dark:text-[#98989d]">
              <FileText className="w-12 h-12 text-[#0071e3] dark:text-[#0a84ff]" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">{file.name}</p>
            </div>
          )
        ) : (
          <img
            src={previewUrl}
            alt={`Preview of ${file.name}`}
            className="max-h-64 sm:max-h-72 w-auto max-w-full object-contain rounded-lg"
          />
        )}
      </div>

      {/* File Metadata & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-0.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#0071e3]/12 dark:bg-[#0a84ff]/20 text-[#0071e3] dark:text-[#0a84ff] flex items-center justify-center shrink-0">
            {isPdf ? (
              <FileText className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ImageIcon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] truncate" title={file.name}>
              {file.name}
            </p>
            <p className="text-[11px] text-[#6e6e73] dark:text-[#98989d] tabular-nums">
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
          <Button
            variant="secondary"
            size="sm"
            onClick={() => replaceInputRef.current?.click()}
          >
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            Replace
          </Button>
          <Button variant="danger" size="sm" onClick={onRemove}>
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            Remove
          </Button>
        </div>
      </div>
    </div>
  )
}
