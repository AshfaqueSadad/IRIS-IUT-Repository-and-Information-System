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
import Button from '../ui/Button'
import Card from '../ui/Card'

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
    <Card as="section" aria-label="Document viewer" className="overflow-hidden flex flex-col">
      {/* macOS Preview-style Toolbar */}
      <div className="px-4 py-2.5 border-b border-black/[0.07] dark:border-white/[0.09] bg-[#fafafa] dark:bg-[#242426] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px] font-medium text-[#424245] dark:text-[#d1d1d6]">
          <FileText className="w-4 h-4 text-[#0071e3] dark:text-[#0a84ff]" strokeWidth={1.75} aria-hidden="true" />
          <span>{isPdf ? 'PDF Document' : 'Image Document'}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center rounded-[10px] border border-black/10 dark:border-white/12 bg-white dark:bg-[#1c1c1e] p-0.5">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleZoomOut}
              disabled={!fileUrl || (!fitMode && zoom <= MIN_ZOOM)}
              aria-label="Zoom out"
              className="rounded-[8px]"
            >
              <ZoomOut className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Button>

            <span className="px-2 text-[11px] font-medium text-[#424245] dark:text-[#d1d1d6] min-w-11 text-center tabular-nums">
              {fitMode ? 'Fit' : `${zoom}%`}
            </span>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleZoomIn}
              disabled={!fileUrl || (!fitMode && zoom >= MAX_ZOOM)}
              aria-label="Zoom in"
              className="rounded-[8px]"
            >
              <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </div>

          <Button
            variant={fitMode ? 'primary' : 'secondary'}
            size="sm"
            onClick={handleFitScreen}
            disabled={!fileUrl}
            aria-label="Fit document to screen"
          >
            <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            Fit
          </Button>

          {fileUrl && (
            <a
              href={fileUrl}
              download
              aria-label="Download original document from viewer toolbar"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-medium border border-black/12 dark:border-white/14 bg-white dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-[#f5f5f7] dark:hover:bg-[#3a3a3c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] transition-colors"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Original</span>
            </a>
          )}
        </div>
      </div>

      {/* Main Viewer Area */}
      {!fileUrl || previewError ? (
        <div className="p-10 text-center space-y-3 bg-[#f5f5f7] dark:bg-[#111113]">
          <AlertCircle className="w-10 h-10 text-[#ff9500] dark:text-[#ff9f0a] mx-auto" strokeWidth={1.75} aria-hidden="true" />
          <h3 className="text-[15px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
            Original document unavailable
          </h3>
          <p className="text-[13px] text-[#6e6e73] dark:text-[#98989d] max-w-md mx-auto text-pretty">
            The document file for this notice could not be loaded or has not been attached yet. Available metadata is still shown in the inspector.
          </p>
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${isPdf ? 'lg:grid-cols-[168px_1fr]' : ''}`}>
          {/* PDF Page Thumbnail Rail */}
          {isPdf && (
            <aside
              aria-label="PDF page thumbnails"
              className="border-b lg:border-b-0 lg:border-r border-black/[0.07] dark:border-white/[0.08] bg-[#f5f5f7]/70 dark:bg-[#161618] p-3 space-y-2.5"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[#86868b] dark:text-[#8e8e93]">
                Pages
              </p>
              <div className="rounded-xl border-2 border-[#0071e3] dark:border-[#0a84ff] bg-white dark:bg-[#1c1c1e] p-3 text-center space-y-1.5 shadow-xs">
                <FileText className="w-6 h-6 text-[#0071e3] dark:text-[#0a84ff] mx-auto" strokeWidth={1.75} aria-hidden="true" />
                <p className="text-[11px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">Document</p>
                <p className="text-[10px] text-[#6e6e73] dark:text-[#98989d] leading-snug">
                  Per-page thumbnails require <code className="font-mono">pdfjs-dist</code>.
                </p>
              </div>
            </aside>
          )}

          {/* Document Canvas */}
          <div className="bg-[#e8e8ed] dark:bg-[#0d0d0f] p-3 sm:p-6 overflow-auto flex items-center justify-center min-h-[360px] sm:min-h-[560px]">
            {isPdf ? (
              <div
                className="w-full transition-all duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
                style={fitMode ? undefined : { width: `${zoom}%`, minWidth: '300px' }}
              >
                <object
                  data={fileUrl}
                  type="application/pdf"
                  aria-label={`PDF preview of ${notice.title}`}
                  onError={() => setPreviewError(true)}
                  className="w-full h-[460px] sm:h-[640px] rounded-xl border border-black/10 dark:border-white/10 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
                >
                  <div className="p-8 text-center space-y-3 bg-white dark:bg-[#1c1c1e] rounded-xl border border-black/[0.08] dark:border-white/[0.1]">
                    <FileText className="w-10 h-10 text-[#0071e3] dark:text-[#0a84ff] mx-auto" strokeWidth={1.75} aria-hidden="true" />
                    <p className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                      Inline PDF preview is unavailable in this browser
                    </p>
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-medium bg-[#0071e3] text-white hover:bg-[#0077ed]"
                    >
                      Open Original PDF
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  </div>
                </object>
              </div>
            ) : (
              <img
                src={fileUrl}
                alt={notice.title}
                onError={() => setPreviewError(true)}
                className="rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] bg-white dark:bg-[#1c1c1e] transition-all duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] object-contain"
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
    </Card>
  )
}
