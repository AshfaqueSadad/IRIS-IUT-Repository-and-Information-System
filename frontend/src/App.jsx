import { useEffect, useState } from 'react'
import { FileSearch, Plus } from 'lucide-react'
import Layout from './components/layout/Layout'
import SearchBar from './components/notices/SearchBar'
import DepartmentFilter from './components/notices/DepartmentFilter'
import NoticeCard from './components/notices/NoticeCard'
import UploadNoticeModal from './components/upload/UploadNoticeModal'
import NoticeDetailPage from './pages/NoticeDetailPage'
import Button from './components/ui/Button'
import Card from './components/ui/Card'
import EmptyState from './components/ui/EmptyState'
import { DEPARTMENTS, MOCK_NOTICES } from './data/mockNotices'

function getNoticeIdFromPath(pathname) {
  const match = pathname.match(/^\/notices\/([^/]+)\/?$/)
  return match ? decodeURIComponent(match[1]) : null
}

function getInitialFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search)
  return {
    q: params.get('q') || '',
    dept: DEPARTMENTS.includes(params.get('dept')) ? params.get('dept') : 'All',
  }
}

export default function App() {
  const initialFilters = getInitialFiltersFromUrl()
  const [searchQuery, setSearchQuery] = useState(initialFilters.q)
  const [selectedDepartment, setSelectedDepartment] = useState(initialFilters.dept)
  const [activeNoticeId, setActiveNoticeId] = useState(() =>
    getNoticeIdFromPath(window.location.pathname)
  )
  const [savedArchiveScrollY, setSavedArchiveScrollY] = useState(0)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)

  useEffect(() => {
    const handlePopState = (event) => {
      const nextId = getNoticeIdFromPath(window.location.pathname)
      setActiveNoticeId(nextId)

      if (!nextId && event.state?.archiveState) {
        setSearchQuery(event.state.archiveState.searchQuery ?? '')
        setSelectedDepartment(event.state.archiveState.selectedDepartment ?? 'All')
        const scrollY = event.state.archiveState.scrollY ?? 0
        window.requestAnimationFrame(() => window.scrollTo(0, scrollY))
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (activeNoticeId) return

    const params = new URLSearchParams()
    if (searchQuery.trim()) params.set('q', searchQuery)
    if (selectedDepartment !== 'All') params.set('dept', selectedDepartment)

    const queryString = params.toString()
    const targetUrl = queryString ? `/?${queryString}` : '/'
    if (window.location.pathname + window.location.search !== targetUrl) {
      window.history.replaceState(
        {
          archiveState: {
            searchQuery,
            selectedDepartment,
            scrollY: window.scrollY,
          },
        },
        '',
        targetUrl
      )
    }
  }, [activeNoticeId, searchQuery, selectedDepartment])

  const handleOpenNotice = (notice) => {
    const scrollY = window.scrollY
    setSavedArchiveScrollY(scrollY)

    window.history.replaceState(
      {
        archiveState: {
          searchQuery,
          selectedDepartment,
          scrollY,
        },
      },
      '',
      window.location.pathname + window.location.search
    )

    const detailPath = `/notices/${encodeURIComponent(notice.id)}`
    window.history.pushState(
      {
        archiveState: {
          searchQuery,
          selectedDepartment,
          scrollY,
        },
      },
      '',
      detailPath
    )

    setActiveNoticeId(notice.id)
    window.scrollTo(0, 0)
  }

  const handleBackToArchive = () => {
    const params = new URLSearchParams()
    if (searchQuery.trim()) params.set('q', searchQuery)
    if (selectedDepartment !== 'All') params.set('dept', selectedDepartment)
    const queryString = params.toString()
    const archiveUrl = queryString ? `/?${queryString}` : '/'

    window.history.pushState(
      {
        archiveState: {
          searchQuery,
          selectedDepartment,
          scrollY: savedArchiveScrollY,
        },
      },
      '',
      archiveUrl
    )
    setActiveNoticeId(null)

    const restoreY = savedArchiveScrollY
    window.requestAnimationFrame(() => window.scrollTo(0, restoreY))
  }

  if (activeNoticeId) {
    const activeNotice = MOCK_NOTICES.find((n) => n.id === activeNoticeId) || null
    return (
      <NoticeDetailPage
        notice={activeNotice}
        isLoading={false}
        onBack={handleBackToArchive}
        onOpenUpload={() => setIsUploadModalOpen(true)}
        isUploadModalOpen={isUploadModalOpen}
        onCloseUpload={() => setIsUploadModalOpen(false)}
      />
    )
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredNotices = MOCK_NOTICES.filter((notice) => {
    const matchesDepartment =
      selectedDepartment === 'All' || notice.department === selectedDepartment

    const titleMatch = notice.title.toLowerCase().includes(normalizedQuery)
    const descriptionMatch = (notice.description || '')
      .toLowerCase()
      .includes(normalizedQuery)

    const matchesSearch = !normalizedQuery || titleMatch || descriptionMatch

    return matchesDepartment && matchesSearch
  })

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedDepartment('All')
  }

  return (
    <Layout
      toolbarTitle="Notice Archive"
      departments={DEPARTMENTS}
      selectedDepartment={selectedDepartment}
      onSelectDepartment={setSelectedDepartment}
      onOpenUpload={() => setIsUploadModalOpen(true)}
    >
      <div className="space-y-5">
        {/* Large Title Header */}
        <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.024em] leading-[1.15] text-[#1d1d1f] dark:text-[#f5f5f7] text-balance">
              Notice Archive
            </h1>
            <p className="text-[14px] text-[#6e6e73] dark:text-[#98989d] text-pretty">
              Official university circulars, exam schedules, and deadlines.
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsUploadModalOpen(true)}
            className="sm:hidden self-start"
          >
            <Plus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            Upload Notice
          </Button>
        </section>

        {/* Search & Department Filter Bar */}
        <Card
          as="section"
          aria-label="Search and filter notices"
          className="p-3.5 sm:p-4 space-y-3"
        >
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
          <DepartmentFilter
            departments={DEPARTMENTS}
            selectedDepartment={selectedDepartment}
            onSelectDepartment={setSelectedDepartment}
          />
        </Card>

        {/* Results Count */}
        <div
          className="flex items-center justify-between text-[12px] text-[#6e6e73] dark:text-[#98989d] font-medium tabular-nums px-0.5"
          aria-live="polite"
        >
          <span>
            {filteredNotices.length} of {MOCK_NOTICES.length} notices
            {selectedDepartment !== 'All' ? ` in ${selectedDepartment}` : ''}
          </span>
          {(searchQuery || selectedDepartment !== 'All') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[#0071e3] dark:text-[#0a84ff] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] rounded cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Notice Grid or Empty State */}
        {filteredNotices.length > 0 ? (
          <section
            aria-label="Notice list"
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {filteredNotices.map((notice) => (
              <NoticeCard
                key={notice.id}
                notice={notice}
                onViewNotice={handleOpenNotice}
              />
            ))}
          </section>
        ) : (
          <EmptyState
            icon={FileSearch}
            title="No matching notices"
            description={`No notices matched your search${
              selectedDepartment !== 'All' ? ` in ${selectedDepartment}` : ''
            }. Try another keyword or switch departments.`}
            actionLabel="Clear search & filters"
            onAction={handleResetFilters}
          />
        )}
      </div>

      {isUploadModalOpen && (
        <UploadNoticeModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
        />
      )}
    </Layout>
  )
}
