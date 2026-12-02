import { Building2, FileText, Lock, ShieldCheck, Tag, Users } from 'lucide-react'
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
    <div className="flex flex-col gap-0.5">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="text-sm text-slate-900 break-words">{value}</dd>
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
    <aside
      aria-label="Notice metadata"
      className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-6"
    >
      {/* Status & Authorization Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
        <NoticeStatusBadge status={notice.status} />

        {canEdit ? (
          <span
            title="Metadata update endpoint (PATCH /api/v1/documents/{id}) is not yet implemented in the backend."
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Editing pending backend API
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Read-only
          </span>
        )}
      </div>

      {/* Deadlines */}
      <NoticeDeadlineSection
        deadlines={metadata.deadlines}
        fallbackDeadline={notice.deadline}
      />

      {/* Core Classification */}
      <section aria-label="Classification details" className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          Notice Details
        </h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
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
        <section aria-label="Sender details" className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            Sender
          </h3>
          <dl className="space-y-3">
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
        <section aria-label="Target audience" className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            Target Audience
          </h3>
          <dl className="space-y-3">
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

      {/* Summary / Extracted Text */}
      {(notice.description || notice.extracted_text) && (
        <section aria-label="Extracted text" className="space-y-2 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            {notice.extracted_text ? 'Extracted Text' : 'Summary'}
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line break-words bg-slate-50 rounded-lg p-3 border border-slate-200 max-h-52 overflow-y-auto">
            {notice.extracted_text || notice.description}
          </p>
        </section>
      )}

      {/* Record Timestamps */}
      {(notice.created_at || notice.updated_at) && (
        <section aria-label="Record timestamps" className="space-y-2 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            Archive Record
          </h3>
          <dl className="space-y-2">
            <MetadataRow label="Notice ID" value={notice.id} />
            <MetadataRow label="Created At" value={formatTimestamp(notice.created_at)} />
            <MetadataRow label="Last Updated" value={formatTimestamp(notice.updated_at)} />
          </dl>
        </section>
      )}
    </aside>
  )
}

