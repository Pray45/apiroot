import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import Logo from './Logo';
import { copyToClipboard } from '../utils/clipboard';

const PixelCloud = ({
  className = '',
  light = '#ffffff',
  mid = '#edf3fb',
  shade = '#dce7f6',
}) => (
  <svg
    viewBox="0 0 180 76"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    {/* Back / shadow pixel blocks */}
    <rect x="44" y="8" width="44" height="12" fill={mid} />
    <rect x="32" y="16" width="76" height="12" fill={mid} />
    <rect x="112" y="24" width="36" height="12" fill={mid} />
    <rect x="12" y="32" width="152" height="16" fill={mid} />
    <rect x="0" y="44" width="180" height="24" fill={shade} />

    {/* Bright foreground cloud steps */}
    <rect x="52" y="12" width="28" height="10" fill={light} />
    <rect x="40" y="20" width="58" height="14" fill={light} />
    <rect x="108" y="28" width="32" height="14" fill={light} />
    <rect x="20" y="34" width="136" height="18" fill={light} />
    <rect x="8" y="46" width="164" height="22" fill={light} />
    <rect x="0" y="58" width="180" height="18" fill={light} />

    {/* Subtle pixel edge notches */}
    <rect x="28" y="38" width="10" height="8" fill={mid} />
    <rect x="138" y="42" width="12" height="8" fill={mid} />
    <rect x="88" y="54" width="16" height="6" fill={mid} />
  </svg>
);

const PixelBird = ({ className = '', flapSpeed = '0.28s' }) => (
  <svg
    viewBox="0 0 24 20"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    {/* Tail */}
    <rect x="2" y="8" width="4" height="2" fill="#3f5575" />
    <rect x="4" y="9" width="3" height="2" fill="#526a8d" />

    {/* Body & belly */}
    <rect x="6" y="9" width="10" height="5" fill="#526a8d" />
    <rect x="8" y="12" width="6" height="2" fill="#7c94b6" />
    <rect x="14" y="10" width="3" height="3" fill="#526a8d" />

    {/* Head, eye & beak */}
    <rect x="13" y="5" width="4" height="1" fill="#526a8d" />
    <rect x="12" y="6" width="6" height="5" fill="#526a8d" />
    <rect x="16" y="7" width="1.5" height="1.5" fill="#1e293b" />
    <rect x="18" y="8" width="3" height="2" fill="#e09f3e" />

    {/* Flapping wing */}
    <g style={{ '--flap-speed': flapSpeed }}>
      <g className="bird-wing-flap">
        <rect x="8" y="4" width="5" height="5" fill="#6e87ab" />
        <rect x="7" y="2" width="4" height="3" fill="#3f5575" />
      </g>
    </g>
  </svg>
);

const HORIZON_BIRDS = [
  {
    id: 'bird-1',
    trackClass: 'top-4',
    birdClass: 'w-5 sm:w-7 opacity-75',
    duration: '32s',
    delay: '-8s',
    dir: 'normal',
    flapSpeed: '0.30s',
    bobY: '-7px',
    bobDur: '4.1s',
    bobDelay: '-1s',
  },
  {
    id: 'bird-2',
    trackClass: 'top-10',
    birdClass: 'w-4 sm:w-5 opacity-60',
    duration: '42s',
    delay: '-26s',
    dir: 'reverse',
    flipped: true,
    flapSpeed: '0.36s',
    bobY: '5px',
    bobDur: '5.3s',
    bobDelay: '-2.5s',
  },
  {
    id: 'bird-3',
    trackClass: 'top-16',
    birdClass: 'w-5 sm:w-6 opacity-70',
    duration: '27s',
    delay: '-19s',
    dir: 'normal',
    flapSpeed: '0.27s',
    bobY: '-5px',
    bobDur: '3.7s',
    bobDelay: '-0.6s',
  },
  {
    id: 'bird-4',
    trackClass: 'top-6',
    birdClass: 'w-3.5 sm:w-4 opacity-50',
    duration: '35s',
    delay: '-11s',
    dir: 'normal',
    flapSpeed: '0.32s',
    bobY: '-4px',
    bobDur: '4.7s',
    bobDelay: '-3.1s',
  },
];

const BANNER_CLOUDS = [
  {
    id: 'top-left',
    trackClass: 'top-8',
    cloudClass: 'w-28 sm:w-36 opacity-22 cta-cloud-bob',
    duration: '78s',
    delay: '-14s',
    dir: 'normal',
    bobDuration: '13s',
    bobDelay: '-3s',
    bobY: '-5px',
  },
  {
    id: 'top-right',
    trackClass: 'top-4',
    cloudClass: 'w-16 sm:w-20 opacity-20 cta-cloud-bob',
    duration: '118s',
    delay: '-32s',
    dir: 'reverse',
    bobDuration: '17s',
    bobDelay: '-9s',
    bobY: '4px',
  },
  {
    id: 'bottom-right',
    trackClass: 'bottom-2',
    cloudClass: 'w-32 sm:w-44 opacity-24 cta-cloud-bob',
    duration: '94s',
    delay: '-71s',
    dir: 'normal',
    bobDuration: '11s',
    bobDelay: '-5s',
    bobY: '-6px',
  },
];

