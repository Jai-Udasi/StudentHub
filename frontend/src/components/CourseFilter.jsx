import { Filter } from 'lucide-react';

export default function CourseFilter({ courses, selectedCourse, onChange }) {
  const options =
    selectedCourse && !courses.includes(selectedCourse)
      ? [selectedCourse, ...courses]
      : courses;

  return (
    <div className="relative flex items-center rounded-xl border border-slate-200 bg-white px-3 transition focus-within:border-[#7565F5] focus-within:ring-2 focus-within:ring-[#7565F5]/20 dark:border-slate-700/80 dark:bg-[#0E0E1D]/80">
      <Filter className="mr-2 h-4 w-4 shrink-0 text-[#7565F5] dark:text-[#B8F3D5]" />
      <select
        aria-label="Filter by course"
        value={selectedCourse}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 cursor-pointer bg-transparent pr-2 text-sm font-medium text-[#0F172A] outline-none dark:text-slate-100"
      >
        <option value="" className="dark:bg-[#17172B]">
          All Courses
        </option>
        {options.map((course) => (
          <option key={course} value={course} className="dark:bg-[#17172B]">
            {course}
          </option>
        ))}
      </select>
    </div>
  );
}
