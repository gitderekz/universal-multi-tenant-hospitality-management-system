import { useState } from 'react';
import { Wifi, Tv, Wind, Star, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const ROOMS_SHOWCASE = [
  {
    type: 'Standard', price: 85, image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=400&fit=crop',
    amenities: ['WiFi', 'AC', 'TV', 'Mini Bar'],
    desc: 'Elegant comfort with all essential amenities for a perfect stay.',
  },
  {
    type: 'Deluxe', price: 150, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&h=400&fit=crop',
    amenities: ['WiFi', 'AC', 'TV', 'Mini Bar', 'Bathtub', 'Sea View'],
    desc: 'Elevated luxury with ocean panoramas and premium furnishings.',
    featured: true,
  },
  {
    type: 'Executive', price: 250, image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&h=400&fit=crop',
    amenities: ['WiFi', 'AC', 'TV', 'Mini Bar', 'Jacuzzi', 'Lounge Access'],
    desc: 'Designed for discerning business travelers who demand the best.',
  },
  {
    type: 'Presidential Suite', price: 1200, image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600&h=400&fit=crop',
    amenities: ['WiFi', 'Private Pool', 'Kitchen', 'Butler 24/7', 'Dining Room'],
    desc: 'The pinnacle of luxury — your own private palace in the sky.',
  },
];

export function RoomsSection() {
  const { t, navigate } = useApp();
  const [selected, setSelected] = useState(1);

  const room = ROOMS_SHOWCASE[selected];

  return (
    <section id="rooms" className="py-24 px-6 bg-[#080D14]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-12 bg-[#C5A84A]" />
            <span className="text-[#C5A84A] text-xs tracking-[0.25em] uppercase">Accommodation</span>
            <div className="h-px w-12 bg-[#C5A84A]" />
          </div>
          <h2 className="text-4xl sm:text-5xl text-[#E8E0CC]" style={{ fontFamily: "'Playfair Display', serif" }}>
            {t('rooms.title')}
          </h2>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Room type selector */}
          <div className="lg:col-span-2 flex flex-row lg:flex-col gap-2">
            {ROOMS_SHOWCASE.map((r, i) => (
              <button
                key={r.type}
                onClick={() => setSelected(i)}
                className={`flex-1 lg:flex-none text-left px-4 py-4 border transition-all duration-200 ${
                  selected === i
                    ? 'border-[#C5A84A] bg-[#C5A84A]/10'
                    : 'border-[#C5A84A]/15 hover:border-[#C5A84A]/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm tracking-wide ${selected === i ? 'text-[#C5A84A]' : 'text-[#A8A090]'}`}>{r.type}</span>
                  {r.featured && <Star size={10} fill="#C5A84A" className="text-[#C5A84A]" />}
                </div>
                <div className={`text-xs mt-0.5 ${selected === i ? 'text-[#C5A84A]' : 'text-[#6B6555]'}`}>
                  From ${r.price}/night
                </div>
              </button>
            ))}
          </div>

          {/* Room showcase */}
          <div className="lg:col-span-3 space-y-4">
            <div className="relative h-72 rounded-sm overflow-hidden bg-[#0F1923]">
              <img
                key={room.type}
                src={room.image}
                alt={`${room.type} room`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060C14]/80 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <h3 className="text-[#E8E0CC] text-xl" style={{ fontFamily: "'Playfair Display', serif" }}>{room.type}</h3>
                <p className="text-[#C5A84A] text-sm">${room.price} {t('rooms.per_night')}</p>
              </div>
              {room.featured && (
                <div className="absolute top-4 right-4 bg-[#C5A84A] text-[#060C14] text-xs px-3 py-1 tracking-wider uppercase">
                  Most Popular
                </div>
              )}
            </div>

            <p className="text-[#A8A090] text-sm">{room.desc}</p>

            <div className="grid grid-cols-2 gap-2">
              {room.amenities.map(a => (
                <div key={a} className="flex items-center gap-2 text-xs text-[#A8A090]">
                  <Check size={12} className="text-[#C5A84A] flex-shrink-0" />
                  {a}
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate('login')}
              className="w-full py-3.5 bg-[#C5A84A] text-[#060C14] text-sm tracking-widest uppercase hover:bg-[#D4B860] transition-colors"
            >
              {t('rooms.book')}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
