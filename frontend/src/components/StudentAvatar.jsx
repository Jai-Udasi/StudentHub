const AVATAR_PALETTE = [
  'bg-[#7565F5] text-white',
  'bg-[#17172B] text-[#B8F3D5]',
  'bg-[#4F46E5] text-white',
  'bg-[#0F766E] text-white',
  'bg-[#334155] text-white',
  'bg-[#6D28D9] text-white',
  'bg-[#0369A1] text-white',
  'bg-[#047857] text-white',
];

function getInitials(firstName = '', lastName = '') {
  const first = firstName.trim().charAt(0).toUpperCase();
  const last = lastName.trim().charAt(0).toUpperCase();
  return `${first}${last}` || '?';
}

function getColorClass(seed) {
  const text = String(seed || '');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

export default function StudentAvatar({ firstName, lastName, studentId }) {
  const initials = getInitials(firstName, lastName);
  const colorClass = getColorClass(`${studentId ?? ''}-${firstName}-${lastName}`);

  return (
    <div
      aria-hidden="true"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold tracking-wide ring-2 ring-white dark:ring-[#17172B] ${colorClass}`}
    >
      {initials}
    </div>
  );
}
