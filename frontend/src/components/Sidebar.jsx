import {
  GraduationCap,
  LayoutDashboard,
  Settings,
  Users,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
}) {
  const handleSelect = (tabId) => {
    onSelectTab(tabId);
    onClose();
  };

  const sidebarContent = (
    <div className="sidebar-glass flex h-full w-64 flex-col justify-between p-5 text-slate-100">
      <div>
        {/* Brand Logo */}
        <div className="mb-8 flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7565F5] text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-lg font-bold tracking-tight text-white">
                StudentHub
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B8F3D5]" />
                Campus Admin Portal
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400/80">
          Navigation
        </p>
        <nav className="space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className={`group relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#7565F5] text-white shadow-xs'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 h-5 w-1 rounded-full bg-[#B8F3D5]"
                  />
                )}
                <Icon
                  className={`h-4.5 w-4.5 ${
                    isActive
                      ? 'text-[#B8F3D5]'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Admin Profile Card */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#B8F3D5] text-xs font-bold text-[#17172B]">
            RI
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              Dr. Rajesh Iyer
            </p>
            <p className="truncate text-xs text-slate-400">
              Academic Registrar
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex">
        {sidebarContent}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#17172B]/55 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-50 flex h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
