import { Building2, Calendar, ChevronLeft, FileX2, Tag } from 'lucide-react'
import Layout from '../components/layout/Layout'
import DocumentViewer from '../components/notices/DocumentViewer'
import NoticeActions from '../components/notices/NoticeActions'
import NoticeMetadataSidebar from '../components/notices/NoticeMetadataSidebar'
import NoticeStatusBadge from '../components/notices/NoticeStatusBadge'
import UploadNoticeModal from '../components/upload/UploadNoticeModal'
import Badge from '../components/ui/Badge'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'

export default function NoticeDetailPage({
  notice,
  isLoading,
  onBack,
  onOpenUpload,
  isUploadModalOpen = false,
  onCloseUpload,
  currentUser = null,
}) {
  if (isLoading) {
    return (
      <Layout toolbarTitle="Loading Notice..." onNavigateArchive={onBack}>
        <div className="space-y-5" aria-busy="true" aria-label="Loading notice details">
          <div className="h-8 w-44 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] animate-pulse" />
          <div className="h-28 rounded-2xl bg-black/[0.06] dark:bg-white/[0.08] animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6">
            <div className="h-[460px] rounded-2xl bg-black/[0.06] dark:bg-white/[0.08] animate-pulse" />
            <div className="h-[460px] rounded-2xl bg-black/[0.06] dark:bg-white/[0.08] animate-pulse" />
          </div>
        </div>
      </Layout>
    )
  }

  if (!notice) {
    return (
      <Layout toolbarTitle="Notice Not Found" onNavigateArchive={onBack}>
        <div className="max-w-lg mx-auto py-10">
          <EmptyState
            icon={FileX2}
            title="Notice not found"
            description="The requested notice could not be found in the archive. It may have been removed or the link may be incorrect."
            actionLabel="Back to Notice Archive"
            onAction={onBack}
          />
        </div>
      </Layout>
    )
  }

  const senderOffice = notice.notice_metadata?.sender?.office

  return (
    <Layout
      toolbarTitle="Document Viewer"
      onNavigateArchive={onBack}
      onOpenUpload={onOpenUpload}
    >
      <div className="space-y-5">
        {/* Back Navigation */}
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0071e3] dark:text-[#0a84ff] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] rounded-md py-1 cursor-pointer active:scale-[0.97] transition-transform duration-150"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            Notice Archive
          </button>
        </div>

        {/* 1. Notice Title & Key Identifying Information */}
        <Card as="header" className="p-5 space-y-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="blue">
              <Tag className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
              {notice.category}
            </Badge>
            <Badge tone="neutral">
              <Building2 className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
              {notice.department}
            </Badge>
            <NoticeStatusBadge status={notice.status} />
          </div>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <h1 className="text-[20px] sm:text-[24px] font-bold text-[#1d1d1f] dark:text-[#f5f5f7] leading-[1.22] tracking-[-0.018em] break-words text-balance">
                {notice.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#6e6e73] dark:text-[#98989d] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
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
        </Card>

        {/* 2. Document Viewer (main) + 3. Inspector Sidebar (narrower) */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
          <DocumentViewer notice={notice} />
          <NoticeMetadataSidebar notice={notice} currentUser={currentUser} />
        </div>

        {/* 4. Mobile Actions */}
        <Card as="section" aria-label="Notice actions" className="sm:hidden p-4">
          <NoticeActions notice={notice} />
        </Card>
      </div>

      {isUploadModalOpen && onCloseUpload && (
        <UploadNoticeModal isOpen={isUploadModalOpen} onClose={onCloseUpload} />
      )}
    </Layout>
  )
}
