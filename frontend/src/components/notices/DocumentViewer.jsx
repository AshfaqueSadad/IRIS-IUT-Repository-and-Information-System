import { useState } from 'react'
import {
  AlertCircle,
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

const MIN_ZOOM = 50
const MAX_ZOOM = 200
const ZOOM_STEP = 25

export default function DocumentViewer({ notice }) {
  const [zoom, setZoom] = useState(100)
  const [fitMode, setFitMode] = useState(true)
  const [previewError, setPreviewError] = useState(false)

  const fileUrl = notice?.file_url
  const fileType = (notice?.file_type || '').toLowerCase()
  const isPdf =
    fileType === 'application/pdf' ||
    (typeof fileUrl === 'string' && fileUrl.toLowerCase().endsWith('.pdf'))

  const handleZoomIn = () => {
    setFitMode(false)
    setZoom((prev) => Math.min(MAX_ZOOM, prev + ZOOM_STEP))
  }

  const handleZoomOut = () => {
    setFitMode(false)
    setZoom((prev) => Math.max(MIN_ZOOM, prev - ZOOM_STEP))
  }

  const handleFitScreen = () => {
    setFitMode(true)
    setZoom(100)
  }

  return (
    <section
      aria-label="Document viewer"
      className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col"
    >
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <FileText className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          <span>{isPdf ? 'PDF Document' : 'Image Document'}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={!fileUrl || (!fitMode && zoom <= MIN_ZOOM)}
            aria-label="Zoom out"
            className="p-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" aria-hidden="true" />
          </button>

          <span className="px-2 text-xs font-medium text-slate-600 min-w-12 text-center">
            {fitMode ? 'Fit' : `${zoom}%`}
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={!fileUrl || (!fitMode && zoom >= MAX_ZOOM)}
            aria-label="Zoom in"
            className="p-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleFitScreen}
            disabled={!fileUrl}
            aria-label="Fit document to screen"
            className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer ${
              fitMode
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            Fit
          </button>

          {fileUrl && (
            <a
              href={fileUrl}
              download
              aria-label="Download original document from viewer toolbar"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Original</span>
            </a>
          )}
        </div>
      </div>

      {/* Main Viewer Area */}
      {!fileUrl || previewError ? (
        <div className="p-10 text-center space-y-3 bg-slate-50/70">
          <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-slate-900">
            Original document unavailable
          </h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            The document file for this notice could not be loaded or has not been attached yet. Available metadata is still shown in the details panel.
          </p>
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${isPdf ? 'lg:grid-cols-[180px_1fr]' : ''}`}>
          {/* PDF Page Thumbnail Panel (honest status when pdfjs-dist is not installed) */}
          {isPdf && (
            <aside
              aria-label="PDF page thumbnails"
              className="border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50 p-3 space-y-2.5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pages
              </p>
              <div className="rounded-lg border-2 border-emerald-700 bg-white p-2.5 text-center space-y-1.5">
                <FileText className="w-6 h-6 text-emerald-700 mx-auto" aria-hidden="true" />
                <p className="text-xs font-semibold text-slate-800">Document View</p>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Per-page thumbnails require <code className="font-mono">pdfjs-dist</code> (not yet installed).
                </p>
              </div>
            </aside>
          )}

          {/* Main Preview Canvas */}
          <div className="bg-slate-100 p-3 sm:p-5 overflow-auto flex items-center justify-center min-h-[360px] sm:min-h-[540px]">
            {isPdf ? (
              <div
                className="w-full transition-all"
                style={fitMode ? undefined : { width: `${zoom}%`, minWidth: '300px' }}
              >
                <object
                  data={fileUrl}
                  type="application/pdf"
                  aria-label={`PDF preview of ${notice.title}`}
                  onError={() => setPreviewError(true)}
                  className="w-full h-[460px] sm:h-[640px] rounded-lg border border-slate-300 bg-white shadow-xs"
                >
                  <div className="p-8 text-center space-y-3 bg-white rounded-lg border border-slate-200">
                    <FileText className="w-10 h-10 text-emerald-700 mx-auto" aria-hidden="true" />
                    <p className="text-sm font-semibold text-slate-900">
                      Inline PDF preview is unavailable in this browser
                    </p>
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-900"
                    >
                      Open Original PDF
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </object>
              </div>
            ) : (
              <img
                src={fileUrl}
                alt={notice.title}
                onError={() => setPreviewError(true)}
                className="rounded-lg shadow-xs bg-white transition-all object-contain"
                style={
                  fitMode
                    ? { maxHeight: '640px', maxWidth: '100%', width: 'auto' }
                    : { width: `${zoom}%`, maxWidth: 'none' }
                }
              />
            )}
          </div>
        </div>
      )}
    </section>
  )
}

