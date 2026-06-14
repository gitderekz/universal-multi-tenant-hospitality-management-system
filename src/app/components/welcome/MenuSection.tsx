import { useState } from 'react';
import { useDB } from '../../context/DatabaseContext';

const FOOD_CATEGORIES = ['All', 'Starters', 'Main Course', 'Seafood', 'Local Cuisine', 'Light Bites', 'Desserts'];
const DRINK_CATEGORIES = ['All', 'Beer', 'Spirits', 'Champagne', 'Juices', 'Coffee', 'Mocktails', 'Non-Alcoholic'];

const FOOD_IMAGES: Record<string, string> = {
  'Grilled Tilapia': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=60&h=60&fit=crop',
  'Lobster Thermidor': 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=60&h=60&fit=crop',
  'Beef Tenderloin': 'https://images.unsplash.com/photo-1558030006-450675393462?w=60&h=60&fit=crop',
  'Ugali & Nyama Choma': 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=60&h=60&fit=crop',
  'Caesar Salad': 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=60&h=60&fit=crop',
  'Mushroom Risotto': 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=60&h=60&fit=crop',
  'Club Sandwich': 'https://images.unsplash.com/photo-1528736235302-52922df5c122?w=60&h=60&fit=crop',
  'Chocolate Fondant': 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=60&h=60&fit=crop',
  'Chicken Biryani': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=60&h=60&fit=crop',
  'Garlic Bread': 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=60&h=60&fit=crop',
};

const DRINK_IMAGES: Record<string, string> = {
  'Tusker Lager': 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=60&h=60&fit=crop',
  'Kilimanjaro Premium': 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=60&h=60&fit=crop',
  'Jack Daniels (50ml)': 'https://images.unsplash.com/photo-1619451427882-6abe08a0e7f3?w=60&h=60&fit=crop',
  'Moët & Chandon (Glass)': 'https://images.unsplash.com/photo-1570598912132-0ba1dc952b7d?w=60&h=60&fit=crop',
  'Mango Fresh Juice': 'https://images.unsplash.com/photo-1546173159-315724a31696?w=60&h=60&fit=crop',
  'Passion Fruit Juice': 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=60&h=60&fit=crop',
  'Amarula Cream': 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=60&h=60&fit=crop',
  'Mineral Water (500ml)': 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=60&h=60&fit=crop',
  'Espresso': 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=60&h=60&fit=crop',
  'Tropical Mocktail': 'https://images.unsplash.com/photo-1560526860-1f0e56046c85?w=60&h=60&fit=crop',
};

export function MenuSection() {
  const { menuItems } = useDB();
  const [tab, setTab] = useState<'food' | 'drink'>('food');
  const [category, setCategory] = useState('All');

  const items = tab === 'food' ? menuItems.food : menuItems.drinks;
  const categories = tab === 'food' ? FOOD_CATEGORIES : DRINK_CATEGORIES;
  const filtered = category === 'All' ? items : items.filter(i => (i as any).category === category);
  const imageMap = tab === 'food' ? FOOD_IMAGES : DRINK_IMAGES;

  return (
    <section id="menu" className="py-24 px-6 bg-[#060C14]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-12 bg-[#C5A84A]" />
            <span className="text-[#C5A84A] text-xs tracking-[0.25em] uppercase">Culinary Experience</span>
            <div className="h-px w-12 bg-[#C5A84A]" />
          </div>
          <h2 className="text-4xl sm:text-5xl text-[#E8E0CC]" style={{ fontFamily: "'Playfair Display', serif" }}>
            Our Menu
          </h2>
        </div>

        {/* Food/Drink toggle */}
        <div className="flex justify-center gap-0 mb-8 border border-[#C5A84A]/20 rounded-sm overflow-hidden w-fit mx-auto">
          <button
            onClick={() => { setTab('food'); setCategory('All'); }}
            className={`px-8 py-2.5 text-xs tracking-widest uppercase transition-colors ${
              tab === 'food' ? 'bg-[#C5A84A] text-[#060C14]' : 'text-[#A8A090] hover:text-[#C5A84A]'
            }`}
          >
            Food
          </button>
          <button
            onClick={() => { setTab('drink'); setCategory('All'); }}
            className={`px-8 py-2.5 text-xs tracking-widest uppercase transition-colors ${
              tab === 'drink' ? 'bg-[#C5A84A] text-[#060C14]' : 'text-[#A8A090] hover:text-[#C5A84A]'
            }`}
          >
            Drinks
          </button>
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs tracking-wider uppercase border rounded-sm transition-colors ${
                category === cat
                  ? 'border-[#C5A84A] text-[#C5A84A] bg-[#C5A84A]/10'
                  : 'border-[#C5A84A]/20 text-[#A8A090] hover:border-[#C5A84A]/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map(item => (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 border border-[#C5A84A]/10 hover:border-[#C5A84A]/30 transition-colors group bg-[#080D14]/50 rounded-sm"
            >
              {/* Thumbnail */}
              <div className="w-14 h-14 rounded-sm overflow-hidden flex-shrink-0 bg-[#0F1923]">
                <img
                  src={imageMap[item.name] || `https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=60&h=60&fit=crop`}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-[#E8E0CC] text-sm group-hover:text-[#C5A84A] transition-colors leading-tight">{item.name}</h4>
                  <span className="text-[#C5A84A] text-sm flex-shrink-0">${item.price}</span>
                </div>
                <p className="text-[#6B6555] text-xs mt-0.5 leading-relaxed line-clamp-2">{item.description}</p>
                <span className="inline-block mt-1 text-[10px] text-[#C5A84A]/60 border border-[#C5A84A]/20 px-1.5 py-0.5 rounded-sm">
                  {(item as any).category}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
