import { Filter } from 'lucide-react';
import SelectDropdown from './SelectDropdown';

export default function CourseFilter({ courses, selectedCourse, onChange }) {
  const courseList =
    selectedCourse && !courses.includes(selectedCourse)
      ? [selectedCourse, ...courses]
      : courses;

  const options = [
    { value: '', label: 'All Courses' },
    ...courseList.map((course) => ({ value: course, label: course })),
  ];

  return (
    <div className="h-10">
      <SelectDropdown
        ariaLabel="Filter by course"
        value={selectedCourse}
        options={options}
        onChange={onChange}
        icon={Filter}
        buttonClassName="rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#0F172A] hover:border-[#7565F5]/40 hover:bg-[#F5F3FF]/60 dark:border-slate-700/80 dark:bg-[#0E0E1D]/80 dark:text-slate-100 dark:hover:bg-white/10"
        menuClassName="min-w-[180px]"
      />
    </div>
  );
}
