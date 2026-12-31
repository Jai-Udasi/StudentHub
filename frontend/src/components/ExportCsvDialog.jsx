import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Layers,
  Loader2,
  X,
} from 'lucide-react';

function buildExportFilename(course) {
  if (!course) {
    return 'students-export-all.csv';
  }
  const slug = course
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `students-export-${slug || 'course'}.csv`;
}

export default function ExportCsvDialog({
  isOpen,
  courses = [],
  defaultCourse = '',
  totalStudents = 0,
  exporting = false,
  exportError = '',
  onCancel,
  onConfirm,
}) {
  const [chosenCourse, setChosenCourse] = useState(defaultCourse);

  useEffect(() => {
    if (isOpen) {
      setChosenCourse(
        defaultCourse && courses.includes(defaultCourse) ? defaultCourse : ''
      );
    }
  }, [isOpen, defaultCourse, courses]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !exporting) {
        event.preventDefault();
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, exporting, onCancel]);

  if (!isOpen) return null;

  const filename = buildExportFilename(chosenCourse);

  const options = [
    {
      value: '',
      label: 'All Courses',
      subtitle: `Export all ${totalStudents} enrolled ${totalStudents === 1 ? 'student' : 'students'}`,
      isAll: true,
    },
    ...courses.map((course) => ({
      value: course,
      label: course,
      subtitle: 'Export students enrolled in this course',
      isAll: false,
    })),
  ];

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17172B]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-csv-heading"
    >
      <div className="animate-modal-panel glass-card max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white/95 shadow-2xl dark:bg-[#17172B]/95">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 bg-[#F5F3FF]/85 px-6 py-5 dark:border-slate-800 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7565F5] text-white shadow-xs">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="export-csv-heading"
                className="text-lg font-bold text-[#0F172A] dark:text-white"
              >
                Export Students CSV
              </h2>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Choose All Courses or export a specific course-wise CSV.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={exporting}
            aria-label="Close export dialog"
            className="cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-white hover:text-[#0F172A] disabled:opacity-50 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Course Selection List */}
        <div className="p-6">
          {exportError && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{exportError}</span>
            </div>
          )}

          <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Select Export Scope
          </p>

          <div
            role="radiogroup"
            aria-label="Course export scope"
            className="max-h-64 space-y-2 overflow-y-auto pr-0.5"
          >
            {options.map(({ value, label, subtitle, isAll }) => {
              const isSelected = chosenCourse === value;
              return (
                <button
                  key={value || '__ALL__'}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={exporting}
                  onClick={() => setChosenCourse(value)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? 'border-[#7565F5] bg-[#F5F3FF] ring-2 ring-[#7565F5]/20 dark:border-[#7565F5] dark:bg-[#7565F5]/20'
                      : 'border-slate-200/80 bg-white hover:border-[#7565F5]/35 hover:bg-[#F5F3FF]/50 dark:border-slate-700/80 dark:bg-[#0E0E1D]/70 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isAll
                          ? 'bg-[#B8F3D5]/70 text-[#17172B] dark:bg-[#B8F3D5]/20 dark:text-[#B8F3D5]'
                          : 'bg-[#F5F3FF] text-[#7565F5] dark:bg-[#7565F5]/20 dark:text-[#C4BCFF]'
                      }`}
                    >
                      {isAll ? (
                        <Layers className="h-4 w-4" />
                      ) : (
                        <BookOpen className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#0F172A] dark:text-white">
                        {label}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isSelected ? (
                      <CheckCircle2 className="h-5 w-5 text-[#7565F5] dark:text-[#B8F3D5]" />
                    ) : (
                      <span className="block h-4.5 w-4.5 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Filename Preview */}
          <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-[#F5F3FF]/80 px-3.5 py-2.5 text-xs dark:bg-white/5">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              File name:
            </span>
            <code className="truncate font-mono font-semibold text-[#7565F5] dark:text-[#B8F3D5]">
              {filename}
            </code>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={exporting}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F5F3FF] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-200 dark:hover:bg-white/10"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => onConfirm(chosenCourse, filename)}
              disabled={exporting}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7565F5] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#6352E8] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {exporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Download CSV</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
