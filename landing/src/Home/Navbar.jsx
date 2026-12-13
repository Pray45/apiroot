import { useEffect, useState } from 'react';
import Logo from './Logo';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { label: 'CLI Builder', id: 'stack-builder' },
    { label: 'How It Works', id: 'how-it-works' },
    { label: 'Testing', id: 'testing' },
    { label: 'FAQ', id: 'faq' },
  ];

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-6 pointer-events-none animate-hero-nav">
      <div
        className={`mx-auto pointer-events-auto flex items-center justify-between rounded-2xl border transition-[max-width,margin-top,padding,height,background-color,border-color,box-shadow] duration-300 ease-out ${
          scrolled
            ? 'max-w-[1080px] mt-3 px-6 h-15 bg-white/85 backdrop-blur-md border-black/[0.08] shadow-[0_8px_30px_rgba(0,0,0,0.08)]'
            : 'max-w-[1080px] mt-2 px-2 h-[72px] bg-transparent border-transparent shadow-none'
        }`}
      >
        <button
          type="button"
          onClick={() => scrollTo('home')}
          className="flex items-center gap-2.5 text-[#1f1f1f] cursor-pointer bg-transparent border-0 p-0"
        >
          <Logo className="w-[30px] h-[17px]" />
          <span className="text-[17px] font-medium tracking-tight">apiroot</span>
        </button>

        <nav className="hidden md:flex items-center gap-9">
          {links.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(item.id);
              }}
              className="text-[15px] text-[#4b4741] hover:text-[#1f1f1f] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href="https://www.npmjs.com/package/apiroot"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white hover:bg-gray-50 text-[#1f1f1f] text-[14px] font-medium px-4.5 py-2 rounded-lg border border-black/10 shadow-xs transition-colors"
        >
          npm package
        </a>
      </div>
    </header>
  );
};

export default Navbar;
