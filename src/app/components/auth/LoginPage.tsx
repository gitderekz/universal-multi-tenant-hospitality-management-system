import { useState } from 'react';
import { Eye, EyeOff, ArrowLeft, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_USERS } from '../../data/mockData';

export function LoginPage() {
  const { login, navigate, t } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const demoAccounts = [
    { label: 'Super Admin', email: 'superadmin@nguzolodge.com', password: 'admin123', color: '#C5A84A' },
    { label: 'Manager', email: 'manager@nguzolodge.com', password: 'manager123', color: '#4A8FD4' },
    { label: 'Receptionist', email: 'reception@nguzolodge.com', password: 'reception123', color: '#52B788' },
    { label: 'Cashier', email: 'cashier@nguzolodge.com', password: 'cashier123', color: '#A855F7' },
    { label: 'Waiter', email: 'waiter@nguzolodge.com', password: 'waiter123', color: '#FB923C' },
    { label: 'Chef/Cook', email: 'cook@nguzolodge.com', password: 'cook123', color: '#EF4444' },
    { label: 'Bartender', email: 'bar@nguzolodge.com', password: 'bar123', color: '#06B6D4' },
    { label: 'Accountant', email: 'accountant@nguzolodge.com', password: 'account123', color: '#84CC16' },
    { label: 'Client', email: 'client@example.com', password: 'client123', color: '#F59E0B' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      const success = login(email, password);
      if (!success) setError('Invalid email or password. Try a demo account below.');
      setLoading(false);
    }, 800);
  };

  const loginAs = (acct: typeof demoAccounts[0]) => {
    setEmail(acct.email);
    setPassword(acct.password);
    setLoading(true);
    setTimeout(() => {
      login(acct.email, acct.password);
      setLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#080D14] flex">
      {/* Left: branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900&h=1200&fit=crop"
          alt="Nguzo Camp"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060C14]/90 via-[#060C14]/50 to-transparent" />
        <div className="relative z-10 p-12 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#C5A84A] flex items-center justify-center">
              <span className="text-[#060C14] font-bold text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>NC</span>
            </div>
            <span className="text-[#E8E0CC] tracking-widest text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>Nguzo Camp</span>
          </div>
          <div>
            <div className="flex gap-1 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="#C5A84A" className="text-[#C5A84A]" />)}
            </div>
            <h1 className="text-4xl text-[#E8E0CC] mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
              Welcome Back
            </h1>
            <p className="text-[#A8A090] text-sm max-w-xs leading-relaxed">
              Access your personalized dashboard and manage the full spectrum of Nguzo Camp services.
            </p>
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-14 overflow-y-auto">
        <div className="w-full max-w-md mx-auto">
          <button
            onClick={() => navigate('welcome')}
            className="flex items-center gap-2 text-[#A8A090] hover:text-[#C5A84A] text-xs uppercase tracking-wider mb-8 transition-colors"
          >
            <ArrowLeft size={14} /> Back to Website
          </button>

          <div className="mb-8">
            <h2 className="text-3xl text-[#E8E0CC] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
              {t('auth.login')}
            </h2>
            <p className="text-[#A8A090] text-sm">Enter your credentials to access the system.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 mb-6">
            <div>
              <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">{t('auth.email')}</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3.5 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                placeholder="your@email.com"
              />
            </div>
            <div>
              <label className="text-[#6B6555] text-xs uppercase tracking-wider block mb-1.5">{t('auth.password')}</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-[#0F1923] border border-[#C5A84A]/20 text-[#E8E0CC] text-sm px-4 py-3.5 pr-12 focus:outline-none focus:border-[#C5A84A]/60 transition-colors placeholder:text-[#3A3530]"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6555] hover:text-[#C5A84A] transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-900/20 border border-red-500/30 text-red-400 text-xs px-4 py-3 rounded-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#C5A84A] text-[#060C14] text-sm tracking-widest uppercase hover:bg-[#D4B860] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-[#060C14]/30 border-t-[#060C14] rounded-full animate-spin" />
              ) : t('auth.login')}
            </button>
          </form>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-[#C5A84A]/15" />
            <span className="text-[#3A3530] text-xs">Quick Demo Access</span>
            <div className="flex-1 h-px bg-[#C5A84A]/15" />
          </div>

          {/* Demo accounts grid */}
          <div className="grid grid-cols-3 gap-2">
            {demoAccounts.map(acct => (
              <button
                key={acct.label}
                onClick={() => loginAs(acct)}
                className="p-2.5 border border-[#C5A84A]/15 hover:border-[#C5A84A]/40 text-center transition-all group"
                style={{ borderColor: `${acct.color}20` }}
              >
                <div className="w-6 h-6 rounded-full mx-auto mb-1.5 flex items-center justify-center" style={{ backgroundColor: `${acct.color}20` }}>
                  <span className="text-xs" style={{ color: acct.color }}>{acct.label[0]}</span>
                </div>
                <span className="text-[#6B6555] text-xs block group-hover:text-[#A8A090] transition-colors">{acct.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="text-[#6B6555] text-xs">
              Don't have an account?{' '}
              <button onClick={() => navigate('register')} className="text-[#C5A84A] hover:underline">
                {t('auth.register')}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
