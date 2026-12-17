export const SegmentedSlider = ({
  options,
  value,
  onChange,
  disabled = false,
}) => {
  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );

  return (
    <div
      className="relative grid bg-[#edeae3] p-1 rounded-xl border border-black/[0.04]"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1 bottom-1 left-1 rounded-lg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          disabled
            ? 'bg-white/60 shadow-none'
            : 'bg-white shadow-xs ring-1 ring-black/15'
        }`}
        style={{
          width: `calc((100% - 8px) / ${options.length})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />

      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isActive}
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 py-2.5 px-1.5 sm:px-2 rounded-lg text-[12.5px] sm:text-[13.5px] font-medium transition-colors duration-200 ${
              disabled
                ? 'text-[#a39e95] cursor-not-allowed'
                : isActive
                  ? 'text-gray-900 cursor-pointer'
                  : 'text-[#6b665e] hover:text-[#22201d] cursor-pointer'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

export const ToggleSwitch = ({ enabled, disabled = false, onToggle, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={enabled}
    aria-label={label}
    disabled={disabled}
    onClick={onToggle}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300 ease-out ${
      disabled
        ? 'bg-[#e6e2da] cursor-not-allowed'
        : enabled
          ? 'bg-gray-900 cursor-pointer'
          : 'bg-[#d8d3c9] hover:bg-[#cbc5ba] cursor-pointer'
    }`}
  >
    <span
      aria-hidden="true"
      className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        enabled && !disabled ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);
