import { useEffect, useRef } from 'react';
import { BookOpen, Calendar, User, UserPlus, UserPen, X } from 'lucide-react';

export default function StudentForm({
  isOpen,
  mode,
  editingStudentId,
  values,
  errors,
  existingCourses = [],
  onChange,
  onSubmit,
  onClose,
}) {
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const focusTimer = setTimeout(() => {
      firstInputRef.current?.focus();
    }, 30);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditMode = mode === 'edit';
  const heading = isEditMode ? 'Edit Student' : 'Add Student';
  const subtitle = isEditMode
    ? 'Update the student details below. You will review changes before saving.'
    : 'Enter the new student details. You will preview them before saving to MongoDB.';
  const submitLabel = isEditMode ? 'Save Changes' : 'Add Student';

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#17172B]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-heading"
    >
      <div className="animate-modal-panel glass-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white/95 shadow-2xl dark:bg-[#17172B]/95">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 bg-[#F5F3FF]/85 px-6 py-5 dark:border-slate-800 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7565F5] text-white shadow-xs">
              {isEditMode ? (
                <UserPen className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="student-form-heading"
                  className="text-lg font-bold text-[#0F172A] dark:text-white"
                >
                  {heading}
                </h2>
                {isEditMode && editingStudentId && (
                  <span className="rounded-lg bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#7565F5] ring-1 ring-[#7565F5]/25 dark:bg-[#0E0E1D] dark:text-[#B8F3D5]">
                    #{editingStudentId}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-white hover:text-[#0F172A] dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} noValidate className="space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-firstName"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <User className="h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5]" />
                First Name <span className="text-rose-500">*</span>
              </label>
              <input
                ref={firstInputRef}
                id="student-firstName"
                name="firstName"
                type="text"
                maxLength={100}
                value={values.firstName}
                onChange={(e) => onChange('firstName', e.target.value)}
                placeholder="e.g. John"
                aria-invalid={Boolean(errors.firstName)}
                className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 outline-none transition dark:bg-[#0E0E1D] dark:text-white ${
                  errors.firstName
                    ? 'border-rose-400 ring-2 ring-rose-500/15'
                    : 'border-slate-200 focus:border-[#7565F5] focus:ring-2 focus:ring-[#7565F5]/20 dark:border-slate-700'
                }`}
              />
              {errors.firstName && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {errors.firstName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-lastName"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <User className="h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5]" />
                Last Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="student-lastName"
                name="lastName"
                type="text"
                maxLength={100}
                value={values.lastName}
                onChange={(e) => onChange('lastName', e.target.value)}
                placeholder="e.g. Doe"
                aria-invalid={Boolean(errors.lastName)}
                className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 outline-none transition dark:bg-[#0E0E1D] dark:text-white ${
                  errors.lastName
                    ? 'border-rose-400 ring-2 ring-rose-500/15'
                    : 'border-slate-200 focus:border-[#7565F5] focus:ring-2 focus:ring-[#7565F5]/20 dark:border-slate-700'
                }`}
              />
              {errors.lastName && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {errors.lastName}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-age"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <Calendar className="h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5]" />
                Age <span className="text-rose-500">*</span>
              </label>
              <input
                id="student-age"
                name="age"
                type="number"
                min="1"
                max="150"
                step="1"
                value={values.age}
                onChange={(e) => onChange('age', e.target.value)}
                placeholder="e.g. 20"
                aria-invalid={Boolean(errors.age)}
                className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 outline-none transition dark:bg-[#0E0E1D] dark:text-white ${
                  errors.age
                    ? 'border-rose-400 ring-2 ring-rose-500/15'
                    : 'border-slate-200 focus:border-[#7565F5] focus:ring-2 focus:ring-[#7565F5]/20 dark:border-slate-700'
                }`}
              />
              {errors.age && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {errors.age}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-course"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#7565F5] dark:text-[#B8F3D5]" />
                Course <span className="text-rose-500">*</span>
              </label>
              <input
                id="student-course"
                name="course"
                type="text"
                maxLength={120}
                list="studenthub-course-suggestions"
                value={values.course}
                onChange={(e) => onChange('course', e.target.value)}
                placeholder="e.g. Computer Science"
                aria-invalid={Boolean(errors.course)}
                className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 outline-none transition dark:bg-[#0E0E1D] dark:text-white ${
                  errors.course
                    ? 'border-rose-400 ring-2 ring-rose-500/15'
                    : 'border-slate-200 focus:border-[#7565F5] focus:ring-2 focus:ring-[#7565F5]/20 dark:border-slate-700'
                }`}
              />
              {existingCourses.length > 0 && (
                <datalist id="studenthub-course-suggestions">
                  {existingCourses.map((courseOption) => (
                    <option key={courseOption} value={courseOption} />
                  ))}
                </datalist>
              )}
              {errors.course && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {errors.course}
                </p>
              )}
            </div>
          </div>

          <p className="rounded-xl bg-[#F5F3FF] px-3.5 py-2.5 text-xs font-medium text-slate-600 dark:bg-white/5 dark:text-slate-400">
            {isEditMode
              ? `Student ID #${editingStudentId} is managed by the backend and cannot be modified.`
              : 'A unique numeric Student ID will be automatically generated by the backend upon confirmation.'}
          </p>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/70 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-[#F5F3FF] hover:text-[#0F172A] dark:border-slate-700 dark:bg-[#0E0E1D] dark:text-slate-300 dark:hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-[#7565F5] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#6352E8]"
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
