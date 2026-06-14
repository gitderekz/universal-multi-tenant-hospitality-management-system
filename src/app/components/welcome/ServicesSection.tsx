import { Utensils, Beer, BedDouble, Dumbbell, Users, ShoppingCart, Shirt, Trophy, MapPin, Waves } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface Props {
  onNav: (section: string) => void;
}

const SERVICES = [
  { key: 'bar', icon: Beer, image: 'https://images.unsplash.com/photo-1575444758702-4a6b9222336e?w=400&h=280&fit=crop', desc: 'Premium spirits, craft cocktails, and live entertainment every night.' },
  { key: 'restaurant', icon: Utensils, image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=280&fit=crop', desc: 'International and local cuisine prepared by award-winning chefs.' },
  { key: 'rooms', icon: BedDouble, image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=280&fit=crop', desc: '200+ rooms from Standard to Presidential, all impeccably appointed.' },
  { key: 'recreation', icon: Dumbbell, image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=280&fit=crop', desc: 'World-class gym, pool, massage, arcade, and playground facilities.' },
  { key: 'conference', icon: Users, image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400&h=280&fit=crop', desc: 'State-of-the-art conference halls seating 20 to 500 delegates.' },
  { key: 'supermarket', icon: ShoppingCart, image: 'https://images.unsplash.com/photo-1604719312566-8912e9c8a213?w=400&h=280&fit=crop', desc: 'Full-service supermarket stocked with local and imported goods.' },
  { key: 'laundry', icon: Shirt, image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&h=280&fit=crop', desc: 'Express laundry, dry cleaning, and pressing delivered to your room.' },
  { key: 'stadium', icon: Trophy, image: 'https://images.unsplash.com/photo-1577223625816-7546f13df25d?w=400&h=280&fit=crop', desc: 'Full stadium and indoor sports arena for events, matches, and concerts.' },
  { key: 'tours', icon: MapPin, image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=280&fit=crop', desc: 'Curated safari, island, and cultural tours with expert local guides.' },
];

export function ServicesSection({ onNav }: Props) {
  const { t, navigate } = useApp();

  return (
    <section id="services" className="py-24 px-6 bg-[#060C14]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-12 bg-[#C5A84A]" />
            <span className="text-[#C5A84A] text-xs tracking-[0.25em] uppercase">What We Offer</span>
            <div className="h-px w-12 bg-[#C5A84A]" />
          </div>
          <h2
            className="text-4xl sm:text-5xl text-[#E8E0CC]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {t('services.title')}
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES.map(svc => (
            <div
              key={svc.key}
              className="group relative overflow-hidden rounded-sm cursor-pointer"
              onClick={() => navigate('login')}
            >
              {/* Image */}
              <div className="h-48 overflow-hidden bg-[#0F1923]">
                <img
                  src={svc.image}
                  alt={t(`services.${svc.key}`)}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060C14] via-[#060C14]/40 to-transparent" />
              </div>

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <div className="flex items-center gap-2 mb-1">
                  <svc.icon size={14} className="text-[#C5A84A]" />
                  <h3 className="text-[#E8E0CC] text-sm tracking-wide">{t(`services.${svc.key}`)}</h3>
                </div>
                <p className="text-[#A8A090] text-xs leading-relaxed max-h-0 group-hover:max-h-20 overflow-hidden transition-all duration-300">
                  {svc.desc}
                </p>
              </div>

              {/* Gold border on hover */}
              <div className="absolute inset-0 border border-[#C5A84A]/0 group-hover:border-[#C5A84A]/30 transition-all duration-300 pointer-events-none" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
