import { useEffect, useRef } from 'react';
import { ChevronDown, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useDB } from '../../context/DatabaseContext';

interface Props {
  onNav: (section: string) => void;
}

export function HeroSection({ onNav }: Props) {
  const { t, navigate } = useApp();
  const { websiteContent } = useDB();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number; gold: boolean }[] = [];

    for (let i = 0; i < 120; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 1.5 + 0.3,
        opacity: Math.random() * 0.5 + 0.1,
        gold: Math.random() > 0.7,
      });
    }

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(197, 168, 74, ${p.opacity})`
          : `rgba(232, 224, 204, ${p.opacity * 0.5})`;
        ctx.fill();
      }
      animId = requestAnimationFrame(animate);
    };

    animate();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section id="home" className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600&h=900&fit=crop&auto=format)' }}
      />
      {/* Deep overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#060C14]/80 via-[#060C14]/60 to-[#060C14]/95" />

      {/* Particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Gold accent lines */}
      <div className="absolute top-1/4 left-0 w-24 h-px bg-gradient-to-r from-transparent to-[#C5A84A]/40" />
      <div className="absolute top-1/4 right-0 w-24 h-px bg-gradient-to-l from-transparent to-[#C5A84A]/40" />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
        {/* Stars */}
        <div className="flex justify-center gap-1 mb-6">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={14} fill="#C5A84A" className="text-[#C5A84A]" />
          ))}
        </div>

        {/* Tagline */}
        <div className="mb-4 flex items-center justify-center gap-4">
          <div className="h-px w-16 bg-[#C5A84A]/50" />
          <span className="text-[#C5A84A] text-xs tracking-[0.3em] uppercase">{websiteContent.hotel_tagline}</span>
          <div className="h-px w-16 bg-[#C5A84A]/50" />
        </div>

        <h1
          className="text-4xl sm:text-6xl lg:text-7xl text-[#E8E0CC] leading-tight mb-6"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {websiteContent.hero_title}
        </h1>

        <p className="text-[#A8A090] text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          {websiteContent.hero_subtitle}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('client_booking')}
            className="group px-8 py-4 bg-[#C5A84A] text-[#060C14] text-sm tracking-widest uppercase hover:bg-[#D4B860] transition-all duration-300 shadow-[0_0_30px_rgba(197,168,74,0.3)] hover:shadow-[0_0_50px_rgba(197,168,74,0.5)]"
          >
            {websiteContent.hero_cta_primary}
          </button>
          <button
            onClick={() => onNav('services')}
            className="px-8 py-4 border border-[#C5A84A]/40 text-[#C5A84A] text-sm tracking-widest uppercase hover:border-[#C5A84A] hover:bg-[#C5A84A]/10 transition-all duration-300"
          >
            {websiteContent.hero_cta_secondary}
          </button>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto border-t border-[#C5A84A]/15 pt-8">
          {[
            { value: '200+', label: 'Luxury Rooms' },
            { value: '30+', label: 'Years of Excellence' },
            { value: '15K+', label: 'Happy Guests' },
          ].map(stat => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl sm:text-3xl text-[#C5A84A]" style={{ fontFamily: "'Playfair Display', serif" }}>{stat.value}</div>
              <div className="text-[#A8A090] text-xs tracking-wider mt-1 uppercase">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={() => onNav('about')}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[#C5A84A]/60 hover:text-[#C5A84A] transition-colors animate-bounce"
      >
        <span className="text-xs tracking-widest uppercase">Scroll</span>
        <ChevronDown size={16} />
      </button>
    </section>
  );
}
