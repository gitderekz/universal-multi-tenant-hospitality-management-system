import { Award, Users, Globe, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function AboutSection() {
  const { t } = useApp();

  const values = [
    { icon: Award, title: 'Excellence', desc: 'Every detail curated to perfection — from room service to fine dining.' },
    { icon: Users, title: 'Personalized', desc: 'We remember your preferences, so every visit feels like coming home.' },
    { icon: Globe, title: 'Global Standard', desc: 'International hospitality standards with authentic local warmth.' },
    { icon: Shield, title: 'Privacy & Trust', desc: 'Your security and privacy are our highest priority, always.' },
  ];

  return (
    <section id="about" className="py-24 px-6 bg-[#080D14]">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Image grid */}
          <div className="relative grid grid-cols-2 gap-3">
            <div className="col-span-2 h-64 rounded-sm overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&h=400&fit=crop&auto=format"
                alt="Nguzo Camp Hotel exterior"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="h-44 rounded-sm overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=350&fit=crop&auto=format"
                alt="Fine dining restaurant"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="h-44 rounded-sm overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400&h=350&fit=crop&auto=format"
                alt="Swimming pool"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            {/* Gold badge overlay */}
            <div className="absolute -bottom-4 -right-4 w-28 h-28 bg-[#C5A84A] flex flex-col items-center justify-center rounded-full shadow-xl">
              <span className="text-[#060C14] text-2xl" style={{ fontFamily: "'Playfair Display', serif" }}>30</span>
              <span className="text-[#060C14] text-xs tracking-wider uppercase">Years</span>
            </div>
          </div>

          {/* Text */}
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="h-px w-12 bg-[#C5A84A]" />
              <span className="text-[#C5A84A] text-xs tracking-[0.25em] uppercase">About Us</span>
            </div>
            <h2
              className="text-4xl sm:text-5xl text-[#E8E0CC] mb-6 leading-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {t('about.title')}
            </h2>
            <p className="text-[#A8A090] text-sm mb-4 leading-relaxed">
              {t('about.subtitle')}
            </p>
            <p className="text-[#A8A090] text-sm mb-8 leading-relaxed">
              {t('about.desc')}
            </p>

            <div className="grid grid-cols-2 gap-4">
              {values.map(v => (
                <div key={v.title} className="p-4 border border-[#C5A84A]/15 rounded-sm hover:border-[#C5A84A]/40 transition-colors group">
                  <v.icon size={20} className="text-[#C5A84A] mb-2" />
                  <h4 className="text-[#E8E0CC] text-sm mb-1">{v.title}</h4>
                  <p className="text-[#A8A090] text-xs leading-relaxed">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
