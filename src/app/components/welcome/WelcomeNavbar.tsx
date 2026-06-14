import { useState, useEffect } from 'react';
import { Menu, X, Globe, ChevronDown } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LANGUAGES } from '../../data/translations';

interface Props {
  activeSection: string;
  onNav: (section: string) => void;
}

const NAV_ITEMS = [
  { key: 'home', label: 'nav.home' },
  { key: 'about', label: 'nav.about' },
  { key: 'services', label: 'nav.services' },
  { key: 'menu', label: 'nav.menu' },
  { key: 'rooms', label: 'nav.rooms' },
  { key: 'gallery', label: 'nav.gallery' },
  { key: 'contact', label: 'nav.contact' },
];

export function WelcomeNavbar({ activeSection, onNav }: Props) {
  const { t, navigate, language, setLanguage, user } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  // Close lang dropdown on outside click
  useEffect(() => {
    if (!langOpen) return;
    const handler = (e: MouseEvent) => {
      const el = document.getElementById('lang-dropdown-nav');
      if (el && !el.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [langOpen]);

  const currentLang = LANGUAGES.find(l => l.code === language);

  const handleNav = (key: string) => {
    setMobileOpen(false);
    // 'rooms' scrolls to the #rooms section on the welcome page (not navigate away)
    if (key === 'rooms') {
      const el = document.getElementById('rooms');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    onNav(key);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#060C14]/95 backdrop-blur-md shadow-[0_2px_40px_rgba(197,168,74,0.08)]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <button onClick={() => handleNav('home')} className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#C5A84A] flex items-center justify-center">
            <span className="text-[#060C14] font-bold text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>NC</span>
          </div>
          <span className="text-[#E8E0CC] tracking-widest text-sm uppercase font-medium hidden sm:block" style={{ fontFamily: "'Playfair Display', serif" }}>
            Nguzo Camp
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map(item => (
            <button
              key={item.key}
              onClick={() => handleNav(item.key)}
              className={`px-3 py-2 text-xs tracking-widest uppercase transition-all duration-200 ${
                activeSection === item.key
                  ? 'text-[#C5A84A]'
                  : 'text-[#A8A090] hover:text-[#E8E0CC]'
              }`}
            >
              {t(item.label)}
            </button>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {/* Language selector */}
          <div id="lang-dropdown-nav" className="relative">
            <button
              onClick={() => setLangOpen(o => !o)}
              className="flex items-center gap-1.5 text-[#A8A090] hover:text-[#C5A84A] transition-colors text-xs"
            >
              <Globe size={14} />
              <span>{currentLang?.flag}</span>
              <ChevronDown size={12} className={`transition-transform ${langOpen ? 'rotate-180' : ''}`} />
            </button>
            {langOpen && (
              <div className="absolute right-0 top-8 bg-[#0F1923] border border-[#C5A84A]/20 rounded-lg shadow-xl overflow-hidden w-40 z-50">
                {LANGUAGES.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => { setLanguage(lang.code); setLangOpen(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs hover:bg-[#1A2744] transition-colors ${
                      language === lang.code ? 'text-[#C5A84A]' : 'text-[#A8A090]'
                    }`}
                  >
                    <span>{lang.flag}</span>
                    <span>{lang.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Book Now button */}
          <button
            onClick={() => navigate('client_booking' as any)}
            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-[#C5A84A] text-[#060C14] rounded text-xs tracking-widest uppercase hover:bg-[#D4B860] transition-colors"
          >
            Book Now
          </button>

          {user ? (
            <button
              onClick={() => navigate('overview')}
              className="hidden sm:flex items-center gap-2 px-4 py-2 border border-[#C5A84A]/50 text-[#C5A84A] rounded text-xs tracking-widest uppercase hover:bg-[#C5A84A]/10 transition-colors"
            >
              Dashboard
            </button>
          ) : (
            <button
              onClick={() => navigate('login')}
              className="hidden sm:flex items-center gap-2 px-4 py-2 border border-[#C5A84A]/30 text-[#C5A84A] rounded text-xs tracking-widest uppercase hover:bg-[#C5A84A]/10 transition-colors"
            >
              {t('nav.login')}
            </button>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(o => !o)}
            className="lg:hidden text-[#A8A090] hover:text-[#C5A84A] transition-colors"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#060C14]/98 backdrop-blur-md border-t border-[#C5A84A]/10 px-6 pb-6">
          {NAV_ITEMS.map(item => (
            <button
              key={item.key}
              onClick={() => handleNav(item.key)}
              className={`block w-full text-left py-3 text-sm border-b border-[#C5A84A]/05 tracking-wider uppercase ${
                activeSection === item.key ? 'text-[#C5A84A]' : 'text-[#A8A090]'
              }`}
            >
              {t(item.label)}
            </button>
          ))}
          <div className="mt-4 flex gap-2">
            <button onClick={() => navigate('client_booking' as any)} className="flex-1 py-2.5 bg-[#C5A84A] text-[#060C14] rounded text-xs uppercase tracking-widest">
              Book Room
            </button>
            {user ? (
              <button onClick={() => navigate('overview')} className="flex-1 py-2.5 border border-[#C5A84A]/50 text-[#C5A84A] rounded text-xs uppercase tracking-widest">
                Dashboard
              </button>
            ) : (
              <button onClick={() => navigate('login')} className="flex-1 py-2.5 border border-[#C5A84A]/50 text-[#C5A84A] rounded text-xs uppercase tracking-widest">
                {t('nav.login')}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
