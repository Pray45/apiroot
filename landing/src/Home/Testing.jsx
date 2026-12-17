import { useEffect, useRef } from 'react';
import {
  Box,
  Check,
  CheckSquare,
  FileCode2,
  Gauge,
  KeyRound,
  Lock,
  Rocket,
  ShieldCheck,
} from 'lucide-react';

const cornerTransform = (xPx, yPx, deg = 0, scaleDelta = 0.06) => ({
  transform: `translate3d(calc(${xPx}px * var(--merge-x, var(--merge, 0))), calc(${yPx}px * var(--merge, 0)), 0) rotate(calc(${deg}deg * var(--merge-x, var(--merge, 0)))) scale(calc(1 - ${scaleDelta} * var(--merge, 0)))`,
  opacity: 'calc(1 - 0.55 * var(--merge, 0))',
  willChange: 'transform, opacity',
});

const Testing = () => {
  const gridRef = useRef(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      grid.style.setProperty('--merge', '0');
      return;
    }

    let frameId = null;

    const updateMerge = () => {
      frameId = null;
      const rect = grid.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startTop = vh * 0.94;
      const endTop = vh * 0.22;
      const span = Math.max(1, startTop - endTop);

      const raw = Math.min(1, Math.max(0, (startTop - rect.top) / span));
      const eased = 1 - Math.pow(1 - raw, 2.2);
      const isDesktop = window.innerWidth >= 768;
      const spread = isDesktop ? 1 : 0.16;
      const merge = (1 - eased) * spread;
      const mergeX = isDesktop ? merge : 0;

      grid.style.setProperty('--merge', merge.toFixed(4));
      grid.style.setProperty('--merge-x', mergeX.toFixed(4));
    };

    const onScroll = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateMerge);
      }
    };

    updateMerge();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <section
      id="testing"
      className="w-full py-20 sm:py-28 md:py-44 px-4 sm:px-6 bg-white overflow-x-clip"
    >
      <div className="max-w-[1080px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-20 md:mb-24">
          <p className="text-xs font-code uppercase tracking-widest text-gray-900 mb-3 sm:mb-4">
            Testing &amp; Security
          </p>
          <h2 className="text-[30px] sm:text-[46px] md:text-[52px] leading-[1.14] font-normal tracking-[-0.025em] text-[#22201d]">
            Tested before{' '}
            <span className="font-pixel">you ship</span>
          </h2>
          <p className="mt-4 sm:mt-5 text-[15px] sm:text-[17px] text-[#6b665e] leading-[1.7]">
            Every generated backend includes an integration and security test
            runner tailored to your chosen database and auth options.
          </p>
        </div>

        <div ref={gridRef} style={{ '--merge': 0 }}>
          {/* Row 1: 5 / 2 / 5 bento layout */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 md:gap-7 mb-5 sm:mb-6 md:mb-7">
            {/* Card 1: Top-left corner -> Quick start 3-step timeline */}
            <div
              style={cornerTransform(-170, -120, -3.5)}
              className="md:col-span-5 rounded-2xl bg-[#f4f2ee] border border-black/[0.06] p-6 sm:p-9 flex flex-col justify-between"
            >
            <div>
              <h3 className="text-[20px] sm:text-[21px] font-medium text-[#22201d] mb-2">
                Quick start
              </h3>
              <p className="text-[14.5px] sm:text-[15px] text-[#6b665e] leading-[1.68]">
                Go from fresh scaffold to running endpoint checks in three steps.
              </p>
            </div>

            <div className="relative mt-8 sm:mt-10 space-y-5 sm:space-y-6">
              <div
                aria-hidden="true"
                className="absolute left-[3px] top-2.5 bottom-2.5 w-px bg-black/[0.09]"
              />

              <div className="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pl-6">
                <span className="absolute left-0 top-2 w-[7px] h-[7px] rounded-full bg-gray-900" />
                <div className="flex items-center gap-3 text-[14px]">
                  <span className="font-code text-[12px] text-[#7b766e]">01</span>
                  <span className="font-medium text-[#22201d]">Scaffold project</span>
                </div>
                <code className="font-code text-[11.5px] px-2.5 py-1 rounded-md bg-white border border-black/[0.07] text-[#3f3b36] shrink-0">
                  npx apiroot my-api
                </code>
              </div>

              <div className="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pl-6">
                <span className="absolute left-0 top-2 w-[7px] h-[7px] rounded-full bg-gray-900" />
                <div className="flex items-center gap-3 text-[14px]">
                  <span className="font-code text-[12px] text-[#7b766e]">02</span>
                  <span className="font-medium text-[#22201d]">Add environment</span>
                </div>
                <code className="font-code text-[11.5px] px-2.5 py-1 rounded-md bg-white border border-black/[0.07] text-[#3f3b36] shrink-0">
                  .env
                </code>
              </div>

              <div className="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pl-6">
                <span className="absolute left-0 top-2 w-[7px] h-[7px] rounded-full bg-gray-900" />
                <div className="flex items-center gap-3 text-[14px]">
                  <span className="font-code text-[12px] text-[#7b766e]">03</span>
                  <span className="font-medium text-[#22201d]">Run test suite</span>
                </div>
                <code className="font-code text-[11.5px] px-2.5 py-1 rounded-md bg-white border border-black/[0.07] text-[#3f3b36] shrink-0">
                  npm test
                </code>
              </div>
            </div>
          </div>

            {/* Card 2: Center stacked mini-cards */}
            <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-1 gap-5 sm:gap-6 md:gap-7">
              {/* Top-center stack icons */}
              <div
                style={cornerTransform(0, -145, 0, 0.08)}
                className="rounded-2xl bg-[#f4f2ee] border border-black/[0.06] p-5 flex items-center justify-center"
              >
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className="w-11 h-11 rounded-xl bg-white border border-black/[0.06] shadow-xs flex items-center justify-center font-code text-[11px] font-bold text-[#339933]"
                  title="Node.js"
                >
                  JS
                </div>
                <div
                  className="w-11 h-11 rounded-xl bg-white border border-black/[0.06] shadow-xs flex items-center justify-center font-code text-[11px] font-bold text-[#3178c6]"
                  title="TypeScript"
                >
                  TS
                </div>
                <div
                  className="w-11 h-11 rounded-xl bg-white border border-black/[0.06] shadow-xs flex items-center justify-center font-code text-[11px] font-bold text-[#16a34a]"
                  title="MongoDB"
                >
                  MDB
                </div>
                <div
                  className="w-11 h-11 rounded-xl bg-white border border-black/[0.06] shadow-xs flex items-center justify-center font-code text-[11px] font-bold text-[#336791]"
                  title="PostgreSQL"
                >
                  PG
                </div>
              </div>
            </div>

              {/* Center-bottom security emblem */}
              <div
                style={cornerTransform(0, 75, 0, 0.12)}
                className="rounded-2xl bg-[#f4f2ee] border border-black/[0.06] p-5 flex items-center justify-center"
              >
              <div className="w-20 h-20 rounded-full border border-dashed border-black/20 flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-white border border-black/[0.06] shadow-xs flex items-center justify-center">
                  <ShieldCheck size={26} className="text-gray-900" />
                </div>
              </div>
            </div>
          </div>

            {/* Card 3: Top-right corner -> One command checks routes */}
            <div
              style={cornerTransform(170, -120, 3.5)}
              className="md:col-span-5 rounded-2xl bg-[#f4f2ee] border border-black/[0.06] p-6 sm:p-9 pb-0 flex flex-col justify-between overflow-hidden"
            >
            <div>
              <h3 className="text-[20px] sm:text-[21px] font-medium text-[#22201d] mb-2">
                One command checks routes
              </h3>
              <p className="text-[14.5px] sm:text-[15px] text-[#6b665e] leading-[1.68]">
                Verify health, user auth, validation, and request headers
                against your running local server.
              </p>
            </div>

            <div className="mt-7 sm:mt-8 -rotate-1 translate-y-2 rounded-t-2xl bg-[#272522] border border-b-0 border-black/15 p-4 sm:p-5 pb-7 sm:pb-8 text-white shadow-md">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-white/10">
                <div className="flex items-center gap-3 text-[11.5px] font-code">
                  <span className="text-white">test-server.ts</span>
                  <span className="text-gray-400">security-tests.sh</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[12px] font-code mb-3.5">
                <span className="text-gray-300">$ npm test</span>
                <span className="text-gray-200">SUITE</span>
              </div>

              <ul className="space-y-2 text-[11.5px] sm:text-[12.5px] font-code text-gray-200">
                <li className="flex items-center gap-2.5">
                  <Check size={13} className="text-gray-200 shrink-0" />
                  <span>GET /api/v1/health database check</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={13} className="text-gray-200 shrink-0" />
                  <span>Register, login &amp; profile routes</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={13} className="text-gray-200 shrink-0" />
                  <span>Soft-deleted account returns 401</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check size={13} className="text-gray-200 shrink-0" />
                  <span>NoSQL injection, XSS &amp; X-Request-ID</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

          {/* Row 2: 6 / 6 equal split */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 md:gap-7">
            {/* Card 4: Bottom-left corner -> Built-in security */}
            <div
              style={cornerTransform(-170, 130, 3)}
              className="md:col-span-6 rounded-2xl bg-[#f4f2ee] border border-black/[0.06] p-6 sm:p-9 flex flex-col justify-between"
            >
            <div className="mb-7 sm:mb-8">
              <h3 className="text-[20px] sm:text-[21px] font-medium text-[#22201d] mb-2">
                Built-in security
              </h3>
              <p className="text-[14.5px] sm:text-[15px] text-[#6b665e] leading-[1.68]">
                Standard Express security middleware and auth utilities included
                when enabled.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 pt-2">
              <div className="flex items-start gap-3">
                <Lock size={17} className="text-[#4b4741] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[14px] font-medium text-[#22201d]">
                    Hashed passwords
                  </div>
                  <div className="text-[12.5px] text-[#6b665e] mt-0.5">
                    bcryptjs salt rounds
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <KeyRound size={17} className="text-[#4b4741] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[14px] font-medium text-[#22201d]">
                    Signed JWT tokens
                  </div>
                  <div className="text-[12.5px] text-[#6b665e] mt-0.5">
                    Access &amp; refresh secrets
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Gauge size={17} className="text-[#4b4741] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[14px] font-medium text-[#22201d]">
                    Rate limiting
                  </div>
                  <div className="text-[12.5px] text-[#6b665e] mt-0.5">
                    10/20 auth &amp; 100–500 req
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck size={17} className="text-[#4b4741] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[14px] font-medium text-[#22201d]">
                    HTTP headers &amp; sanitization
                  </div>
                  <div className="text-[12.5px] text-[#6b665e] mt-0.5">
                    Helmet, CORS &amp; xss-clean
                  </div>
                </div>
              </div>
            </div>
          </div>

            {/* Card 5: Bottom-right corner -> Ready to build & run */}
            <div
              style={cornerTransform(170, 130, -3)}
              className="md:col-span-6 rounded-2xl bg-[#f4f2ee] border border-black/[0.06] p-6 sm:p-9 flex flex-col justify-between"
            >
            <div className="mb-8 sm:mb-10">
              <h3 className="text-[20px] sm:text-[21px] font-medium text-[#22201d] mb-2">
                Ready to build &amp; run
              </h3>
              <p className="text-[14.5px] sm:text-[15px] text-[#6b665e] leading-[1.68]">
                Compile or run ESM directly, verify local endpoints, and containerize
                with the included Dockerfile.
              </p>
            </div>

            <div className="relative flex items-start justify-between gap-2 pt-2">
              <div
                aria-hidden="true"
                className="absolute top-8 left-[16%] right-[16%] border-t border-dashed border-black/15"
              />

              <div className="relative z-10 flex-1 flex flex-col items-center text-center">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border border-black/[0.08] shadow-xs flex items-center justify-center text-[#4b4741] mb-3 sm:mb-3.5">
                  <FileCode2 size={18} />
                </div>
                <div className="text-[13.5px] sm:text-[14px] font-medium text-[#22201d]">
                  Build
                </div>
                <div className="text-[11px] sm:text-[12px] text-[#6b665e] mt-0.5">
                  tsc dist/ or ESM
                </div>
              </div>

              <div className="relative z-10 flex-1 flex flex-col items-center text-center">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border border-black/[0.08] shadow-xs flex items-center justify-center text-[#4b4741] mb-3 sm:mb-3.5">
                  <CheckSquare size={18} />
                </div>
                <div className="text-[13.5px] sm:text-[14px] font-medium text-[#22201d]">
                  Verify
                </div>
                <div className="text-[11px] sm:text-[12px] text-[#6b665e] mt-0.5">
                  npm test checks
                </div>
              </div>

              <div className="relative z-10 flex-1 flex flex-col items-center text-center">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gray-900 text-white shadow-sm ring-4 ring-black/10 flex items-center justify-center mb-3 sm:mb-3.5">
                  <Rocket size={18} />
                </div>
                <div className="text-[13.5px] sm:text-[14px] font-medium text-[#22201d]">
                  Deploy
                </div>
                <div className="text-[11px] sm:text-[12px] text-[#6b665e] mt-0.5 flex items-center justify-center gap-1">
                  <Box size={11} className="text-[#6b665e] shrink-0" />
                  <span>Dockerfile / Node</span>
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testing;
