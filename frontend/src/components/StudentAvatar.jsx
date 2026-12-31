function getInitials(firstName = '', lastName = '') {
  const first = firstName.trim().charAt(0).toUpperCase();
  const last = lastName.trim().charAt(0).toUpperCase();
  return `${first}${last}` || '?';
}

const RAINBOW_STYLE = {
  backgroundImage:
    'linear-gradient(135deg, #FCA5A5 0%, #FDE68A 25%, #86EFAC 50%, #93C5FD 75%, #E9D5FF 100%)',
};

export default function StudentAvatar({ firstName, lastName, gender }) {
  const initials = getInitials(firstName, lastName);
  const normalizedGender = String(gender || '').trim().toLowerCase();

  if (normalizedGender === 'male') {
    return (
      <div
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-200 text-xs font-bold tracking-wide text-sky-900 ring-2 ring-white dark:bg-sky-300/90 dark:text-sky-950 dark:ring-[#17172B]"
      >
        {initials}
      </div>
    );
  }

  if (normalizedGender === 'female') {
    return (
      <div
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-200 text-xs font-bold tracking-wide text-pink-900 ring-2 ring-white dark:bg-pink-300/90 dark:text-pink-950 dark:ring-[#17172B]"
      >
        {initials}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      style={RAINBOW_STYLE}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold tracking-wide text-[#0F172A] ring-2 ring-white dark:ring-[#17172B]"
    >
      {initials}
    </div>
  );
}
