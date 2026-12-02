import { BookOpen, CalendarClock, FolderKanban, Moon, Plus, ShieldCheck, Sun } from 'lucide-react'
import { useTheme } from '../../utils/theme'
import Button from '../ui/Button'

const NAV_ITEMS = [
  { id: 'archive', label: 'Notice Archive', icon: BookOpen, active: true },
  { id: 'deadlines', label: 'Deadlines', icon: CalendarClock, active: false },
]

export function Sidebar({
  departments,
  selectedDepartment,
  onSelectDepartment,
  onNavigateArchive,
}) {
  return (
    <aside
      aria-label="Workspace sidebar"
      className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh bg-[#ececee]/85 dark:bg-[#161618]/95 border-r border-black/[0.08] dark:border-white/[0.09] select-none"
    >
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center gap-3 border-b border-black/[0.06] dark:border-white/[0.07]">
        <div className="w-8 h-8 rounded-[9px] bg-gradient-to-b from-[#0a84ff] to-[#005bb5] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_1px_2px_rgba(0,0,0,0.18)] flex items-center justify-center font-bold text-[13px] tracking-wide text-white">
          IR
        </div>
        <div className="min-w-0">
          <span className="block text-[14px] font-semibold tracking-[-0.01em] text-[#1d1d1f] dark:text-[#f5f5f7] leading-tight">
            IRIS
          </span>
          <span className="block text-[11px] text-[#6e6e73] dark:text-[#98989d] leading-tight truncate">
            IUT Repository
          </span>
        </div>
      </div>

      {/* Source List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <nav aria-label="Main navigation" className="space-y-1">
          <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#86868b] dark:text-[#8e8e93]">
            Library
          </p>
          {NAV_ITEMS.map(({ id, label, icon: Icon, active }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => {
                if (id === 'archive' && onNavigateArchive) {
                  e.preventDefault()
                  onNavigateArchive()
                }
              }}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[9px] text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] ${
                active
                  ? 'bg-[#0071e3]/12 text-[#0066cc] dark:bg-[#0a84ff]/20 dark:text-[#409cff]'
                  : 'text-[#424245] dark:text-[#d1d1d6] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>

        {Array.isArray(departments) && departments.length > 0 && onSelectDepartment && (
          <div className="space-y-1" role="group" aria-label="Department quick filter">
            <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#86868b] dark:text-[#8e8e93]">
              Departments
            </p>
            {departments.map((dept) => {
              const isSelected = selectedDepartment === dept
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => onSelectDepartment(dept)}
                  aria-pressed={isSelected}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[9px] text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] cursor-pointer ${
                    isSelected
                      ? 'bg-white dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-[#f5f5f7] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[#424245] dark:text-[#aeaeb2] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <FolderKanban
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? 'text-[#0071e3] dark:text-[#0a84ff]' : 'text-[#86868b] dark:text-[#8e8e93]'
                    }`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{dept === 'All' ? 'All Departments' : dept}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Institutional Account Pill */}
      <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.07]">
        <div className="flex items-center gap-2 px-2.5 py-2 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] text-xs text-[#424245] dark:text-[#d1d1d6]">
          <ShieldCheck className="w-4 h-4 text-[#0071e3] dark:text-[#0a84ff] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="truncate font-medium">@iut-dhaka.edu</span>
        </div>
      </div>
    </aside>
  )
}

export function TopToolbar({ title = 'Notice Archive', onOpenUpload }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-30 bg-[#f5f5f7]/80 dark:bg-black/75 backdrop-blur-xl backdrop-saturate-180 border-b border-black/[0.08] dark:border-white/[0.1] pt-[env(safe-area-inset-top)]">
      <div className="h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 max-w-6xl mx-auto">
        {/* Mobile Brand / Desktop Section Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="lg:hidden w-7 h-7 rounded-[8px] bg-gradient-to-b from-[#0a84ff] to-[#005bb5] shadow-xs flex items-center justify-center font-bold text-[11px] text-white shrink-0">
            IR
          </div>
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-[#1d1d1f] dark:text-[#f5f5f7] truncate">
            {title}
          </span>
        </div>

        {/* Right Toolbar Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light appearance' : 'Switch to dark appearance'}
            title={theme === 'dark' ? 'Light appearance' : 'Dark appearance'}
            className="p-2 rounded-[9px] text-[#6e6e73] dark:text-[#98989d] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>

          {onOpenUpload && (
            <Button variant="primary" size="sm" onClick={onOpenUpload} className="hidden sm:inline-flex">
              <Plus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              Upload Notice
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}

export function MobileTabBar({ onOpenUpload, onNavigateArchive }) {
  return (
    <nav
      aria-label="Mobile tab bar"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#f5f5f7]/85 dark:bg-[#1c1c1e]/85 backdrop-blur-xl backdrop-saturate-180 border-t border-black/[0.08] dark:border-white/[0.1] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 h-14 max-w-md mx-auto">
        <button
          type="button"
          onClick={onNavigateArchive}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[#0071e3] dark:text-[#0a84ff] cursor-pointer"
        >
          <BookOpen className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          <span>Archive</span>
        </button>

        <a
          href="#deadlines"
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[#6e6e73] dark:text-[#98989d]"
        >
          <CalendarClock className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          <span>Deadlines</span>
        </a>

        <button
          type="button"
          onClick={onOpenUpload}
          disabled={!onOpenUpload}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[#6e6e73] dark:text-[#98989d] disabled:opacity-40 cursor-pointer"
        >
          <Plus className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          <span>Upload</span>
        </button>
      </div>
    </nav>
  )
}
