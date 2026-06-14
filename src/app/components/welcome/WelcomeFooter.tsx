import { Facebook, Instagram, Twitter, Youtube, Linkedin, Phone, Mail, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface Props {
  onNav: (section: string) => void;
}

export function WelcomeFooter({ onNav }: Props) {
  const { t } = useApp();

  return (
    <footer className="bg-[#030810] border-t border-[#C5A84A]/10 pt-16 pb-8 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#C5A84A] flex items-center justify-center">
                <span className="text-[#060C14] font-bold text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>NC</span>
              </div>
              <span className="text-[#E8E0CC] tracking-widest text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>Nguzo Camp</span>
            </div>
            <p className="text-[#6B6555] text-xs leading-relaxed mb-5">
              Where luxury meets excellence. Redefining hospitality since 1995 with unforgettable experiences across East Africa.
            </p>
            <div className="flex gap-3">
              {[Facebook, Instagram, Twitter, Youtube, Linkedin].map((Icon, i) => (
                <button
                  key={i}
                  className="w-8 h-8 border border-[#C5A84A]/20 flex items-center justify-center hover:border-[#C5A84A] hover:text-[#C5A84A] text-[#6B6555] transition-colors"
                >
                  <Icon size={13} />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-[#C5A84A] text-xs tracking-[0.2em] uppercase mb-5">Quick Links</h4>
            <ul className="space-y-2.5">
              {[
                { label: t('nav.home'), key: 'home' },
                { label: t('nav.about'), key: 'about' },
                { label: t('nav.services'), key: 'services' },
                { label: t('nav.rooms'), key: 'rooms' },
                { label: t('nav.menu'), key: 'menu' },
                { label: t('nav.gallery'), key: 'gallery' },
              ].map(link => (
                <li key={link.key}>
                  <button
                    onClick={() => onNav(link.key)}
                    className="text-[#6B6555] text-xs hover:text-[#C5A84A] transition-colors tracking-wide"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-[#C5A84A] text-xs tracking-[0.2em] uppercase mb-5">Services</h4>
            <ul className="space-y-2.5">
              {[
                t('services.bar'), t('services.restaurant'), t('services.rooms'),
                t('services.recreation'), t('services.conference'),
                t('services.supermarket'), t('services.laundry'), t('services.tours'),
              ].map(s => (
                <li key={s}>
                  <span className="text-[#6B6555] text-xs tracking-wide">{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[#C5A84A] text-xs tracking-[0.2em] uppercase mb-5">Contact</h4>
            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <MapPin size={13} className="text-[#C5A84A] mt-0.5 flex-shrink-0" />
                <span className="text-[#6B6555] text-xs leading-relaxed">Plot 1, Ocean Road, Dar es Salaam, Tanzania</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={13} className="text-[#C5A84A] flex-shrink-0" />
                <span className="text-[#6B6555] text-xs">+255 22 123 4567</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={13} className="text-[#C5A84A] flex-shrink-0" />
                <span className="text-[#6B6555] text-xs">info@nguzolodge.co.tz</span>
              </div>
            </div>

            <div className="mt-6 p-4 border border-[#C5A84A]/15">
              <p className="text-[#6B6555] text-xs mb-2">Newsletter</p>
              <div className="flex">
                <input className="flex-1 bg-[#080D14] border border-[#C5A84A]/20 text-[#E8E0CC] text-xs px-3 py-2 focus:outline-none" placeholder="your@email.com" />
                <button className="px-3 py-2 bg-[#C5A84A] text-[#060C14] text-xs hover:bg-[#D4B860] transition-colors">→</button>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[#C5A84A]/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[#3A3530] text-xs">© 2026 Nguzo Camp Hotels & Resorts. All rights reserved.</p>
          <div className="flex gap-4">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(l => (
              <button key={l} className="text-[#3A3530] hover:text-[#C5A84A] text-xs transition-colors">{l}</button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
