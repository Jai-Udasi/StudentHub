import { useEffect } from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  Hash,
  History,
  Pencil,
  X,
} from 'lucide-react';
import StudentAvatar from './StudentAvatar';

function formatTimestamp(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function StudentDetailsModal({
  student,
  onClose,
  onEdit,
}) {
  useEffect(() => {
    if (!student) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, onClose]);

  if (!student) return null;

  const fullName = `${student.firstName} ${student.lastName}`;

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17172B]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-details-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-panel glass-card max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white/95 shadow-2xl dark:bg-[#17172B]/95">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 bg-[#F5F3FF]/85 px-6 py-5 dark:border-slate-800 dark:bg-white/5">
          <div className="flex min-w-0 items-center gap-3.5">
            <StudentAvatar
              firstName={student.firstName}
              lastName={student.lastName}
              gender={student.gender}
            />
            <div className="min-w-0">
              <h2
                id="student-details-heading"
                className="truncate text-lg font-bold text-[#0F172A] dark:text-white"
              >
                {fullName}
              </h2>
              <span className="mt-0.5 inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#7565F5] ring-1 ring-[#7565F5]/20 dark:bg-[#0E0E1D] dark:text-[#C4BCFF]">
                <Hash className="h-3 w-3" />
                {student.studentId}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close student details"
            className="cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-white hover:text-[#0F172A] dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Details Body */}
        <div className="p-6">
          <dl className="divide-y divide-slate-200/70 rounded-xl border border-slate-200/80 bg-[#F5F3FF]/65 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0E0E1D]/70">
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="inline-flex items-center gap-2 font-semibold text-slate-500 dark:text-slate-400">
                <Hash className="h-4 w-4 text-[#7565F5] dark:text-[#B8F3D5]" />
                Student ID
              </dt>
              <dd className="font-mono font-bold text-[#7565F5] dark:text-[#C4BCFF]">
                #{student.studentId}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="inline-flex items-center gap-2 font-semibold text-slate-500 dark:text-slate-400">
                <BookOpen className="h-4 w-4 text-[#7565F5] dark:text-[#B8F3D5]" />
                Course
              </dt>
              <dd>
                <span className="inline-flex items-center rounded-full bg-[#B8F3D5]/60 px-3 py-0.5 text-xs font-semibold text-[#17172B] dark:bg-[#B8F3D5]/15 dark:text-[#B8F3D5]">
                  {student.course}
                </span>
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="inline-flex items-center gap-2 font-semibold text-slate-500 dark:text-slate-400">
                <Calendar className="h-4 w-4 text-[#7565F5] dark:text-[#B8F3D5]" />
                Age
              </dt>
              <dd className="font-bold tabular-nums text-[#0F172A] dark:text-white">
                {student.age} yrs
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="inline-flex items-center gap-2 font-semibold text-slate-500 dark:text-slate-400">
                <Clock className="h-4 w-4 text-[#7565F5] dark:text-[#B8F3D5]" />
                Enrolled Date
              </dt>
              <dd className="text-right text-xs font-semibold text-[#0F172A] sm:text-sm dark:text-slate-200">
                {formatTimestamp(student.createdAt)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <dt className="inline-flex items-center gap-2 font-semibold text-slate-500 dark:text-slate-400">
                <History className="h-4 w-4 text-[#7565F5] dark:text-[#B8F3D5]" />
                Last Updated
              </dt>
              <dd className="text-right text-xs font-semibold text-[#0F172A] sm:text-sm dark:text-slate-200">
                {formatTimestamp(student.updatedAt)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex items-center justify-end gap-2.5">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(student);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#7565F5] transition hover:border-[#7565F5]/40 hover:bg-[#F5F3FF] dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-[#C4BCFF] dark:hover:bg-white/10"
              >
                <Pencil className="h-4 w-4" />
                Edit Student
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl bg-[#7565F5] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#6352E8]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
