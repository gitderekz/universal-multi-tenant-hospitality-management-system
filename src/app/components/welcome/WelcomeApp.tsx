import { useState, useEffect } from 'react';
import { WelcomeNavbar } from './WelcomeNavbar';
import { HeroSection } from './HeroSection';
import { AboutSection } from './AboutSection';
import { ServicesSection } from './ServicesSection';
import { RoomsSection } from './RoomsSection';
import { MenuSection } from './MenuSection';
import { GallerySection } from './GallerySection';
import { ContactSection } from './ContactSection';
import { WelcomeFooter } from './WelcomeFooter';

export function WelcomeApp() {
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'services', 'rooms', 'menu', 'gallery', 'contact'];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 100 && rect.bottom > 100) {
            setActiveSection(id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[#080D14] text-[#E8E0CC] min-h-screen" style={{ fontFamily: "'Inter', sans-serif" }}>
      <WelcomeNavbar activeSection={activeSection} onNav={scrollTo} />
      <main>
        <HeroSection onNav={scrollTo} />
        <AboutSection />
        <ServicesSection onNav={scrollTo} />
        <RoomsSection />
        <MenuSection />
        <GallerySection />
        <ContactSection />
      </main>
      <WelcomeFooter onNav={scrollTo} />
    </div>
  );
}
