import { useEffect } from 'react';
import { AlertCircle, AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import StudentAvatar from './StudentAvatar';

export default function DeleteDialog({
  isOpen,
  student,
  deleting,
  deleteError,
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) {
        event.preventDefault();
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, deleting, onCancel]);

  if (!isOpen || !student) return null;

  const fullName = `${student.firstName} ${student.lastName}`;

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17172B]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-heading"
    >
      <div className="animate-modal-panel glass-card max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white/95 shadow-2xl dark:bg-[#17172B]/95">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/30">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h2
                id="delete-dialog-heading"
                className="text-lg font-bold text-[#0F172A] dark:text-white"
              >
                Delete Student
              </h2>
              <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                Are you sure you want to delete this student?
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                This action permanently removes the record from MongoDB. Student
                IDs are never reused.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F5F3FF]/80 px-4 py-3 dark:border-slate-800 dark:bg-[#0E0E1D]/70">
            <div className="flex min-w-0 items-center gap-3">
              <StudentAvatar
                firstName={student.firstName}
                lastName={student.lastName}
                studentId={student.studentId}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#0F172A] dark:text-white">
                  {fullName}
                </p>
                <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                  {student.course}
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#7565F5] ring-1 ring-[#7565F5]/20 dark:bg-[#17172B] dark:text-[#C4BCFF]">
              #{student.studentId}
            </span>
          </div>

          {deleteError && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{deleteError}</span>
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={deleting}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F5F3FF] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-200 dark:hover:bg-white/10"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  <span>Yes, Delete Student</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
