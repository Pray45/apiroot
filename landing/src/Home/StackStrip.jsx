const stackItems = [
  {
    name: 'Node.js',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" aria-hidden="true">
        <path
          d="M12 2.2 20.5 7.1v9.8L12 21.8 3.5 16.9V7.1L12 2.2Z"
          fill="#339933"
        />
        <path
          d="M9.5 15.2V8.8l5 6.4V8.8"
          stroke="#fff"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'Express 5',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#1f1f1f" />
        <path
          d="M7.5 15.2 11 8.8l3.5 6.4M16.5 8.8l-3 6.4"
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'TypeScript',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="#3178c6" />
        <text
          x="12"
          y="16.2"
          textAnchor="middle"
          fill="#fff"
          fontSize="10"
          fontWeight="700"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          TS
        </text>
      </svg>
    ),
  },
  {
    name: 'JavaScript',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="#f7df1e" />
        <text
          x="12.5"
          y="16.4"
          textAnchor="middle"
          fill="#1f1f1f"
          fontSize="10"
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          JS
        </text>
      </svg>
    ),
  },
  {
    name: 'MongoDB',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" aria-hidden="true">
        <path
          d="M12.3 2.6c-.2-.3-.4-.3-.6 0C9.4 6 7.5 9.1 7.5 12.6c0 3.2 1.8 5.8 4 7.1v1.9h1v-1.9c2.2-1.3 4-3.9 4-7.1 0-3.5-1.9-6.6-4.2-10Z"
          fill="#16a34a"
        />
        <path d="M12 7v12.2" stroke="#dcfce7" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'PostgreSQL',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#336791" />
        <path
          d="M8.5 13.5c0-3.2 1.7-5.5 3.8-5.5 2 0 3.7 1.8 3.7 4.7 0 2.1-.9 4-2.5 4-.8 0-1.2-.5-1.3-1.4l-.2 2.4h-1.6l-.3-3.1c-.9.3-1.6-.2-1.6-1.1Z"
          stroke="#fff"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'Neon',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#0f172a" />
        <path
          d="M7.5 16.5v-9l6.5 6.8V7.5l2.5 2v7l-6.5-6.8v6.8h-2.5Z"
          fill="#00e599"
        />
      </svg>
    ),
  },
  {
    name: 'Supabase',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" aria-hidden="true">
        <path
          d="M13.5 2.5 5.4 13.3c-.5.7 0 1.7.9 1.7h5.4l-1.2 6.5 8.1-10.8c.5-.7 0-1.7-.9-1.7h-5.4l1.2-6.5Z"
          fill="#3ecf8e"
        />
      </svg>
    ),
  },
  {
    name: 'JWT Auth',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" aria-hidden="true">
        <path
          d="M12 2.8 19 5.8v5.5c0 4.6-3 8.6-7 9.9-4-1.3-7-5.3-7-9.9V5.8l7-3Z"
          fill="#2563eb"
        />
        <path
          d="m9.5 12 1.8 1.8 3.4-3.6"
          stroke="#fff"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'Docker',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" aria-hidden="true">
        <rect x="6" y="9" width="3" height="2.6" rx="0.4" fill="#2496ed" />
        <rect x="9.6" y="9" width="3" height="2.6" rx="0.4" fill="#2496ed" />
        <rect x="13.2" y="9" width="3" height="2.6" rx="0.4" fill="#2496ed" />
        <rect x="9.6" y="5.8" width="3" height="2.6" rx="0.4" fill="#2496ed" />
        <path
          d="M3.5 12.6h14.4c1.2 0 2.3-.5 3-1.4-.5 4.2-3.4 7.3-8.5 7.3-4.9 0-8.2-2.5-8.9-5.9Z"
          fill="#2496ed"
        />
      </svg>
    ),
  },
];

const StackTrack = ({ hidden = false }) => (
  <div
    className="flex shrink-0 items-center gap-12 sm:gap-16 pr-12 sm:pr-16"
    aria-hidden={hidden || undefined}
  >
    {stackItems.map((item) => (
      <div
        key={`${hidden ? 'clone-' : ''}${item.name}`}
        className="inline-flex items-center gap-2.5 text-[#37342f] text-[15px] font-medium whitespace-nowrap select-none"
      >
        <span className="shrink-0 flex items-center justify-center">
          {item.icon}
        </span>
        <span>{item.name}</span>
      </div>
    ))}
  </div>
);

const StackStrip = () => {
  return (
    <section className="w-full bg-white pt-16 pb-16 sm:pt-24 sm:pb-20 md:pt-40 md:pb-36 px-4 sm:px-6">
      <div className="max-w-[1380px] mx-auto text-center">
        <p className="text-[12.5px] sm:text-[13px] text-[#7b766e] tracking-wide mb-8 sm:mb-11">
          Built with production stacks
        </p>

        <div
          className="relative w-full overflow-hidden"
          style={{
            maskImage:
              'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
          }}
        >
          <div className="animate-stack-marquee items-center">
            <StackTrack />
            <StackTrack hidden />
          </div>
        </div>
      </div>
    </section>
  );
};

export default StackStrip;
