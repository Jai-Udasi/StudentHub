import { Menu, Moon, Sun } from 'lucide-react';

const PAGE_META = {
  dashboard: {
    title: 'Student Dashboard',
    subtitle:
      'Live enrollment metrics, course breakdown, and searchable student directory.',
  },
  students: {
    title: 'Students Directory',
    subtitle:
      'Search, filter by course, sort, and manage student records stored in MongoDB.',
  },
  settings: {
    title: 'System Settings',
    subtitle:
      'Monitor backend API connectivity, database status, and display preferences.',
  },
};

export default function Header({
  activeTab,
  isDarkMode,
  onToggleTheme,
  onOpenMobileMenu,
}) {
  const { title, subtitle } = PAGE_META[activeTab] || PAGE_META.dashboard;

  return (
    <header className="glass-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4 sm:px-6">
      <div className="flex items-start gap-3 sm:items-center">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="mt-0.5 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0F172A] transition hover:border-[#7565F5]/40 hover:bg-[#F5F3FF] lg:hidden dark:border-slate-700 dark:bg-[#17172B] dark:text-slate-100"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl dark:text-white">
            {title}
          </h1>
          <p className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-[#7565F5] transition hover:border-[#7565F5]/40 hover:bg-[#F5F3FF] dark:border-slate-700 dark:bg-[#17172B] dark:text-[#B8F3D5] dark:hover:bg-white/10"
        >
          {isDarkMode ? (
            <Sun className="h-4.5 w-4.5" />
          ) : (
            <Moon className="h-4.5 w-4.5" />
          )}
        </button>

        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-[#F5F3FF] py-1.5 pr-3 pl-1.5 dark:border-slate-700/80 dark:bg-white/5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7565F5] text-xs font-bold text-white">
            RI
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-bold leading-tight text-[#0F172A] dark:text-white">
              Dr. Rajesh Iyer
            </p>
            <p className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">
              Academic Registrar
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
