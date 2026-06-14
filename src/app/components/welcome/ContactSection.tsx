import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useDB } from '../../context/DatabaseContext';
import { toast } from 'sonner';

export function ContactSection() {
  const { t } = useApp();
  const { setMessages } = useDB();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '', subject: 'General Inquiry' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const newMsg = {
        id: `msg-${Date.now()}`,
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: form.subject,
        message: form.message,
        read: false,
        replied: false,
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [newMsg, ...prev]);
      setSent(true);
      setLoading(false);
      toast.success('Message sent! We will reply within 24 hours.');
    }, 1200);
  };

  const CONTACTS = [
    { icon: MapPin, label: 'Address', value: 'Plot 1, Ocean Road, Dar es Salaam, Tanzania' },
    { icon: Phone, label: 'Phone', value: '+255 22 123 4567' },
    { icon: Mail, label: 'Email', value: 'info@nguzolodge.co.tz' },
    { icon: Clock, label: 'Hours', value: 'Reception: 24/7 | Restaurant: 6am–11pm' },
  ];

  return (
    <section id="contact" className="py-24 px-6 bg-[#060C14]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-12 bg-[#C5A84A]" />
            <span className="text-[#C5A84A] text-xs tracking-[0.25em] uppercase">Reach Us</span>
            <div className="h-px w-12 bg-[#C5A84A]" />
          </div>
          <h2 className="text-4xl sm:text-5xl text-[#E8E0CC]" style={{ fontFamily: "'Playfair Display', serif" }}>
            {t('contact.title')}
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact info */}
          <div>
            <div className="relative h-56 rounded-sm overflow-hidden mb-8 bg-[#0F1923]">
              <img
                src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=700&h=400&fit=crop"
                alt="Nguzo Camp Hotel"
                className="w-full h-full object-cover opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060C14]/80 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <h3 className="text-[#E8E0CC] text-lg" style={{ fontFamily: "'Playfair Display', serif" }}>Nguzo Camp Hotel & Resort</h3>
                <p className="text-[#C5A84A] text-xs tracking-wider">★★★★★ 5-Star Property</p>
              </div>
            </div>

            <div className="space-y-5">
              {CONTACTS.map(c => (
                <div key={c.label} className="flex items-start gap-4">
                  <div className="w-10 h-10 border border-[#C5A84A]/30 flex items-center justify-center flex-shrink-0">
                    <c.icon size={16} className="text-[#C5A84A]" />
                  </div>
                  <div>
                    <p className="text-[#6B6555] text-xs uppercase tracking-wider">{c.label}</p>
                    <p className="text-[#A8A090] text-sm mt-0.5">{c.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div>
            {sent ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-4">
                <CheckCircle size={48} className="text-[#C5A84A]" />
                <h3 className="text-[#E8E0CC] text-xl" style={{ fontFamily: "'Playfair Display', serif" }}>Message Sent!</h3>
                <p className="text-[#A8A090] text-sm">Thank you for reaching out. Our team will reply to <span className="text-[#C5A84A]">{form.email}</span> within 24 hours.</p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', message: '', subject: 'General Inquiry' }); }}
                  className="mt-4 px-6 py-2.5 border border-[#C5A84A]/40 text-[#C5A84A] text-xs uppercase tracking-widest hover:bg-[#C5A84A]/10 transition-colors">
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">{t('contact.name')}</label>
                    <input
                      required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                      placeholder="John Smith"
                    />
                  </div>
                  <div>
                    <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">{t('contact.email')}</label>
                    <input
                      required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Phone</label>
                  <input
                    value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                    placeholder="+255 700 000 000"
                  />
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Subject</label>
                  <select value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                    className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors">
                    {['General Inquiry', 'Room Booking', 'Conference Booking', 'Restaurant Reservation', 'Tour Inquiry', 'Complaint / Feedback'].map(s => (
                      <option key={s} value={s} className="bg-[#0F1923]">{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">{t('contact.message')}</label>
                  <textarea
                    required rows={5} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3 focus:outline-none focus:border-[#C5A84A]/60 transition-colors resize-none placeholder:text-[#3A3530]"
                    placeholder="How can we help you?"
                  />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-4 bg-[#C5A84A] text-[#060C14] text-sm tracking-widest uppercase hover:bg-[#D4B860] transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-[#060C14]/30 border-t-[#060C14] rounded-full animate-spin" />
                  ) : (<><Send size={14} /> {t('contact.send')}</>)}
                </button>
                <p className="text-[#3A3530] text-xs text-center">
                  Your message is saved securely and our team will reply to your email within 24 hours.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