const Footer = () => {
  const [copiedCard, setCopiedCard] = useState(false);
  const [copiedFooter, setCopiedFooter] = useState(false);

  const handleCopyCommand = async (setter) => {
    const ok = await copyToClipboard('npx apiroot my-api');
    setter(ok);
    if (ok) {
      setTimeout(() => setter(false), 2000);
    }
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="w-full bg-white pt-4 sm:pt-8">
      {/* Black CTA Banner */}
      <div className="px-4 sm:px-6">
        <div className="max-w-[1080px] mx-auto relative overflow-hidden rounded-[22px] bg-gray-900 px-6 py-12 sm:px-8 sm:py-20 text-center text-white shadow-sm">
          {/* Drifting translucent pixel clouds inside banner */}
          {BANNER_CLOUDS.map(
            ({
              id,
              trackClass,
              cloudClass,
              duration,
              delay,
              dir,
              bobDuration,
              bobDelay,
              bobY,
            }) => (
              <div
                key={id}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 text-left cta-cloud-track ${trackClass}`}
                style={{
                  '--cloud-duration': duration,
                  '--cloud-delay': delay,
                  '--cloud-dir': dir,
                }}
              >
                <div className="inline-block cta-cloud-offset">
                  <div
                    style={{
                      '--bob-duration': bobDuration,
                      '--bob-delay': bobDelay,
                      '--bob-y': bobY,
                    }}
                  >
                    <PixelCloud
                      className={cloudClass}
                      light="#ffffff"
                      mid="#e5e7eb"
                      shade="#9ca3af"
                    />
                  </div>
                </div>
              </div>
            )
          )}

          <div className="relative z-10 max-w-xl mx-auto">
            <h2 className="text-[28px] sm:text-[42px] leading-[1.15] font-medium tracking-[-0.025em] text-white">
              Start with apiroot.
            </h2>
            <p className="mt-3 sm:mt-3.5 text-[14.5px] sm:text-[16px] text-gray-300 leading-relaxed">
              Scaffold a clean Express 5 backend with JS or TS, MongoDB or
              PostgreSQL, and optional JWT auth.
            </p>
            <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleCopyCommand(setCopiedCard)}
                className="w-full sm:w-auto justify-center bg-white hover:bg-gray-50 text-[#1f1f1f] text-[14px] font-medium px-6 py-3 rounded-lg shadow-xs transition-all duration-200 active:scale-[0.98] inline-flex items-center gap-2 cursor-pointer"
              >
                {copiedCard ? (
                  <>
                    <Check size={15} className="text-gray-900" />
                    <span>Copied npx apiroot my-api</span>
                  </>
                ) : (
                  <span>Copy npx apiroot my-api</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-column footer + Sky-blue Pixel Cloud Horizon */}
      <div className="w-full bg-gradient-to-b from-white via-[#f3f7fc] to-[#d6e4f7] pt-16 sm:pt-32">
        <div className="px-4 sm:px-6 pb-12 sm:pb-24">
          <div className="max-w-[1080px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 sm:gap-12">
            {/* Left Brand & CLI Copy Column */}
            <div className="md:col-span-6">
              <div className="flex items-center gap-2.5 mb-3">
                <Logo className="w-[26px] h-[15px] text-[#1f1f1f]" />
                <span className="text-[17px] font-medium text-[#1f1f1f] tracking-tight">
                  apiroot
                </span>
              </div>

              <p className="text-[14px] text-[#6b665e] leading-relaxed mb-5 max-w-xs">
                Express 5 backend scaffolding for Node.js &ge; 18 in JS or TS.
              </p>

              <div className="flex items-center gap-3 text-[14px] mb-6">
                <code className="font-code text-[#22201d] font-medium">
                  npx apiroot my-api
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyCommand(setCopiedFooter)}
                  className="inline-flex items-center gap-1.5 text-[12.5px] text-[#6b665e] hover:text-[#1f1f1f] transition-colors cursor-pointer bg-transparent border-0 p-0"
                >
                  {copiedFooter ? (
                    <>
                      <Check size={12} className="text-gray-900" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-[12.5px] text-[#8b867d]">
                &copy; {new Date().getFullYear()} apiroot. MIT License.
              </p>
            </div>

            {/* Right 3 Navigation Columns */}
            <div className="md:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div>
                <h3 className="text-[13px] font-medium text-[#22201d] mb-4">
                  Product
                </h3>
                <ul className="space-y-2.5 text-[13.5px] text-[#6b665e]">
                  <li>
                    <a
                      href="#how-it-works"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo('how-it-works');
                      }}
                      className="hover:text-[#1f1f1f] transition-colors"
                    >
                      How It Works
                    </a>
                  </li>
                  <li>
                    <a
                      href="#stack-builder"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo('stack-builder');
                      }}
                      className="hover:text-[#1f1f1f] transition-colors"
                    >
                      CLI Builder
                    </a>
                  </li>
                  <li>
                    <a
                      href="#testing"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo('testing');
                      }}
                      className="hover:text-[#1f1f1f] transition-colors"
                    >
                      Testing &amp; Security
                    </a>
                  </li>
                  <li>
                    <a
                      href="#faq"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo('faq');
                      }}
                      className="hover:text-[#1f1f1f] transition-colors"
                    >
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[13px] font-medium text-[#22201d] mb-4">
                  Resources
                </h3>
                <ul className="space-y-2.5 text-[13.5px] text-[#6b665e]">
                  <li>
                    <a
                      href="https://www.npmjs.com/package/apiroot"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#1f1f1f] transition-colors"
                    >
                      npm Package
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/Pray45/apiroot#readme"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#1f1f1f] transition-colors"
                    >
                      Documentation
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[13px] font-medium text-[#22201d] mb-4">
                  Connect
                </h3>
                <ul className="space-y-2.5 text-[13.5px] text-[#6b665e]">
                  <li>
                    <a
                      href="https://github.com/Pray45/apiroot"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#1f1f1f] transition-colors"
                    >
                      GitHub
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/Pray45/apiroot/issues"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#1f1f1f] transition-colors"
                    >
                      Issues
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Pixel Clouds & Giant Watermark Horizon */}
        <div className="relative w-full overflow-hidden pt-20 sm:pt-28">
          {/* Ambient flying pixel birds in the sky */}
          {HORIZON_BIRDS.map(
            ({
              id,
              trackClass,
              birdClass,
              duration,
              delay,
              dir,
              flipped,
              flapSpeed,
              bobY,
              bobDur,
              bobDelay,
            }) => (
              <div
                key={id}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 z-15 text-left cta-cloud-track ${trackClass}`}
                style={{
                  '--cloud-duration': duration,
                  '--cloud-delay': delay,
                  '--cloud-dir': dir,
                }}
              >
                <div className="inline-block cta-cloud-offset">
                  <div
                    className="horizon-bird-bob"
                    style={{
                      '--bird-bob-y': bobY,
                      '--bird-bob-dur': bobDur,
                      '--bird-bob-delay': bobDelay,
                    }}
                  >
                    <div className={flipped ? 'scale-x-[-1]' : undefined}>
                      <PixelBird
                        className={birdClass}
                        flapSpeed={flapSpeed}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )
          )}

          {/* Background small distant pixel clouds */}
          <PixelCloud
            className="pointer-events-none absolute left-[28%] top-8 w-28 sm:w-44 opacity-85"
            light="#ffffff"
            mid="#eff5fc"
            shade="#dfeaf8"
          />
          <PixelCloud
            className="pointer-events-none absolute right-[26%] top-12 w-24 sm:w-36 opacity-80"
            light="#ffffff"
            mid="#eff5fc"
            shade="#dfeaf8"
          />

          {/* Giant translucent watermark wordmark */}
          <div
            aria-hidden="true"
            className="relative z-10 text-center font-medium tracking-[-0.045em] text-white/65 leading-[0.8] select-none whitespace-nowrap text-[27vw] -mb-4 sm:-mb-6"
          >
            apiroot
          </div>

          {/* Foreground pixel clouds overlapping bottom horizon */}
          <PixelCloud
            className="pointer-events-none relative z-20 -mt-20 sm:-mt-32 -ml-10 w-[55vw] sm:w-[34vw] max-w-[520px] inline-block align-bottom"
            light="#ffffff"
            mid="#f3f7fd"
            shade="#e2ecf8"
          />
          <PixelCloud
            className="pointer-events-none absolute z-20 left-[44%] -translate-x-1/2 bottom-0 w-[34vw] sm:w-[22vw] max-w-[340px] opacity-95"
            light="#ffffff"
            mid="#f3f7fd"
            shade="#e2ecf8"
          />
          <PixelCloud
            className="pointer-events-none absolute z-20 -right-10 bottom-0 w-[60vw] sm:w-[36vw] max-w-[560px]"
            light="#ffffff"
            mid="#f3f7fd"
            shade="#e2ecf8"
          />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
