import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link as ScrollLink } from 'react-scroll';
import { useNavigate } from 'react-router-dom';
import { Zap, X, Menu, Chrome, Sun, Moon } from 'lucide-react';
import { useWebsiteTheme } from '../../hooks/useWebsiteTheme';

const LinkScroll = ScrollLink as any;

const navLinks = [
  { label: 'Product', to: 'about' },
  { label: 'How It Works', to: 'how-it-works' },
  { label: 'Features', to: 'features' },
  //{ label: 'Use Cases', to: 'use-cases' },
  { label: 'Security', to: 'security' },
  { label: 'FAQ', to: 'faq' },
];

function Header() {
  const navigate = useNavigate();
  const [activeLink, setActiveLink] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const { theme, toggleTheme } = useWebsiteTheme();

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 40);

      // scroll progress for top bar
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? (scrollY / docHeight) * 100 : 0);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const handleChromeClick = () => {
    window.open('https://chromewebstore.google.com/search/expletify', '_blank');
  };

  return (
    <>
      {/* Scroll progress bar */}
      <div
        className="fixed top-0 left-0 h-[2px] z-50 bg-gradient-to-r from-dc-accent via-dc-accent-2 to-dc-cyan transition-all duration-100"
        style={{ width: `${scrollProgress}%` }}
      />

      <motion.header
        ref={headerRef}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled
          ? 'bg-dc-bg/90 backdrop-blur-xl border-b border-dc-border shadow-[0_4px_32px_rgba(0,0,0,0.4)]'
          : 'bg-transparent'
          }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-24">
          {/* Logo */}
          <div className="flex items-center gap-2 select-none cursor-pointer" onClick={() => navigate('/')}>
            <img src="/logo.svg" alt="Expletify Logo" className="h-24 object-contain" />
          </div>

          {/* Desktop Nav */}
          <ul className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.to}>
                <LinkScroll
                  to={link.to}
                  spy
                  smooth
                  offset={-70}
                  duration={800}
                  onSetActive={() => setActiveLink(link.to)}
                  className={`relative px-3 py-1.5 text-sm cursor-pointer rounded-md transition-colors duration-200 group select-none ${activeLink === link.to
                    ? 'text-dc-text'
                    : 'text-dc-muted hover:text-dc-text'
                    }`}
                >
                  {link.label}
                  {/* animated underline */}
                  <span
                    className={`absolute bottom-0 left-3 right-3 h-[1px] bg-gradient-to-r from-dc-accent to-dc-accent-2 transition-all duration-300 origin-left ${activeLink === link.to ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-60'
                      }`}
                  />
                </LinkScroll>
              </li>
            ))}
          </ul>

          {/* Desktop CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            {/*<button
              onClick={toggleTheme}
              className="p-2 rounded-full text-dc-muted hover:text-dc-text hover:bg-dc-surface-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-dc-accent"
              aria-label="Toggle theme"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'light' ? (
                  <motion.div
                    key="sun"
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 90 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sun className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="moon"
                    initial={{ scale: 0, rotate: 90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: -90 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Moon className="w-5 h-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
            */}
            <button
              onClick={() => navigate('/sign-in')}
              className="text-sm text-dc-text hover:text-dc-accent transition-colors duration-200 px-3 py-1.5 font-medium"
            >
              Sign In
            </button>
            <motion.button
              onClick={handleChromeClick}
              whileHover={{ scale: 1.04, boxShadow: '0 0 32px rgba(99,102,241,0.6)' }}
              whileTap={{ scale: 0.96 }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white
    bg-gradient-to-r from-dc-accent to-dc-accent-2
    shadow-[0_0_24px_rgba(99,102,241,0.4)]
    transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-dc-accent"
            >
              <Chrome className="w-4 h-4" />
              Add to Chrome
            </motion.button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="lg:hidden p-2 rounded-md text-dc-muted hover:text-dc-text transition-colors"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
          >
            <Menu className="w-6 h-6" />
          </button>
        </nav>
      </motion.header>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-[280px] bg-dc-surface border-l border-dc-border flex flex-col"
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-dc-border">
                <div className="flex items-center gap-2">
                  <img src="/logo.svg" alt="Expletify Logo" className="h-7 object-contain" />
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-md text-dc-muted hover:text-dc-text hover:bg-dc-surface-2 transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer links */}
              <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <LinkScroll
                      to={link.to}
                      spy
                      smooth
                      offset={-70}
                      duration={800}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${activeLink === link.to
                        ? 'text-dc-text bg-dc-surface-2 border border-dc-border'
                        : 'text-dc-muted hover:text-dc-text hover:bg-dc-surface-2'
                        }`}
                    >
                      {link.label}
                    </LinkScroll>
                  </motion.div>
                ))}
              </nav>

              {/* Drawer footer CTAs */}
              <div className="px-4 py-6 space-y-3 border-t border-dc-border mt-auto">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm font-medium text-dc-text">Theme</span>
                  {/*<button
                    onClick={toggleTheme}
                    className="p-2 rounded-full bg-dc-surface-2 text-dc-text hover:bg-dc-surface transition-colors focus:outline-none focus:ring-2 focus:ring-dc-accent"
                    aria-label="Toggle theme"
                  >
                    {theme === 'light' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                  </button>*/}
                </div>
                <button
                  onClick={() => { setMobileOpen(false); navigate('/sign-in'); }}
                  className="w-full py-2.5 rounded-lg text-sm font-medium text-dc-text border border-dc-border hover:text-dc-accent hover:border-dc-accent transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setMobileOpen(false); handleChromeClick(); }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white
                              bg-gradient-to-r from-dc-accent to-dc-accent-2
                              shadow-[0_0_24px_rgba(99,102,241,0.4)]
                              transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-dc-accent"
                >
                  <Chrome className="w-4 h-4" />
                  Add to Chrome
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export { Header };
