import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const links = [
    { label: 'CLI Builder', id: 'stack-builder' },
    { label: 'How It Works', id: 'how-it-works' },
    { label: 'Testing', id: 'testing' },
    { label: 'FAQ', id: 'faq' },
  ];

  const scrollTo = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pointer-events-none animate-hero-nav">
      <div
        className={`mx-auto pointer-events-auto flex items-center justify-between rounded-2xl border transition-[max-width,margin-top,padding,height,background-color,border-color,box-shadow] duration-300 ease-out ${
          scrolled || menuOpen
            ? 'max-w-[1080px] mt-3 px-4 sm:px-6 h-14 sm:h-15 bg-white/90 backdrop-blur-md border-black/[0.08] shadow-[0_8px_30px_rgba(0,0,0,0.08)]'
            : 'max-w-[1080px] mt-2 px-1 sm:px-2 h-16 sm:h-[72px] bg-transparent border-transparent shadow-none'
        }`}
      >
        <button
          type="button"
          onClick={() => scrollTo('home')}
          className="flex items-center gap-2.5 text-[#1f1f1f] cursor-pointer bg-transparent border-0 p-0"
        >
          <Logo className="w-[28px] sm:w-[30px] h-[16px] sm:h-[17px]" />
          <span className="text-[16px] sm:text-[17px] font-medium tracking-tight">
            apiroot
          </span>
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-9">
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

        <div className="flex items-center gap-2">
          <a
            href="https://www.npmjs.com/package/apiroot"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex bg-white hover:bg-gray-50 text-[#1f1f1f] text-[14px] font-medium px-4.5 py-2 rounded-lg border border-black/10 shadow-xs transition-colors"
          >
            npm package
          </a>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/80 hover:bg-white border border-black/10 text-[#1f1f1f] transition-colors cursor-pointer"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      {menuOpen && (
        <div className="md:hidden max-w-[1080px] mx-auto mt-2 pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-md border border-black/[0.08] shadow-[0_14px_34px_rgba(0,0,0,0.1)] p-3 animate-flag-pop">
          <nav aria-label="Mobile" className="flex flex-col">
            {links.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(item.id);
                }}
                className="px-3.5 py-2.5 rounded-xl text-[15px] font-medium text-[#22201d] hover:bg-[#f4f2ee] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="https://www.npmjs.com/package/apiroot"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="sm:hidden mt-1.5 px-3.5 py-2.5 rounded-xl text-[14px] font-medium text-center bg-gray-900 text-white"
            >
              npm package
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
