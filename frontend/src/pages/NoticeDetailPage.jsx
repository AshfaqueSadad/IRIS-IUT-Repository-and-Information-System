import { ArrowLeft, Building2, Calendar, FileX2, Tag } from 'lucide-react'
import Layout from '../components/layout/Layout'
import DocumentViewer from '../components/notices/DocumentViewer'
import NoticeActions from '../components/notices/NoticeActions'
import NoticeMetadataSidebar from '../components/notices/NoticeMetadataSidebar'
import NoticeStatusBadge from '../components/notices/NoticeStatusBadge'

export default function NoticeDetailPage({
  notice,
  isLoading,
  onBack,
  currentUser = null,
}) {
  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6" aria-busy="true" aria-label="Loading notice details">
          <div className="h-8 w-40 rounded-lg bg-slate-200 animate-pulse" />
          <div className="h-24 rounded-2xl bg-slate-200 animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6">
            <div className="h-[460px] rounded-2xl bg-slate-200 animate-pulse" />
            <div className="h-[460px] rounded-2xl bg-slate-200 animate-pulse" />
          </div>
        </div>
      </Layout>
    )
  }

  if (!notice) {
    return (
      <Layout>
        <div className="max-w-lg mx-auto py-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mx-auto">
            <FileX2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Notice not found</h1>
          <p className="text-sm text-slate-600">
            The requested notice could not be found in the archive. It may have been removed or the link may be incorrect.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-800 text-white hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Notice Archive
          </button>
        </div>
      </Layout>
    )
  }

  const senderOffice = notice.notice_metadata?.sender?.office

  return (
    <Layout>
      <div className="space-y-5">
        {/* Back Navigation */}
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 rounded-lg border border-emerald-200 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Notice Archive
          </button>
        </div>

        {/* 1. Notice Title & Key Identifying Information */}
        <header className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
              <Tag className="w-3.5 h-3.5" aria-hidden="true" />
              {notice.category}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              {notice.department}
            </span>
            <NoticeStatusBadge status={notice.status} />
          </div>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug break-words">
                {notice.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  Published {notice.publishedDate}
                </span>
                {senderOffice && <span>Issued by {senderOffice}</span>}
              </div>
            </div>

            {/* Desktop/Tablet Actions */}
            <div className="hidden sm:block shrink-0">
              <NoticeActions notice={notice} />
            </div>
          </div>
        </header>

        {/* 2. Document Viewer (main) + 3. Metadata Sidebar (narrower) */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
          <DocumentViewer notice={notice} />
          <NoticeMetadataSidebar notice={notice} currentUser={currentUser} />
        </div>

        {/* 4. Mobile Actions */}
        <section aria-label="Notice actions" className="sm:hidden bg-white rounded-2xl border border-slate-200 shadow-xs p-4">
          <NoticeActions notice={notice} />
        </section>
      </div>
    </Layout>
  )
}

