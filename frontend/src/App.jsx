import { useEffect, useState } from 'react'
import { FileSearch, UploadCloud } from 'lucide-react'
import Layout from './components/layout/Layout'
import SearchBar from './components/notices/SearchBar'
import DepartmentFilter from './components/notices/DepartmentFilter'
import NoticeCard from './components/notices/NoticeCard'
import UploadNoticeModal from './components/upload/UploadNoticeModal'
import NoticeDetailPage from './pages/NoticeDetailPage'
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

  // Sync browser back/forward navigation with activeNoticeId and archive state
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

  // Keep archive URL query parameters in sync while on the Notice Archive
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

    // Save archive state on current history entry before navigating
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
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Notice Archive
            </h1>
            <p className="text-sm text-slate-600">
              Browse and filter official university notices by keyword or department.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-800 text-white hover:bg-emerald-900 shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <UploadCloud className="w-4 h-4" aria-hidden="true" />
            Upload Notice
          </button>
        </section>

        {/* Search & Department Filter Controls */}
        <section
          aria-label="Search and filter notices"
          className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4"
        >
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
          <DepartmentFilter
            departments={DEPARTMENTS}
            selectedDepartment={selectedDepartment}
            onSelectDepartment={setSelectedDepartment}
          />
        </section>

        {/* Results Count */}
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium" aria-live="polite">
          <span>
            Showing {filteredNotices.length} of {MOCK_NOTICES.length} sample notices
          </span>
          {(searchQuery || selectedDepartment !== 'All') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-emerald-700 hover:text-emerald-900 underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Notice Grid or Empty State */}
        {filteredNotices.length > 0 ? (
          <section
            aria-label="Notice list"
            className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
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
          <section
            aria-label="No matching notices"
            className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center space-y-3"
          >
            <FileSearch className="w-10 h-10 text-slate-400 mx-auto" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              No matching notices found
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              No notices matched your current search query
              {selectedDepartment !== 'All' ? ` in ${selectedDepartment}` : ''}. Try adjusting your keywords or selecting another department.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-900 transition-colors cursor-pointer"
            >
              Clear search &amp; filters
            </button>
          </section>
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
