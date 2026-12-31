import { BookOpen, CalendarClock, UserPlus, Users } from 'lucide-react';

export default function StatsCards({ stats, loading, error }) {
  const cards = [
    {
      label: 'Total Students',
      value: loading ? null : error ? '—' : stats.totalStudents.toLocaleString(),
      hint: 'Active records in MongoDB',
      icon: Users,
      accent: 'violet',
    },
    {
      label: 'Total Courses',
      value: loading ? null : error ? '—' : stats.totalCourses.toLocaleString(),
      hint: 'Distinct enrolled programs',
      icon: BookOpen,
      accent: 'violet',
    },
    {
      label: 'Average Student Age',
      value: loading
        ? null
        : error
          ? '—'
          : stats.totalStudents > 0
            ? `${stats.averageAge} yrs`
            : '0 yrs',
      hint: 'Across all enrolled students',
      icon: CalendarClock,
      accent: 'violet',
    },
    {
      label: 'Newly Added Students',
      value: loading
        ? null
        : error
          ? '—'
          : stats.newlyAddedStudents.toLocaleString(),
      hint: 'Added in the last 7 days',
      icon: UserPlus,
      accent: 'mint',
    },
  ];

  return (
    <section
      aria-label="Dashboard statistics"
      className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map(({ label, value, hint, icon: Icon, accent }) => (
        <div
          key={label}
          className="glass-card rounded-2xl p-5 transition-colors hover:border-[#7565F5]/25"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {label}
              </p>
              {value === null ? (
                <div className="mt-3 h-8 w-24 animate-pulse rounded-lg bg-slate-200/80 dark:bg-slate-700/70" />
              ) : (
                <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-[#0F172A] dark:text-white">
                  {value}
                </p>
              )}
            </div>

            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                accent === 'mint'
                  ? 'bg-[#B8F3D5]/70 text-[#17172B] dark:bg-[#B8F3D5]/15 dark:text-[#B8F3D5]'
                  : 'bg-[#F5F3FF] text-[#7565F5] dark:bg-[#7565F5]/20 dark:text-[#B8B0FF]'
              }`}
            >
              <Icon className="h-5 w-5" />
            </div>
          </div>

          <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            {hint}
          </p>
        </div>
      ))}
    </section>
  );
}
