import { useEffect, useRef, useState } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import {
  Check,
  Code2,
  Copy,
  Database,
  FileCode2,
  FolderTree,
  Gauge,
  Layers,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

const accordionSteps = [
  {
    id: '01',
    shortLabel: 'Interactive CLI setup',
    title: 'Interactive CLI setup',
    description:
      'Answer guided prompts or pass flags—pick JavaScript or TypeScript without copying boilerplate.',
    visual: (
      <div className="w-full h-full rounded-2xl bg-[#272522] border border-black/15 p-6 sm:p-7 flex flex-col justify-between text-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5 text-[12px] font-code text-gray-400">
          <div className="flex items-center gap-2">
            <Terminal size={13} className="text-[#60a5fa]" />
            <span>npx apiroot my-api</span>
          </div>
          <span>src/prompts.ts</span>
        </div>

        <div className="my-auto py-4 space-y-3 font-code text-[12.5px] sm:text-[13px]">
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-300">
              <span className="text-[#60a5fa]">?</span> Select language
            </span>
            <span className="text-white font-medium">
              &rsaquo; TypeScript <span className="text-gray-500 ml-2">JavaScript</span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-300">
              <span className="text-[#60a5fa]">?</span> Select database
            </span>
            <span className="text-white font-medium">
              &rsaquo; PostgreSQL <span className="text-gray-500 ml-2">MongoDB</span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-300">
              <span className="text-[#60a5fa]">?</span> PostgreSQL provider
            </span>
            <span className="text-white font-medium">
              &rsaquo; Neon <span className="text-gray-500 ml-2">Supabase</span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-300">
              <span className="text-[#60a5fa]">?</span> Include JWT auth?
            </span>
            <span className="text-white font-medium">
              &rsaquo; Yes <span className="text-gray-500 ml-2">No</span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-300">
              <span className="text-[#60a5fa]">?</span> Max requests (15m)
            </span>
            <span className="text-[#93c5fd] font-medium">
              10 auth / 300 general
            </span>
          </div>
        </div>

        <div className="pt-3.5 border-t border-white/10 flex items-center justify-between text-[11.5px] font-code text-gray-400">
          <span>Interactive or --yes / flags</span>
          <span>Node &gt;= 18</span>
        </div>
      </div>
    ),
  },
  {
    id: '02',
    shortLabel: 'Database & auth stack',
    title: 'Pick your database & auth',
    description:
      'Wire MongoDB (Mongoose) or PostgreSQL (Neon or Supabase) with optional JWT auth and rate limits.',
    visual: (
      <div className="w-full h-full rounded-2xl bg-gradient-to-br from-[#eef3fa] via-white to-[#f7f5f1] border border-black/[0.07] p-6 sm:p-7 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between text-[12px] font-code text-[#5e584f] pb-3.5 border-b border-black/[0.06]">
          <span className="inline-flex items-center gap-2 font-medium text-[#22201d]">
            <Layers size={14} className="text-[#1e68eb]" />
            <span>Express 5 Pipeline</span>
          </span>
          <span>/api/v1</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-auto py-3">
          <div className="rounded-xl bg-white border border-black/[0.07] p-4 shadow-xs">
            <div className="text-[11px] font-code uppercase tracking-wider text-[#1e68eb] mb-1.5">
              Database Layer
            </div>
            <div className="text-[14px] font-medium text-[#22201d] mb-1">
              MongoDB or PostgreSQL
            </div>
            <p className="text-[12px] text-[#6b665e] leading-relaxed">
              Mongoose retries &amp; sessions, or pooled pg for Neon and Supabase.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-black/[0.07] p-4 shadow-xs">
            <div className="text-[11px] font-code uppercase tracking-wider text-[#1e68eb] mb-1.5">
              Auth &amp; Limits
            </div>
            <div className="text-[14px] font-medium text-[#22201d] mb-1">
              JWT + Rate Limiting
            </div>
            <p className="text-[12px] text-[#6b665e] leading-relaxed">
              Access/refresh tokens, bcryptjs hashes, and 15m throttling windows.
            </p>
          </div>

          <div className="sm:col-span-2 rounded-xl bg-white border border-black/[0.07] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[12px] font-code text-[#3f3b36]">
            <span>GET /api/v1/health</span>
            <span className="text-[#6b665e]">+ /api/v1/users/* (when auth enabled)</span>
          </div>
        </div>

        <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between text-[11.5px] font-code text-[#6b665e]">
          <span>src/config/database.ts</span>
          <span>src/middlewares/security.ts</span>
        </div>
      </div>
    ),
  },
  {
    id: '03',
    shortLabel: 'Pruned project output',
    title: 'Clean, pruned output',
    description:
      'Unused auth, database, and rate-limit files are stripped automatically before writing your backend.',
    visual: (
      <div className="w-full h-full rounded-2xl bg-white border border-black/[0.07] p-6 sm:p-7 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between text-[12px] font-code text-[#5e584f] pb-3.5 border-b border-black/[0.06]">
          <span className="inline-flex items-center gap-2 font-medium text-[#22201d]">
            <FolderTree size={14} className="text-[#1e68eb]" />
            <span>my-api/</span>
          </span>
          <span>TS or ESM JS</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto py-3 font-code text-[12px]">
          {[
            { path: 'src/config/env.ts', note: 'validateEnv() startup checks' },
            { path: 'src/routes/index.ts', note: 'Tailored to selected auth' },
            { path: 'src/models/user-model.ts', note: 'Mongoose or pg queries' },
            { path: 'test/test-server.ts', note: 'Live API & security suite' },
            { path: '.env.example', note: 'MONGO_URL / DATABASE_URL' },
            { path: 'Dockerfile', note: 'Container build config' },
          ].map((file) => (
            <div
              key={file.path}
              className="rounded-lg bg-[#faf9f6] border border-black/[0.06] px-3 py-2.5 flex items-center justify-between gap-2"
            >
              <span className="inline-flex items-center gap-1.5 text-[#22201d] font-medium truncate">
                <FileCode2 size={12} className="text-[#1e68eb] shrink-0" />
                <span className="truncate">{file.path}</span>
              </span>
              <span className="text-[11px] text-[#6b665e] shrink-0 hidden xl:inline">
                {file.note}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between text-[11.5px] font-code text-[#6b665e]">
          <span>cp .env.example .env</span>
          <span>npm run dev</span>
        </div>
      </div>
    ),
  },
];

const SegmentedSlider = ({ options, value, onChange, disabled = false }) => {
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
            : 'bg-white shadow-xs ring-1 ring-[#1e68eb]/15'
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
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 py-2.5 px-2 rounded-lg text-[13.5px] font-medium transition-colors duration-200 ${
              disabled
                ? 'text-[#a39e95] cursor-not-allowed'
                : isActive
                  ? 'text-[#1e68eb] cursor-pointer'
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

const ToggleSwitch = ({ enabled, disabled = false, onToggle, label }) => (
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
          ? 'bg-[#1e68eb] cursor-pointer'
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

const HowItWorks = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [lang, setLang] = useState('ts');
  const [db, setDb] = useState('neon');
  const [auth, setAuth] = useState(true);
  const [rateLimit, setRateLimit] = useState(true);
  const [authMax, setAuthMax] = useState(10);
  const [maxReq, setMaxReq] = useState(300);
  const [copied, setCopied] = useState(false);

  const scrollTrackRef = useRef(null);
  const mobileStepRefs = useRef([]);

  useEffect(() => {
    let frameId = null;

    const updateFromScroll = () => {
      frameId = null;
      if (window.innerWidth < 768) return;
      const track = scrollTrackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return;

      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const nextStep = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
      setActiveStep((prev) => (prev === nextStep ? prev : nextStep));
    };

    const onScroll = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (window.innerWidth >= 768) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-step-index'));
            if (!Number.isNaN(idx)) setActiveStep(idx);
          }
        }
      },
      { rootMargin: '-35% 0px -35% 0px', threshold: 0.1 }
    );

    mobileStepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleSelectDesktopStep = (index) => {
    setActiveStep(index);
    const track = scrollTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    if (scrollable <= 0) return;

    const targetRatios = [0.1, 0.5, 0.9];
    const targetY =
      window.scrollY + rect.top + targetRatios[index] * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const getTokens = () => {
    const tokens = [
      { text: 'npx', kind: 'base' },
      { text: 'apiroot', kind: 'brand' },
      { text: 'my-api', kind: 'arg' },
      { text: `--${lang}`, kind: 'flag' },
    ];

    if (db === 'mongodb') {
      tokens.push({ text: '--db', kind: 'flag' });
      tokens.push({ text: 'mongodb', kind: 'value' });
    } else {
      tokens.push({ text: '--db', kind: 'flag' });
      tokens.push({ text: 'postgresql', kind: 'value' });
      tokens.push({ text: '--pg-provider', kind: 'flag' });
      tokens.push({ text: db, kind: 'value' });
    }

    if (auth) {
      tokens.push({ text: '--auth', kind: 'flag' });
      if (rateLimit) {
        tokens.push({ text: '--rate-limit', kind: 'flag' });
        tokens.push({ text: '--auth-max', kind: 'flag' });
        tokens.push({ text: String(authMax), kind: 'value' });
        tokens.push({ text: '--max-requests', kind: 'flag' });
        tokens.push({ text: String(maxReq), kind: 'value' });
      } else {
        tokens.push({ text: '--no-rate-limit', kind: 'muted' });
      }
    } else {
      tokens.push({ text: '--no-auth', kind: 'muted' });
    }

    return tokens;
  };

  const tokens = getTokens();
  const command = tokens.map((t) => t.text).join(' ');

  const handleCopy = async () => {
    const ok = await copyToClipboard(command);
    setCopied(ok);
    if (ok) {
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const dbLabel =
    db === 'mongodb' ? 'MongoDB' : db === 'neon' ? 'Neon PG' : 'Supabase';

  return (
    <section className="w-full pt-24 pb-24 md:pt-32 md:pb-32 px-6 bg-white">
      <div className="max-w-[1080px] mx-auto">
        {/* Interactive CLI command builder — placed first */}
        <div
          id="stack-builder"
          className="scroll-mt-24 rounded-3xl border border-black/[0.06] bg-[#f4f2ee] p-7 sm:p-10 md:p-11 mb-28 md:mb-36"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-9">
            <div>
              <h3 className="text-[26px] sm:text-[30px] leading-[1.2] font-normal tracking-[-0.02em] text-[#22201d]">
                Build your{' '}
                <span className="font-pixel">CLI command</span>
              </h3>
              <p className="mt-2.5 text-[15px] text-[#6b665e] leading-relaxed">
                Toggle your stack options to assemble a ready-to-run command.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 bg-[#1e68eb] hover:bg-[#1a5cd3] text-white text-[14px] font-medium px-5 py-3 rounded-xl shadow-xs transition-all duration-200 active:scale-[0.97] self-start cursor-pointer"
            >
              {copied ? (
                <Check size={16} className="animate-flag-pop" />
              ) : (
                <Copy size={15} />
              )}
              <span>{copied ? 'Copied' : 'Copy Command'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-7">
            {/* Language card */}
            <div className="bg-white rounded-2xl p-6 border border-black/[0.06] shadow-xs transition-all duration-300 hover:border-black/[0.12]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 text-[#22201d]">
                  <Code2 size={15} className="text-[#6b665e]" />
                  <span className="text-[14px] font-medium">Language</span>
                </div>
                <span
                  key={lang}
                  className="text-[11.5px] font-code text-[#6b665e] animate-flag-pop"
                >
                  --{lang}
                </span>
              </div>

              <SegmentedSlider
                value={lang}
                onChange={setLang}
                options={[
                  { value: 'ts', label: 'TypeScript' },
                  { value: 'js', label: 'JavaScript' },
                ]}
              />
            </div>

            {/* Database card */}
            <div className="bg-white rounded-2xl p-6 border border-black/[0.06] shadow-xs transition-all duration-300 hover:border-black/[0.12]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 text-[#22201d]">
                  <Database size={15} className="text-[#6b665e]" />
                  <span className="text-[14px] font-medium">Database</span>
                </div>
                <span
                  key={db}
                  className="text-[11.5px] font-code text-[#6b665e] animate-flag-pop"
                >
                  {dbLabel}
                </span>
              </div>

              <SegmentedSlider
                value={db}
                onChange={setDb}
                options={[
                  { value: 'mongodb', label: 'MongoDB' },
                  { value: 'neon', label: 'Neon PG' },
                  { value: 'supabase', label: 'Supabase' },
                ]}
              />
            </div>

            {/* Auth & Rate Limit card */}
            <div className="bg-white rounded-2xl p-6 border border-black/[0.06] shadow-xs transition-all duration-300 hover:border-black/[0.12]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 text-[#22201d]">
                  <ShieldCheck size={15} className="text-[#6b665e]" />
                  <span className="text-[14px] font-medium">
                    JWT Auth &amp; Rate Limiting
                  </span>
                </div>
                <span
                  key={String(auth)}
                  className="text-[11.5px] font-code text-[#6b665e] animate-flag-pop"
                >
                  {auth ? '--auth' : '--no-auth'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center justify-between gap-3 bg-[#f4f2ee]/80 border border-black/[0.05] rounded-xl px-3.5 py-2.5 transition-colors duration-200">
                  <span className="text-[13px] font-medium text-[#22201d]">
                    JWT Auth
                  </span>
                  <ToggleSwitch
                    enabled={auth}
                    onToggle={() => setAuth(!auth)}
                    label="Toggle JWT authentication"
                  />
                </div>

                <div
                  className={`flex items-center justify-between gap-3 bg-[#f4f2ee]/80 border border-black/[0.05] rounded-xl px-3.5 py-2.5 transition-opacity duration-300 ${
                    !auth ? 'opacity-55' : 'opacity-100'
                  }`}
                >
                  <span className="text-[13px] font-medium text-[#22201d]">
                    Rate Limit
                  </span>
                  <ToggleSwitch
                    enabled={rateLimit}
                    disabled={!auth}
                    onToggle={() => setRateLimit(!rateLimit)}
                    label="Toggle rate limiting"
                  />
                </div>
              </div>
            </div>

            {/* Max Requests card */}
            <div
              className={`bg-white rounded-2xl p-6 border border-black/[0.06] shadow-xs transition-all duration-300 ${
                !auth || !rateLimit
                  ? 'opacity-55'
                  : 'opacity-100 hover:border-black/[0.12]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 text-[#22201d]">
                  <Gauge size={15} className="text-[#6b665e]" />
                  <span className="text-[14px] font-medium">
                    Max Requests / 15m
                  </span>
                </div>
                <span
                  key={`${auth}-${rateLimit}-${authMax}-${maxReq}`}
                  className="text-[11.5px] font-code text-[#6b665e] animate-flag-pop"
                >
                  {auth && rateLimit ? `${authMax} auth / ${maxReq} req` : 'Bypassed'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-[38%]">
                  <SegmentedSlider
                    value={authMax}
                    onChange={setAuthMax}
                    disabled={!auth || !rateLimit}
                    options={[
                      { value: 10, label: '10' },
                      { value: 20, label: '20' },
                    ]}
                  />
                </div>
                <span className="text-[#b6b0a6] text-xs select-none">/</span>
                <div className="flex-1">
                  <SegmentedSlider
                    value={maxReq}
                    onChange={setMaxReq}
                    disabled={!auth || !rateLimit}
                    options={[
                      { value: 100, label: '100' },
                      { value: 300, label: '300' },
                      { value: 500, label: '500' },
                    ]}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Light Dashboard CLI Window */}
          <div className="rounded-2xl bg-white border border-black/[0.08] p-5 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-black/[0.06]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#dedad2]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#dedad2]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#dedad2]" />
                </div>
                <div className="flex items-center gap-2 text-[12px] font-code text-[#5e584f]">
                  <Terminal size={13} className="text-[#6b665e]" />
                  <span>apiroot — cli</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#f4f2ee] hover:bg-[#eae6de] border border-black/[0.06] text-[11.5px] font-code text-[#22201d] transition-colors cursor-pointer"
                aria-label="Copy generated command"
              >
                {copied ? (
                  <>
                    <Check size={11} className="text-[#1e68eb]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={11} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="rounded-xl bg-[#faf9f6] border border-black/[0.06] px-5 py-4 font-code text-[13px] sm:text-[14px] overflow-x-auto">
              <div className="flex items-center flex-wrap gap-x-2 gap-y-1.5 leading-relaxed">
                <span className="text-[#1e68eb] font-semibold select-none">$</span>
                {tokens.map((token, idx) => {
                  const colorClass =
                    token.kind === 'brand'
                      ? 'text-[#22201d] font-semibold'
                      : token.kind === 'flag'
                        ? 'text-[#1e68eb]'
                        : token.kind === 'value'
                          ? 'text-[#22201d] font-medium'
                          : token.kind === 'muted'
                            ? 'text-[#7b766e]'
                            : 'text-[#3f3b36]';
                  return (
                    <span
                      key={`${idx}-${token.text}`}
                      style={{ animationDelay: `${idx * 20}ms` }}
                      className={`animate-flag-pop ${colorClass}`}
                    >
                      {token.text}
                    </span>
                  );
                })}
                <span
                  aria-hidden="true"
                  className="inline-block w-2 h-4 bg-[#1e68eb] rounded-[1px] animate-cursor-blink ml-0.5 align-middle"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
              <div className="rounded-lg bg-[#faf9f6] border border-black/[0.06] px-3 py-2 flex items-center justify-between text-[11.5px] font-code">
                <span className="text-[#7b766e]">LANG</span>
                <span key={lang} className="text-[#22201d] font-medium animate-flag-pop">
                  {lang.toUpperCase()}
                </span>
              </div>
              <div className="rounded-lg bg-[#faf9f6] border border-black/[0.06] px-3 py-2 flex items-center justify-between text-[11.5px] font-code">
                <span className="text-[#7b766e]">DB</span>
                <span key={db} className="text-[#22201d] font-medium animate-flag-pop">
                  {dbLabel}
                </span>
              </div>
              <div className="rounded-lg bg-[#faf9f6] border border-black/[0.06] px-3 py-2 flex items-center justify-between text-[11.5px] font-code">
                <span className="text-[#7b766e]">AUTH</span>
                <span
                  key={String(auth)}
                  className="text-[#22201d] font-medium animate-flag-pop"
                >
                  {auth ? 'JWT' : 'Off'}
                </span>
              </div>
              <div className="rounded-lg bg-[#faf9f6] border border-black/[0.06] px-3 py-2 flex items-center justify-between text-[11.5px] font-code">
                <span className="text-[#7b766e]">LIMITS</span>
                <span
                  key={`${auth}-${rateLimit}-${authMax}-${maxReq}`}
                  className="text-[#22201d] font-medium animate-flag-pop"
                >
                  {auth && rateLimit ? `${authMax}/${maxReq}` : 'Off'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scaffold backends, without the setup — placed second */}
        <div id="how-it-works">
          {/* Desktop sticky scroll-driven 3-panel expanding accordion */}
          <div
            ref={scrollTrackRef}
            className="hidden md:block relative h-[280vh]"
          >
            <div className="sticky top-0 min-h-screen flex flex-col justify-center pt-16 pb-6">
              <div className="text-center max-w-2xl mx-auto mb-8 lg:mb-[clamp(2rem,4.5vh,3.5rem)]">
                <h2 className="text-[36px] sm:text-[46px] xl:text-[52px] leading-[1.14] font-normal tracking-[-0.025em] text-[#22201d]">
                  Scaffold backends,
                  <br />
                  <span className="font-pixel">without the setup</span>
                </h2>
                <p className="mt-4 text-[15px] sm:text-[17px] text-[#6b665e] leading-[1.7]">
                  Run one CLI command, pick your language and database, and generate
                  clean Express 5 modules tailored to your options.
                </p>
              </div>

              <div className="w-full flex items-stretch gap-4 h-[clamp(360px,54vh,470px)]">
                {accordionSteps.map((step, index) => {
                  const isActive = activeStep === index;
                  return (
                    <div
                      key={step.id}
                      onClick={() => handleSelectDesktopStep(index)}
                      role="button"
                      tabIndex={0}
                      aria-expanded={isActive}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectDesktopStep(index);
                        }
                      }}
                      style={{
                        flex: isActive ? '10 1 0%' : '0.0001 1 0%',
                      }}
                      className={`relative min-w-[92px] lg:min-w-[100px] rounded-[24px] border border-black/[0.06] overflow-hidden transition-[flex-grow,background-color] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive
                          ? 'bg-[#f4f2ee] cursor-default'
                          : 'bg-[#f4f2ee]/75 hover:bg-[#edeae3] cursor-pointer'
                      }`}
                    >
                      {/* Collapsed vertical strip */}
                      <div
                        aria-hidden={isActive}
                        className={`absolute inset-0 py-7 flex flex-col items-center justify-between select-none transition-opacity duration-300 ease-out ${
                          isActive
                            ? 'opacity-0 pointer-events-none'
                            : 'opacity-100 delay-200'
                        }`}
                      >
                        <span className="text-xs font-code text-[#8b867d]">
                          {step.id}
                        </span>
                        <span
                          className="text-[14px] font-medium text-[#5e584f] tracking-tight whitespace-nowrap"
                          style={{
                            writingMode: 'vertical-rl',
                            transform: 'rotate(180deg)',
                          }}
                        >
                          {step.shortLabel}
                        </span>
                      </div>

                      {/* Expanded card body */}
                      <div
                        aria-hidden={!isActive}
                        className={`w-full min-w-[460px] lg:min-w-[660px] xl:min-w-[760px] h-full p-7 lg:p-8 flex flex-col justify-between transition-[opacity,transform] duration-500 ease-out ${
                          isActive
                            ? 'opacity-100 translate-y-0 delay-150'
                            : 'opacity-0 translate-y-1 pointer-events-none'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-6">
                          <div>
                            <span className="block text-xs font-code text-[#8b867d] mb-2">
                              {step.id}
                            </span>
                            <h3 className="text-[22px] lg:text-[23px] font-medium text-[#22201d] leading-snug">
                              {step.title}
                            </h3>
                          </div>
                          <p className="text-[13.5px] text-[#6b665e] leading-[1.6] max-w-[310px] text-right pt-4">
                            {step.description}
                          </p>
                        </div>

                        <div className="mt-5 flex-1 min-h-0">{step.visual}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile header + scroll/tap accordion fallback */}
          <div className="md:hidden">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <h2 className="text-[36px] sm:text-[46px] leading-[1.14] font-normal tracking-[-0.025em] text-[#22201d]">
                Scaffold backends,
                <br />
                <span className="font-pixel">without the setup</span>
              </h2>
              <p className="mt-5 text-[16px] text-[#6b665e] leading-[1.7]">
                Run one CLI command, pick your language and database, and generate
                clean Express 5 modules tailored to your options.
              </p>
            </div>

            <div className="flex flex-col gap-3.5">
              {accordionSteps.map((step, index) => {
                const isActive = activeStep === index;
                return (
                  <div
                    key={step.id}
                    ref={(el) => {
                      mobileStepRefs.current[index] = el;
                    }}
                    data-step-index={index}
                    className="rounded-2xl border border-black/[0.06] bg-[#f4f2ee] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveStep(index)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer bg-transparent border-0"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="text-xs font-code text-[#8b867d]">
                          {step.id}
                        </span>
                        <span className="text-[17px] font-medium text-[#22201d]">
                          {step.title}
                        </span>
                      </div>
                      <span className="text-xs font-code text-[#6b665e]">
                        {isActive ? 'Open' : 'View'}
                      </span>
                    </button>
                    {isActive && (
                      <div className="px-6 pb-6 space-y-5 animate-flag-pop">
                        <p className="text-[14px] text-[#6b665e] leading-relaxed">
                          {step.description}
                        </p>
                        <div>{step.visual}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
