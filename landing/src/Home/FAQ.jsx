import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'What languages does apiroot generate?',
    answer:
      'You can pick either JavaScript (native ESM with nodemon) or TypeScript (strict tsconfig with tsx and compiled dist/ output) as the first prompt.',
  },
  {
    question: 'Which databases are supported?',
    answer:
      'MongoDB (via Mongoose with connection retries and transactions) and PostgreSQL (via pg connection pool with Neon or Supabase configuration, plus optional @supabase/supabase-js client).',
  },
  {
    question: 'Can I generate an API without authentication?',
    answer:
      'Yes. Answering No to authentication omits JWT dependencies, user routes, models, services, and rate limiting while keeping Express 5, security headers, validation, logging, and /api/v1/health.',
  },
  {
    question: 'How does rate limiting work when enabled?',
    answer:
      'You choose max auth attempts (10 or 20 per 15 minutes) for login/register and max general requests (100, 300, or 500 per 15 minutes) across /api/v1, paired with express-slow-down.',
  },
  {
    question: 'What happens if .env is not configured yet?',
    answer:
      'validateEnv() checks for a .env file, required variables, unchanged .env.example placeholders, and valid database URL schemes on startup so you get a short actionable message instead of stack traces.',
  },
];

const FAQItem = ({ question, answer, index }) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="reveal-item border-b border-black/[0.06] last:border-b-0"
      style={{ '--reveal-delay': `${180 + index * 65}ms` }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="group w-full py-5 sm:py-7 flex items-center justify-between gap-4 text-left cursor-pointer bg-transparent border-0"
      >
        <span
          className={`text-[15.5px] sm:text-[18px] font-medium transition-colors duration-200 ${
            open
              ? 'text-black'
              : 'text-[#22201d] group-hover:text-black'
          }`}
        >
          {question}
        </span>
        <span
          className={`shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open
              ? 'rotate-180 text-black'
              : 'rotate-0 text-[#6b665e] group-hover:text-black'
          }`}
        >
          <ChevronDown size={19} />
        </span>
      </button>

      <div
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p
            className={`pb-5 sm:pb-7 text-[14.5px] sm:text-[15.5px] text-[#6b665e] leading-[1.7] sm:leading-[1.75] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? 'translate-y-0' : '-translate-y-1'
            }`}
          >
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
};

const FAQ = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      el.classList.add('is-visible');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.classList.add('is-visible');
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="faq"
      className="reveal-section w-full pt-20 pb-24 sm:pt-28 sm:pb-32 md:pt-44 md:pb-48 px-4 sm:px-6 bg-white"
    >
      <div className="max-w-[1080px] mx-auto">
        <div className="text-center mb-10 sm:mb-16 md:mb-20">
          <p
            className="reveal-up text-xs font-code uppercase tracking-widest text-gray-900 mb-3 sm:mb-4"
            style={{ '--reveal-delay': '0ms' }}
          >
            FAQ
          </p>
          <h2
            className="reveal-up text-[30px] sm:text-[46px] md:text-[52px] leading-[1.14] font-normal tracking-[-0.025em] text-[#22201d]"
            style={{ '--reveal-delay': '70ms' }}
          >
            Common <span className="font-pixel">questions</span>
          </h2>
        </div>

        <div
          className="reveal-card rounded-2xl border border-black/[0.06] bg-[#f4f2ee] px-5 sm:px-10 py-1 sm:py-2"
          style={{ '--reveal-delay': '130ms' }}
        >
          {faqs.map((faq, index) => (
            <FAQItem
              key={faq.question}
              question={faq.question}
              answer={faq.answer}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
