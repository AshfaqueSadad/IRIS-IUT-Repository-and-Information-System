import { Building2, FileText, Lock, ShieldCheck, Tag, Users } from 'lucide-react'
import Card from '../ui/Card'
import NoticeDeadlineSection from './NoticeDeadlineSection'
import NoticeStatusBadge from './NoticeStatusBadge'

function formatTimestamp(value) {
  if (!value) return null
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return String(value)
  return parsed.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function MetadataRow({ label, value }) {
  if (value === null || value === undefined || value === '') return null
  return (
    <div className="flex flex-col gap-0.5 py-1.5">
      <dt className="text-[11px] font-medium text-[#86868b] dark:text-[#8e8e93]">
        {label}
      </dt>
      <dd className="text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] break-words tabular-nums">
        {value}
      </dd>
    </div>
  )
}

export default function NoticeMetadataSidebar({ notice, currentUser }) {
  const metadata = notice?.notice_metadata || {}
  const sender = metadata.sender || {}
  const audience = metadata.targetAudience || {}

  const authorizedRoles = ['CR', 'FACULTY', 'OFFICIAL', 'ADMIN']
  const canEdit = Boolean(currentUser && authorizedRoles.includes(currentUser.role))

  const hasAudience =
    (audience.programs && audience.programs.length > 0) ||
    (audience.batches && audience.batches.length > 0) ||
    (audience.halls && audience.halls.length > 0)

  const confidencePercent =
    typeof notice.confidence_score === 'number'
      ? `${Math.round(notice.confidence_score * 100)}%`
      : null

  return (
    <Card as="aside" aria-label="Notice inspector" className="p-5 space-y-5">
      {/* Status & Edit Permission */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
        <NoticeStatusBadge status={notice.status} />

        {canEdit ? (
          <span
            title="Metadata update endpoint (PATCH /api/v1/documents/{id}) is not yet implemented in the backend."
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6e6e73] dark:text-[#98989d]"
          >
            <Lock className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            Editing pending API
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] text-[#86868b] dark:text-[#8e8e93]">
            <Lock className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            Read-only
          </span>
        )}
      </div>

      {/* Deadlines */}
      <NoticeDeadlineSection
        deadlines={metadata.deadlines}
        fallbackDeadline={notice.deadline}
      />

      {/* Classification */}
      <section aria-label="Classification details" className="space-y-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#86868b] dark:text-[#8e8e93] flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#0a84ff]" strokeWidth={1.75} aria-hidden="true" />
          Notice Details
        </h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 divide-y divide-black/[0.05] dark:divide-white/[0.06]">
          <MetadataRow label="Category" value={notice.category} />
          <MetadataRow label="Sub-Category" value={notice.sub_category} />
          <MetadataRow label="Department" value={notice.department} />
          <MetadataRow
            label="Published Date"
            value={formatTimestamp(notice.published_date) || notice.publishedDate}
          />
          <MetadataRow label="Source Type" value={notice.source_type} />
          <MetadataRow label="AI Confidence" value={confidencePercent} />
        </dl>
      </section>

      {/* Sender */}
      {(sender.office || sender.signatory) && (
        <section aria-label="Sender details" className="space-y-2 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#86868b] dark:text-[#8e8e93] flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#0a84ff]" strokeWidth={1.75} aria-hidden="true" />
            Sender
          </h3>
          <dl className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
            <MetadataRow label="Issuing Office" value={sender.office} />
            <MetadataRow label="Signatory" value={sender.signatory} />
            {typeof sender.rawSignatureDetected === 'boolean' && (
              <MetadataRow
                label="Signature Detected"
                value={sender.rawSignatureDetected ? 'Yes' : 'No'}
              />
            )}
          </dl>
        </section>
      )}

      {/* Target Audience */}
      {hasAudience && (
        <section aria-label="Target audience" className="space-y-2 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#86868b] dark:text-[#8e8e93] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#0a84ff]" strokeWidth={1.75} aria-hidden="true" />
            Target Audience
          </h3>
          <dl className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
            <MetadataRow
              label="Programs"
              value={audience.programs?.length ? audience.programs.join(', ') : null}
            />
            <MetadataRow
              label="Batches"
              value={audience.batches?.length ? audience.batches.join(', ') : null}
            />
            <MetadataRow
              label="Halls"
              value={audience.halls?.length ? audience.halls.join(', ') : null}
            />
          </dl>
        </section>
      )}

      {/* Extracted Text */}
      {(notice.description || notice.extracted_text) && (
        <section aria-label="Extracted text" className="space-y-2 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#86868b] dark:text-[#8e8e93] flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#0a84ff]" strokeWidth={1.75} aria-hidden="true" />
            {notice.extracted_text ? 'Extracted Text' : 'Summary'}
          </h3>
          <p className="text-[12px] text-[#424245] dark:text-[#d1d1d6] leading-relaxed whitespace-pre-line break-words bg-[#f5f5f7] dark:bg-[#111113] rounded-xl p-3 border border-black/[0.05] dark:border-white/[0.08] max-h-52 overflow-y-auto text-pretty">
            {notice.extracted_text || notice.description}
          </p>
        </section>
      )}

      {/* Archive Record */}
      {(notice.created_at || notice.updated_at) && (
        <section aria-label="Record timestamps" className="space-y-2 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#86868b] dark:text-[#8e8e93] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#0a84ff]" strokeWidth={1.75} aria-hidden="true" />
            Archive Record
          </h3>
          <dl className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
            <MetadataRow label="Notice ID" value={notice.id} />
            <MetadataRow label="Created At" value={formatTimestamp(notice.created_at)} />
            <MetadataRow label="Last Updated" value={formatTimestamp(notice.updated_at)} />
          </dl>
        </section>
      )}
    </Card>
  )
}
