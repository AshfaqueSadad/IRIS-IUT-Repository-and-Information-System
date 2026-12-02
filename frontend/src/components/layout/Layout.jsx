import { MobileTabBar, Sidebar, TopToolbar } from './Navbar'

export default function Layout({
  children,
  toolbarTitle = 'Notice Archive',
  departments,
  selectedDepartment,
  onSelectDepartment,
  onOpenUpload,
  onNavigateArchive,
}) {
  return (
    <div className="min-h-dvh flex bg-[#f5f5f7] dark:bg-black text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors duration-150">
      <Sidebar
        departments={departments}
        selectedDepartment={selectedDepartment}
        onSelectDepartment={onSelectDepartment}
        onNavigateArchive={onNavigateArchive}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopToolbar title={toolbarTitle} onOpenUpload={onOpenUpload} />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-10">
          {children}
        </main>

        <footer className="hidden lg:block border-t border-black/[0.06] dark:border-white/[0.08] py-4 px-8 text-[11px] text-[#86868b] dark:text-[#8e8e93]">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <span>IRIS — IUT Repository &amp; Information System</span>
            <span>Department of Computer Science and Technology, IUT</span>
          </div>
        </footer>
      </div>

      <MobileTabBar
        onOpenUpload={onOpenUpload}
        onNavigateArchive={onNavigateArchive}
      />
    </div>
  )
}
