import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function RegisterPage() {
  const { navigate, t } = useApp();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', id_type: 'passport', id_number: '' });
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 2) { setStep(2); return; }
    setLoading(true);
    setTimeout(() => { setSubmitted(true); setLoading(false); }, 1200);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#080D14] flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-[#C5A84A]/20 border border-[#C5A84A]/40 flex items-center justify-center mx-auto mb-6">
            <Check size={28} className="text-[#C5A84A]" />
          </div>
          <h2 className="text-3xl text-[#E8E0CC] mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>Account Created!</h2>
          <p className="text-[#A8A090] text-sm mb-6">Welcome to Nguzo Camp. You can now log in and start booking our world-class services.</p>
          <button
            onClick={() => navigate('login')}
            className="px-8 py-3.5 bg-[#C5A84A] text-[#060C14] text-sm tracking-widest uppercase hover:bg-[#D4B860] transition-colors"
          >
            Sign In Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080D14] flex">
      <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&h=1200&fit=crop"
          alt="Nguzo Camp Room"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060C14]/90 via-[#060C14]/50 to-transparent" />
        <div className="relative z-10 p-12 flex flex-col justify-end">
          <h1 className="text-3xl text-[#E8E0CC] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Join Nguzo Camp</h1>
          <p className="text-[#A8A090] text-sm">Create your account and unlock exclusive access to world-class hospitality.</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-14 overflow-y-auto">
        <div className="w-full max-w-md mx-auto">
          <button
            onClick={() => navigate('login')}
            className="flex items-center gap-2 text-[#A8A090] hover:text-[#C5A84A] text-xs uppercase tracking-wider mb-8 transition-colors"
          >
            <ArrowLeft size={14} /> Back to Login
          </button>

          <div className="mb-8">
            <h2 className="text-3xl text-[#E8E0CC] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
              {t('auth.register')}
            </h2>
            {/* Steps */}
            <div className="flex items-center gap-3 mt-4">
              {[1, 2].map(s => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors ${
                    step >= s ? 'bg-[#C5A84A] text-[#060C14]' : 'border border-[#C5A84A]/30 text-[#A8A090]'
                  }`}>{s}</div>
                  <span className="text-xs text-[#6B6555]">{s === 1 ? 'Personal Info' : 'Identity'}</span>
                  {s < 2 && <div className="w-8 h-px bg-[#C5A84A]/20" />}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleNext} className="space-y-4">
            {step === 1 ? (
              <>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Full Name</label>
                  <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3.5 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                    placeholder="John Smith" />
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Email Address</label>
                  <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3.5 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                    placeholder="john@example.com" />
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Phone Number</label>
                  <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3.5 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                    placeholder="+255 700 000 000" />
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Password</label>
                  <input type="password" required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3.5 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                    placeholder="••••••••" minLength={8} />
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">Confirm Password</label>
                  <input type="password" required value={form.confirm} onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
                    className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3.5 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                    placeholder="••••••••" />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">ID Type</label>
                  <select value={form.id_type} onChange={e => setForm(f => ({ ...f, id_type: e.target.value }))}
                    className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3.5 focus:outline-none focus:border-[#C5A84A]/60 transition-colors">
                    <option value="passport" className="bg-[#0F1923]">Passport</option>
                    <option value="national_id" className="bg-[#0F1923]">National ID</option>
                    <option value="driving_license" className="bg-[#0F1923]">Driving License</option>
                  </select>
                </div>
                <div>
                  <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">ID Number</label>
                  <input required value={form.id_number} onChange={e => setForm(f => ({ ...f, id_number: e.target.value }))}
                    className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3.5 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                    placeholder="e.g. AB123456" />
                </div>
                <div className="bg-[#0F1923] border border-[#C5A84A]/15 p-4 text-xs text-[#6B6555] leading-relaxed">
                  By creating an account, you agree to our Terms of Service and Privacy Policy. Your personal data is protected under our GDPR-compliant data handling policies.
                </div>
              </>
            )}

            <div className="flex gap-3">
              {step === 2 && (
                <button type="button" onClick={() => setStep(1)} className="flex-1 py-4 border border-[#C5A84A]/30 text-[#C5A84A] text-sm tracking-widest uppercase hover:bg-[#C5A84A]/10 transition-colors">
                  Back
                </button>
              )}
              <button type="submit" disabled={loading}
                className="flex-1 py-4 bg-[#C5A84A] text-[#060C14] text-sm tracking-widest uppercase hover:bg-[#D4B860] transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                {loading ? (
                  <div className="w-4 h-4 border-2 border-[#060C14]/30 border-t-[#060C14] rounded-full animate-spin" />
                ) : (step === 1 ? 'Continue' : t('auth.register'))}
              </button>
            </div>
          </form>

          <p className="text-center text-[#6B6555] text-xs mt-6">
            Already have an account?{' '}
            <button onClick={() => navigate('login')} className="text-[#C5A84A] hover:underline">{t('auth.login')}</button>
          </p>
        </div>
      </div>
    </div>
  );
}
