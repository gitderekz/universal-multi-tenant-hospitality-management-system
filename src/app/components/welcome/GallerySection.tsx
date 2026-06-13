import { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { useDB } from '../../context/DatabaseContext';

const FALLBACK_GALLERY = [
  { src: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=400&fit=crop', alt: 'Hotel Lobby', category: 'Lobby' },
  { src: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&h=400&fit=crop', alt: 'Hotel Exterior', category: 'Exterior' },
  { src: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=400&fit=crop', alt: 'Luxury Room', category: 'Rooms' },
  { src: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&h=400&fit=crop', alt: 'Swimming Pool', category: 'Recreation' },
  { src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop', alt: 'Fine Dining', category: 'Restaurant' },
  { src: 'https://images.unsplash.com/photo-1575444758702-4a6b9222336e?w=600&h=400&fit=crop', alt: 'Bar Lounge', category: 'Bar' },
];

export function GallerySection() {
  const { websiteContent } = useDB();
  const [lightbox, setLightbox] = useState<string | null>(null);

  const galleryImages = websiteContent.gallery_images.length > 0
    ? websiteContent.gallery_images.map((src, i) => ({ src, alt: `Gallery ${i + 1}` }))
    : FALLBACK_GALLERY.map(g => ({ src: g.src, alt: g.alt }));

  return (
    <section id="gallery" className="py-24 px-6 bg-[#080D14]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-12 bg-[#C5A84A]" />
            <span className="text-[#C5A84A] text-xs tracking-[0.25em] uppercase">Visual Journey</span>
            <div className="h-px w-12 bg-[#C5A84A]" />
          </div>
          <h2 className="text-4xl sm:text-5xl text-[#E8E0CC]" style={{ fontFamily: "'Playfair Display', serif" }}>Gallery</h2>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {galleryImages.map((img, i) => (
            <div
              key={i}
              className="relative group cursor-pointer overflow-hidden rounded-sm bg-[#0F1923] aspect-[4/3]"
              onClick={() => setLightbox(img.src)}
            >
              <img src={img.src} alt={img.alt} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-[#060C14]/0 group-hover:bg-[#060C14]/60 transition-colors duration-300 flex items-center justify-center">
                <ZoomIn size={24} className="text-[#C5A84A] opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[100] bg-[#060C14]/95 flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 text-[#A8A090] hover:text-[#C5A84A] transition-colors" onClick={() => setLightbox(null)}>

            <X size={28} />
          </button>
          <img
            src={lightbox}
            alt="Gallery photo"
            className="max-w-full max-h-[85vh] object-contain rounded-sm"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
