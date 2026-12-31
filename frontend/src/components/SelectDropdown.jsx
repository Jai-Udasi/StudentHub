import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function SelectDropdown({
  value,
  options,
  onChange,
  ariaLabel,
  prefix = '',
  icon: Icon = null,
  disabled = false,
  placement = 'bottom',
  buttonClassName = '',
  menuClassName = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption =
    options.find((opt) => String(opt.value) === String(value)) || options[0];

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-flex h-full items-center">
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex h-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap outline-none transition disabled:cursor-not-allowed disabled:opacity-60 ${buttonClassName}`}
      >
        <span className="inline-flex items-center gap-2">
          {Icon && (
            <Icon className="h-4 w-4 shrink-0 text-[#7565F5] dark:text-[#B8F3D5]" />
          )}
          <span className="leading-none">
            {prefix}
            {selectedOption?.label}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#7565F5] dark:text-[#B8F3D5]' : ''
          }`}
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute left-0 z-40 max-h-60 min-w-full overflow-y-auto rounded-xl border border-slate-200/90 bg-white/95 p-1.5 shadow-xl backdrop-blur-xl dark:border-slate-700/90 dark:bg-[#17172B]/98 ${
            placement === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          } ${menuClassName}`}
        >
          {options.map((option) => {
            const isSelected = String(option.value) === String(value);
            return (
              <li key={String(option.value)} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs font-medium whitespace-nowrap transition sm:text-sm ${
                    isSelected
                      ? 'bg-[#F5F3FF] font-semibold text-[#7565F5] dark:bg-[#7565F5]/20 dark:text-[#C4BCFF]'
                      : 'text-[#0F172A] hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#7565F5] dark:text-[#B8F3D5]" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
