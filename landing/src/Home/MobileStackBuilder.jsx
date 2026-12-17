import {
  Check,
  Code2,
  Copy,
  Database,
  Gauge,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { SegmentedSlider, ToggleSwitch } from './StackControls';

const MobileStackBuilder = ({
  lang,
  setLang,
  db,
  setDb,
  dbLabel,
  auth,
  setAuth,
  rateLimit,
  setRateLimit,
  authMax,
  setAuthMax,
  maxReq,
  setMaxReq,
  tokens,
  copied,
  onCopy,
}) => {
  const limitsActive = auth && rateLimit;

  return (
    <div className="md:hidden">
      {/* Compact mobile header */}
      <div className="reveal-up mb-4" style={{ '--reveal-delay': '60ms' }}>
        <h3 className="text-[23px] leading-[1.2] font-normal tracking-[-0.02em] text-[#22201d]">
          Build your <span className="font-pixel">CLI command</span>
        </h3>
        <p className="mt-1.5 text-[13.5px] text-[#6b665e] leading-relaxed">
          Tap stack options below—the command updates live.
        </p>
      </div>

      {/* Live CLI preview placed at top so taps update visibly without scrolling */}
      <div
        className="reveal-up rounded-2xl bg-white border border-black/[0.08] p-3.5 shadow-xs mb-3.5"
        style={{ '--reveal-delay': '120ms' }}
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-black/[0.06]">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-[#dedad2]" />
              <span className="w-2 h-2 rounded-full bg-[#dedad2]" />
              <span className="w-2 h-2 rounded-full bg-[#dedad2]" />
            </div>
            <div className="flex items-center gap-1.5 text-[11.5px] font-code text-[#5e584f]">
              <Terminal size={12} className="text-[#6b665e]" />
              <span>apiroot — cli</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f4f2ee] active:bg-[#e8e3da] border border-black/[0.06] text-[11px] font-code text-[#22201d] transition-colors cursor-pointer"
            aria-label="Copy generated command"
          >
            {copied ? (
              <>
                <Check size={11} className="text-gray-900" />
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

        <div className="rounded-xl bg-[#faf9f6] border border-black/[0.06] px-3.5 py-3 font-code text-[12px] leading-relaxed">
          <div className="flex items-center flex-wrap gap-x-1.5 gap-y-1">
            <span className="text-gray-900 font-semibold select-none">$</span>
            {tokens.map((token, idx) => {
              const colorClass =
                token.kind === 'brand'
                  ? 'text-[#22201d] font-semibold'
                  : token.kind === 'flag'
                    ? 'text-gray-900 font-medium'
                    : token.kind === 'value'
                      ? 'text-[#22201d] font-medium'
                      : token.kind === 'muted'
                        ? 'text-[#7b766e]'
                        : 'text-[#3f3b36]';
              return (
                <span
                  key={`${idx}-${token.text}`}
                  className={`animate-flag-pop ${colorClass}`}
                >
                  {token.text}
                </span>
              );
            })}
            <span
              aria-hidden="true"
              className="inline-block w-1.5 h-3.5 bg-gray-900 rounded-[1px] animate-cursor-blink ml-0.5 align-middle"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 mt-2.5 text-[10.5px] font-code">
          <span className="px-2 py-1 rounded-md bg-[#faf9f6] border border-black/[0.05] text-[#5e584f]">
            LANG <strong className="text-[#22201d] font-medium ml-1">{lang.toUpperCase()}</strong>
          </span>
          <span className="px-2 py-1 rounded-md bg-[#faf9f6] border border-black/[0.05] text-[#5e584f]">
            DB <strong className="text-[#22201d] font-medium ml-1">{dbLabel}</strong>
          </span>
          <span className="px-2 py-1 rounded-md bg-[#faf9f6] border border-black/[0.05] text-[#5e584f]">
            AUTH <strong className="text-[#22201d] font-medium ml-1">{auth ? 'JWT' : 'Off'}</strong>
          </span>
          <span className="px-2 py-1 rounded-md bg-[#faf9f6] border border-black/[0.05] text-[#5e584f]">
            LIMITS{' '}
            <strong className="text-[#22201d] font-medium ml-1">
              {limitsActive ? `${authMax}/${maxReq}` : 'Off'}
            </strong>
          </span>
        </div>
      </div>

      {/* Unified mobile control sheet */}
      <div
        className="reveal-up rounded-2xl bg-white border border-black/[0.06] p-4 shadow-xs divide-y divide-black/[0.06]"
        style={{ '--reveal-delay': '180ms' }}
      >
        {/* Language */}
        <div className="pb-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 text-[#22201d]">
              <Code2 size={14} className="text-[#6b665e]" />
              <span className="text-[13.5px] font-medium">Language</span>
            </div>
            <span
              key={lang}
              className="text-[11px] font-code text-[#6b665e] animate-flag-pop"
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

        {/* Database */}
        <div className="py-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 text-[#22201d]">
              <Database size={14} className="text-[#6b665e]" />
              <span className="text-[13.5px] font-medium">Database</span>
            </div>
            <span
              key={db}
              className="text-[11px] font-code text-[#6b665e] animate-flag-pop"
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

        {/* JWT Auth & Rate Limiting */}
        <div className="py-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 text-[#22201d]">
              <ShieldCheck size={14} className="text-[#6b665e]" />
              <span className="text-[13.5px] font-medium">
                Auth &amp; Rate Limiting
              </span>
            </div>
            <span
              key={String(auth)}
              className="text-[11px] font-code text-[#6b665e] animate-flag-pop"
            >
              {auth ? '--auth' : '--no-auth'}
            </span>
          </div>

          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
            <div className="flex items-center justify-between gap-2 bg-[#f4f2ee]/80 border border-black/[0.05] rounded-xl px-3 py-2.5">
              <span className="text-[12.5px] font-medium text-[#22201d]">
                JWT Auth
              </span>
              <ToggleSwitch
                enabled={auth}
                onToggle={() => setAuth(!auth)}
                label="Toggle JWT authentication"
              />
            </div>

            <div
              className={`flex items-center justify-between gap-2 bg-[#f4f2ee]/80 border border-black/[0.05] rounded-xl px-3 py-2.5 transition-opacity duration-300 ${
                !auth ? 'opacity-55' : 'opacity-100'
              }`}
            >
              <span className="text-[12.5px] font-medium text-[#22201d]">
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

        {/* Rate limit thresholds — smoothly collapses when bypassed */}
        <div
          aria-hidden={!limitsActive}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            limitsActive
              ? 'grid-rows-[1fr] opacity-100'
              : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="pt-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#22201d]">
                  <Gauge size={14} className="text-[#6b665e]" />
                  <span className="text-[13.5px] font-medium">
                    Max Requests / 15m
                  </span>
                </div>
                <span className="text-[11px] font-code text-[#6b665e]">
                  {authMax} auth / {maxReq} req
                </span>
              </div>

              <div className="space-y-2.5">
                <div>
                  <span className="block text-[11px] font-code text-[#7b766e] mb-1.5">
                    Auth attempts (15m)
                  </span>
                  <SegmentedSlider
                    value={authMax}
                    onChange={setAuthMax}
                    disabled={!limitsActive}
                    options={[
                      { value: 10, label: '10' },
                      { value: 20, label: '20' },
                    ]}
                  />
                </div>

                <div>
                  <span className="block text-[11px] font-code text-[#7b766e] mb-1.5">
                    General requests (15m)
                  </span>
                  <SegmentedSlider
                    value={maxReq}
                    onChange={setMaxReq}
                    disabled={!limitsActive}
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
        </div>
      </div>

      {/* Bottom thumb-friendly primary copy CTA */}
      <button
        type="button"
        onClick={onCopy}
        className="mt-3.5 w-full inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-black text-white text-[14px] font-medium px-5 py-3 rounded-xl shadow-xs transition-all duration-200 active:scale-[0.98] cursor-pointer"
      >
        {copied ? (
          <Check size={16} className="animate-flag-pop" />
        ) : (
          <Copy size={15} />
        )}
        <span>{copied ? 'Copied Command' : 'Copy Command'}</span>
      </button>
    </div>
  );
};

export default MobileStackBuilder;
