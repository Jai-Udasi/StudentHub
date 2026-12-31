import {
  AlertCircle,
  BookX,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  SearchX,
  Trash2,
  Users,
} from 'lucide-react';
import StudentAvatar from './StudentAvatar';

export default function StudentTable({
  students,
  loading,
  error,
  activeSearch,
  selectedCourse,
  bulkMode = false,
  selectedIds = [],
  onToggleSelect,
  onRetry,
  onClearFilters,
  onClearCourse,
  onAddStudent,
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
}) {
  const selectedSet = new Set(selectedIds);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
          Unable to load students
        </h3>
        <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
          {error}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#7565F5] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#6352E8]"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="px-6 py-10">
        <div className="mb-6 flex items-center justify-center gap-2.5 text-sm font-semibold text-[#7565F5] dark:text-[#B8F3D5]">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading student records...</span>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 rounded-xl bg-[#F5F3FF]/70 p-3.5 dark:bg-white/5"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-2.5 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                </div>
              </div>
              <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (students.length === 0) {
    if (activeSearch) {
      return (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F3FF] text-[#7565F5] dark:bg-[#7565F5]/15 dark:text-[#C4BCFF]">
            <SearchX className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
            No matching search results
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            No students matched{' '}
            <strong className="font-semibold text-[#0F172A] dark:text-white">
              &ldquo;{activeSearch}&rdquo;
            </strong>
            {selectedCourse ? ` in ${selectedCourse}` : ''}. Try a different
            name, Student ID, or reset your filters.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#7565F5] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#6352E8]"
          >
            Clear Search & Filters
          </button>
        </div>
      );
    }

    if (selectedCourse) {
      return (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F3FF] text-[#7565F5] dark:bg-[#7565F5]/15 dark:text-[#C4BCFF]">
            <BookX className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
            No students in {selectedCourse}
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            There are currently no student records enrolled in{' '}
            <strong className="font-semibold text-[#0F172A] dark:text-white">
              {selectedCourse}
            </strong>
            .
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onClearCourse}
              className="cursor-pointer rounded-xl bg-[#7565F5] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#6352E8]"
            >
              Show All Courses
            </button>
            {onAddStudent && (
              <button
                type="button"
                onClick={onAddStudent}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#7565F5] transition hover:bg-[#F5F3FF] dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-200"
              >
                <Plus className="h-4 w-4" />
                Add Student
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F3FF] text-[#7565F5] dark:bg-[#7565F5]/15 dark:text-[#B8F3D5]">
          <Users className="h-7 w-7" />
        </div>
        <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
          No students enrolled yet
        </h3>
        <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
          Your MongoDB student collection is currently empty. Add your first
          student to get started.
        </p>
        {onAddStudent && (
          <button
            type="button"
            onClick={onAddStudent}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#7565F5] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#6352E8]"
          >
            <Plus className="h-4 w-4" />
            Add Student
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Mobile-Friendly Student Cards (< md) */}
      <div className="divide-y divide-slate-200/70 md:hidden dark:divide-slate-800/80">
        {students.map((student) => {
          const fullName = `${student.firstName} ${student.lastName}`;
          const isSelected = selectedSet.has(student.studentId);
          return (
            <div
              key={student.studentId}
              className={`p-4 transition-colors ${
                isSelected
                  ? 'bg-[#F5F3FF] dark:bg-[#7565F5]/15'
                  : 'hover:bg-[#F5F3FF]/50 dark:hover:bg-white/5'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center">
                  <div
                    className={`flex shrink-0 items-center overflow-hidden transition-all duration-200 ease-out ${
                      bulkMode
                        ? 'mr-3 w-5 opacity-100'
                        : 'pointer-events-none mr-0 w-0 opacity-0'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      tabIndex={bulkMode ? 0 : -1}
                      aria-hidden={!bulkMode}
                      onChange={() => onToggleSelect(student.studentId)}
                      aria-label={`Select ${fullName} (#${student.studentId})`}
                      className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[#7565F5] dark:border-slate-600"
                    />
                  </div>

                  <div className="flex min-w-0 items-center gap-3">
                    <StudentAvatar
                      firstName={student.firstName}
                      lastName={student.lastName}
                      gender={student.gender}
                    />

                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onViewStudent?.(student)}
                        title={`View details for ${fullName}`}
                        className="block max-w-full cursor-pointer truncate text-left text-sm font-bold text-[#0F172A] transition-colors hover:text-[#7565F5] hover:underline hover:underline-offset-2 dark:text-white dark:hover:text-[#C4BCFF]"
                      >
                        {fullName}
                      </button>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-md bg-[#F5F3FF] px-2 py-0.5 font-mono text-[11px] font-bold text-[#7565F5] ring-1 ring-[#7565F5]/20 dark:bg-[#7565F5]/20 dark:text-[#C4BCFF]">
                          #{student.studentId}
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {student.age} yrs
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pl-12">
                <span
                  title={student.course}
                  className="inline-flex max-w-[180px] items-center truncate rounded-full bg-[#B8F3D5]/55 px-2.5 py-1 text-xs font-semibold text-[#17172B] dark:bg-[#B8F3D5]/15 dark:text-[#B8F3D5]"
                >
                  {student.course}
                </span>

                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEditStudent(student)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#7565F5] transition hover:bg-[#F5F3FF] dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-[#C4BCFF]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteStudent(student)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop & Tablet Table View (md+) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-[#F5F3FF]/85 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-white/5 dark:text-slate-400">
              <th className="whitespace-nowrap px-5 py-3.5">Student ID</th>
              <th className="px-5 py-3.5">Student</th>
              <th className="px-5 py-3.5">Age</th>
              <th className="px-5 py-3.5">Course</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
            {students.map((student) => {
              const fullName = `${student.firstName} ${student.lastName}`;
              const isSelected = selectedSet.has(student.studentId);
              return (
                <tr
                  key={student.studentId}
                  className={`transition-colors ${
                    isSelected
                      ? 'bg-[#F5F3FF] dark:bg-[#7565F5]/15'
                      : 'hover:bg-[#F5F3FF]/65 dark:hover:bg-white/5'
                  }`}
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="inline-flex items-center rounded-lg bg-[#F5F3FF] px-2.5 py-1 font-mono text-xs font-bold text-[#7565F5] ring-1 ring-[#7565F5]/20 dark:bg-[#7565F5]/20 dark:text-[#C4BCFF] dark:ring-[#7565F5]/30">
                      #{student.studentId}
                    </span>
                  </td>

                  {/* Student Column: Slides smoothly right to reveal checkbox only in Bulk Delete mode */}
                  <td className="px-5 py-4">
                    <div className="inline-flex items-center">
                      <div
                        className={`flex shrink-0 items-center overflow-hidden transition-all duration-200 ease-out ${
                          bulkMode
                            ? 'mr-3 w-5 opacity-100'
                            : 'pointer-events-none mr-0 w-0 opacity-0'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          tabIndex={bulkMode ? 0 : -1}
                          aria-hidden={!bulkMode}
                          onChange={() => onToggleSelect(student.studentId)}
                          aria-label={`Select ${fullName} (#${student.studentId})`}
                          className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[#7565F5] dark:border-slate-600"
                        />
                      </div>

                      <div className="flex items-center gap-3.5">
                        <StudentAvatar
                          firstName={student.firstName}
                          lastName={student.lastName}
                          gender={student.gender}
                        />

                        <button
                          type="button"
                          onClick={() => onViewStudent?.(student)}
                          title={`View details for ${fullName}`}
                          className="max-w-[220px] cursor-pointer truncate text-left text-sm font-semibold text-[#0F172A] transition-colors hover:text-[#7565F5] hover:underline hover:underline-offset-2 dark:text-white dark:hover:text-[#C4BCFF]"
                        >
                          {fullName}
                        </button>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                    {student.age}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      yrs
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      title={student.course}
                      className="inline-flex max-w-[200px] items-center truncate rounded-full bg-[#B8F3D5]/55 px-3 py-1 text-xs font-semibold text-[#17172B] dark:bg-[#B8F3D5]/15 dark:text-[#B8F3D5]"
                    >
                      {student.course}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditStudent(student)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#7565F5] transition hover:border-[#7565F5]/40 hover:bg-[#F5F3FF] dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-[#C4BCFF] dark:hover:bg-white/10"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteStudent(student)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200/90 bg-rose-50/80 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
