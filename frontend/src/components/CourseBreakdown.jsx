import { ArrowRight, BarChart3 } from 'lucide-react';

export default function CourseBreakdown({
  courseBreakdown = [],
  totalStudents = 0,
  loading = false,
  onSelectCourse,
  onViewAllStudents,
}) {
  return (
    <section
      aria-label="Enrollment by course"
      className="glass-card rounded-2xl p-5 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7565F5] dark:bg-[#7565F5]/20 dark:text-[#B8F3D5]">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
              Enrollment by Course
            </h2>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Live MongoDB breakdown — click any course to view its students
            </p>
          </div>
        </div>

        {onViewAllStudents && (
          <button
            type="button"
            onClick={onViewAllStudents}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#7565F5] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#6352E8] sm:text-sm"
          >
            <span>View All Students</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-3 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="space-y-2 rounded-xl border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800 dark:bg-[#0E0E1D]/60"
            >
              <div className="flex justify-between">
                <div className="h-3.5 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-3.5 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              </div>
              <div className="h-2.5 w-full animate-pulse rounded-full bg-slate-200/80 dark:bg-slate-700/70" />
            </div>
          ))}
        </div>
      ) : courseBreakdown.length === 0 ? (
        <p className="rounded-xl bg-[#F5F3FF]/70 px-4 py-4 text-sm font-medium text-slate-500 dark:bg-white/5 dark:text-slate-400">
          No course enrollment data yet. Open Students to add your first student
          and see live course distribution.
        </p>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {courseBreakdown.map(({ course, count }) => {
            const percentage =
              totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;

            return (
              <button
                key={course}
                type="button"
                onClick={() => onSelectCourse(course)}
                className="group w-full cursor-pointer rounded-xl border border-slate-200/80 bg-white/80 p-4 text-left transition hover:border-[#7565F5]/45 hover:bg-[#F5F3FF]/65 dark:border-slate-800 dark:bg-[#0E0E1D]/65 dark:hover:border-[#7565F5]/45 dark:hover:bg-white/5"
              >
                <div className="mb-2.5 flex items-center justify-between gap-3">
                  <span
                    title={course}
                    className="truncate text-sm font-bold text-[#0F172A] transition-colors group-hover:text-[#7565F5] dark:text-white dark:group-hover:text-[#C4BCFF]"
                  >
                    {course}
                  </span>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                    <strong className="font-bold text-[#0F172A] dark:text-white">
                      {count}
                    </strong>{' '}
                    {count === 1 ? 'student' : 'students'} · {percentage}%
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F5F3FF] dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[#7565F5]/85 transition-all duration-300 group-hover:bg-[#7565F5] dark:bg-[#7565F5] dark:group-hover:bg-[#B8F3D5]"
                    style={{ width: `${Math.max(percentage, 4)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
