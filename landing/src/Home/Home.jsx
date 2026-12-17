import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

const Home = () => {
  const [copied, setCopied] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const applySlowMotion = () => {
      video.defaultPlaybackRate = 0.5;
      video.playbackRate = 0.5;
    };

    applySlowMotion();
    video.addEventListener('loadedmetadata', applySlowMotion);
    video.addEventListener('play', applySlowMotion);
    return () => {
      video.removeEventListener('loadedmetadata', applySlowMotion);
      video.removeEventListener('play', applySlowMotion);
    };
  }, []);

  const handleCopyCommand = async () => {
    const ok = await copyToClipboard('npx apiroot my-api');
    setCopied(ok);
    if (ok) {
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section
      id="home"
      className="hero-sky-bg relative w-full pt-28 sm:pt-36 md:pt-[clamp(9.5rem,16vh,13rem)] pb-0 overflow-hidden"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <h1
          style={{ animationDelay: '80ms' }}
          className="animate-hero-rise text-[36px] sm:text-[58px] lg:text-[66px] xl:text-[72px] 2xl:text-[80px] leading-[1.12] tracking-[-0.03em] font-normal text-[#2c2a27]"
        >
          Ship better APIs,
          <br />
          with{' '}
          <span className="font-pixel tracking-[0.02em] text-[#2c2a27]">
            one command
          </span>
        </h1>

        <p
          style={{ animationDelay: '180ms' }}
          className="animate-hero-rise mt-5 sm:mt-7 text-[15.5px] sm:text-[18px] text-[#5e584f] max-w-[600px] mx-auto leading-[1.68] sm:leading-[1.7] font-normal"
        >
          <span className="font-medium text-[#2c2a27]">apiroot</span> scaffolds
          Express 5 backends with JS or TS, MongoDB or PostgreSQL, optional JWT
          auth, and configurable rate limits.
        </p>

        <div
          style={{ animationDelay: '280ms' }}
          className="animate-hero-rise mt-8 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4"
        >
          <button
            type="button"
            onClick={handleCopyCommand}
            className="w-full sm:w-auto justify-center bg-gray-900 hover:bg-black text-white text-[14.5px] sm:text-[15px] font-medium px-6 py-3 rounded-lg shadow-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={16} />
                <span>Copied npx apiroot my-api</span>
              </>
            ) : (
              <>
                <span>npx apiroot my-api</span>
                <ChevronRight size={16} />
              </>
            )}
          </button>

          <a
            href="https://github.com/Pray45/apiroot"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto text-center bg-white hover:bg-gray-50 text-[#1f1f1f] text-[14.5px] sm:text-[15px] font-medium px-6 py-3 rounded-lg border border-black/10 shadow-sm transition-colors"
          >
            View on GitHub
          </a>
        </div>

        <div
          style={{ animationDelay: '360ms' }}
          className="animate-hero-panel relative max-w-[1080px] xl:max-w-[860px] 2xl:max-w-[1080px] mx-auto mt-10 sm:mt-14 md:mt-[clamp(2.5rem,5.5vh,5rem)]"
        >
          {/* Left handwritten annotation */}
          <div
            style={{ animationDelay: '700ms' }}
            className="animate-hero-rise hidden xl:flex flex-col items-end absolute -left-36 2xl:-left-40 top-6 text-[#5e584f] select-none"
          >
            <span className="font-hand text-[20px] leading-tight text-right">
              Scaffold JS or TS
              <br />
              without boilerplate
            </span>
            <svg
              width="44"
              height="34"
              viewBox="0 0 48 36"
              fill="none"
              className="mt-1.5 mr-1"
              aria-hidden="true"
            >
              <path
                d="M6 4C8 20 22 28 42 29"
                stroke="#6b655c"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M36 24L43 29L36 33"
                stroke="#6b655c"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Right handwritten annotation */}
          <div
            style={{ animationDelay: '760ms' }}
            className="animate-hero-rise hidden xl:flex flex-col items-start absolute -right-36 2xl:-right-40 top-40 2xl:top-52 text-[#5e584f] select-none"
          >
            <span className="font-hand text-[20px] leading-tight text-left">
              MongoDB, Neon &amp;
              <br />
              Supabase ready
            </span>
            <svg
              width="44"
              height="34"
              viewBox="0 0 48 36"
              fill="none"
              className="mt-1.5 ml-1"
              aria-hidden="true"
            >
              <path
                d="M42 4C40 20 26 28 6 29"
                stroke="#6b655c"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M12 24L5 29L12 33"
                stroke="#6b655c"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Frosted bezel frame matching reference showcase border */}
          <div className="w-full p-1.5 sm:p-3 rounded-t-[20px] sm:rounded-t-[26px] bg-white/60 backdrop-blur-sm border border-b-0 border-black/[0.08] shadow-[0_-4px_50px_-12px_rgba(30,24,16,0.18)]">
            <div className="w-full rounded-t-[13px] sm:rounded-t-[16px] overflow-hidden border border-b-0 border-black/[0.07] bg-white">
              <video
                ref={videoRef}
                src="/panel-demo.mp4"
                aria-label="Interactive apiroot CLI demo preview"
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Soft white bottom fade matching reference image */}
      <div className="pointer-events-none relative z-20 -mt-12 h-16 sm:-mt-28 sm:h-32 md:-mt-44 md:h-48 w-full bg-gradient-to-b from-transparent via-white/90 to-white" />
    </section>
  );
};

export default Home;
