import { useState } from 'react';
import { Building2, Globe, Palette, Bell, Receipt, DollarSign, Save, Check } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { useDB, CURRENCY_PRESETS } from '../../../context/DatabaseContext';
import { useCurrency } from '../../../hooks/useCurrency';
import { LANGUAGES } from '../../../data/translations';
import { HOTELS } from '../../../data/mockData';
import { toast } from 'sonner';

export function SettingsModule() {
  const { theme, toggleTheme, language, setLanguage } = useApp();
  const { currency, setCurrency, addAuditEntry, websiteContent, setWebsiteContent } = useDB();
  const { format } = useCurrency();
  const [activeTab, setActiveTab] = useState('general');
  const [hotelSettings, setHotelSettings] = useState({
    name: 'Nguzo Camp Hotel & Resort', email: 'info@nguzolodge.co.tz', phone: '+255 22 123 4567',
    address: 'Plot 1, Ocean Road', city: 'Dar es Salaam', country: 'Tanzania',
    tax_rate: 18, check_in_time: '14:00', check_out_time: '11:00',
  });
  const [receiptSettings, setReceiptSettings] = useState({
    show_logo: true, show_tax: true, footer_text: 'Thank you for choosing Nguzo Camp Hotel & Resort.',
    receipt_copies: 2, invoice_prefix: 'INV-', booking_prefix: 'BK-',
  });
  const [notifSettings, setNotifSettings] = useState({
    email_bookings: true, email_payments: true, sms_checkin: false, push_orders: true,
    low_stock_alerts: true, daily_summary: false,
  });
  const [customCurrency, setCustomCurrency] = useState({ symbol: '', code: '', name: '' });
  const [showCustom, setShowCustom] = useState(false);

  const handleSave = () => {
    toast.success('Settings saved successfully');
    addAuditEntry({ user: 'Admin', user_id: 'u1', role: 'manager', action: 'SETTINGS_SAVED', module: 'Settings', target: `Tab: ${activeTab}` });
  };

  const applyCurrency = (preset: typeof CURRENCY_PRESETS[0]) => {
    setCurrency(preset);
    toast.success(`Currency changed to ${preset.name} (${preset.symbol})`);
    addAuditEntry({ user: 'Admin', user_id: 'u1', role: 'manager', action: 'CURRENCY_CHANGED', module: 'Settings', target: `${preset.code} — ${preset.symbol}` });
  };

  const applyCustomCurrency = () => {
    if (!customCurrency.symbol || !customCurrency.code) { toast.error('Symbol and code are required'); return; }
    setCurrency({ ...CURRENCY_PRESETS[0], ...customCurrency, position: 'before', decimal_places: 2 });
    toast.success(`Custom currency ${customCurrency.symbol} applied`);
    setShowCustom(false);
  };

  const TABS = [
    { key: 'general', label: 'General', icon: Building2 },
    { key: 'currency', label: 'Currency', icon: DollarSign },
    { key: 'appearance', label: 'Appearance', icon: Palette },
    { key: 'receipt', label: 'Receipts', icon: Receipt },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'branches', label: 'Branches', icon: Globe },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Settings</h1>
          <p className="text-muted-foreground text-sm">Configure system preferences, currency, branches, and integrations</p>
        </div>
        <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Save size={14} /> Save Changes
        </button>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        {/* Sidebar tabs */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            {TABS.map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs border-b border-border transition-colors ${activeTab === tab.key ? 'bg-primary/10 text-primary border-r-2 border-r-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
                <tab.icon size={14} />
                {tab.label}
                {tab.key === 'currency' && <span className="ml-auto text-primary text-[10px] border border-primary/30 px-1 rounded">{currency.symbol}</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Settings content */}
        <div className="lg:col-span-3 bg-card border border-border rounded-lg p-5 space-y-5">

          {/* ── GENERAL ── */}
          {activeTab === 'general' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Hotel Information</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { label: 'Hotel Name', key: 'name', type: 'text' },
                  { label: 'Email', key: 'email', type: 'email' },
                  { label: 'Phone', key: 'phone', type: 'text' },
                  { label: 'Address', key: 'address', type: 'text' },
                  { label: 'City', key: 'city', type: 'text' },
                  { label: 'Country', key: 'country', type: 'text' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="text-xs text-muted-foreground block mb-1">{field.label}</label>
                    <input type={field.type} value={(hotelSettings as any)[field.key]} onChange={e => setHotelSettings(p => ({ ...p, [field.key]: e.target.value }))}
                      className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                  </div>
                ))}
              </div>
              <h3 className="text-foreground text-sm border-b border-border pb-3 pt-2">Operational Settings</h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Tax Rate (%)</label>
                  <input type="number" value={hotelSettings.tax_rate} onChange={e => setHotelSettings(p => ({ ...p, tax_rate: +e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Check-in Time</label>
                  <input type="time" value={hotelSettings.check_in_time} onChange={e => setHotelSettings(p => ({ ...p, check_in_time: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Check-out Time</label>
                  <input type="time" value={hotelSettings.check_out_time} onChange={e => setHotelSettings(p => ({ ...p, check_out_time: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
              </div>
            </>
          )}

          {/* ── CURRENCY ── */}
          {activeTab === 'currency' && (
            <>
              <div>
                <h3 className="text-foreground text-sm border-b border-border pb-3">Currency Settings</h3>
                <p className="text-muted-foreground text-xs mt-2 mb-4">
                  The selected currency will be used throughout the entire system — all prices, invoices, receipts, reports, and displays.
                </p>

                {/* Current currency */}
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mb-5">
                  <p className="text-xs text-muted-foreground mb-1">Currently Active</p>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-bold text-primary">{currency.symbol}</span>
                    <div>
                      <p className="text-foreground text-sm">{currency.name}</p>
                      <p className="text-muted-foreground text-xs">{currency.code} · Example: {format(1250000)}</p>
                    </div>
                  </div>
                </div>

                {/* Preset grid */}
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Select Currency</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CURRENCY_PRESETS.map(preset => (
                    <button key={preset.code} onClick={() => applyCurrency(preset)}
                      className={`flex items-center justify-between p-3 border rounded-lg transition-all text-left ${currency.code === preset.code ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/40'}`}>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-foreground text-base">{preset.symbol}</span>
                          <span className="text-xs text-muted-foreground">{preset.code}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{preset.name}</p>
                      </div>
                      {currency.code === preset.code && <Check size={14} className="text-primary flex-shrink-0" />}
                    </button>
                  ))}
                </div>

                {/* Custom currency */}
                <div className="mt-5 border-t border-border pt-4">
                  <button onClick={() => setShowCustom(v => !v)} className="text-xs text-primary hover:underline">
                    + Add Custom Currency
                  </button>
                  {showCustom && (
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Symbol *</label>
                        <input value={customCurrency.symbol} onChange={e => setCustomCurrency(p => ({ ...p, symbol: e.target.value }))}
                          className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="e.g. Fr" />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Code *</label>
                        <input value={customCurrency.code} onChange={e => setCustomCurrency(p => ({ ...p, code: e.target.value.toUpperCase() }))}
                          className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="e.g. CHF" maxLength={6} />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Name</label>
                        <input value={customCurrency.name} onChange={e => setCustomCurrency(p => ({ ...p, name: e.target.value }))}
                          className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Swiss Franc" />
                      </div>
                      <button onClick={applyCustomCurrency} className="col-span-3 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
                        Apply Custom Currency
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ── APPEARANCE ── */}
          {activeTab === 'appearance' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Theme & Display</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-foreground text-sm">Dark Mode</p>
                    <p className="text-muted-foreground text-xs">Toggle between light and dark interface</p>
                  </div>
                  <button onClick={toggleTheme} className={`relative w-12 h-6 rounded-full transition-colors ${theme === 'dark' ? 'bg-primary' : 'bg-muted'}`}>
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-7' : 'translate-x-1'}`} />
                  </button>
                </div>
                <div>
                  <p className="text-foreground text-sm mb-2">Language</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {LANGUAGES.map(lang => (
                      <button key={lang.code} onClick={() => setLanguage(lang.code)}
                        className={`flex items-center gap-2 p-2.5 border rounded text-xs transition-colors ${language === lang.code ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                        <span>{lang.flag}</span> <span>{lang.label}</span>
                        {language === lang.code && <Check size={10} className="ml-auto text-primary" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── RECEIPT ── */}
          {activeTab === 'receipt' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Receipt & Invoice Settings</h3>
              <div className="space-y-4">
                {[
                  { key: 'show_logo', label: 'Show Hotel Logo on Receipts' },
                  { key: 'show_tax', label: 'Show Tax Breakdown' },
                ].map(s => (
                  <div key={s.key} className="flex items-center justify-between">
                    <p className="text-foreground text-sm">{s.label}</p>
                    <button onClick={() => setReceiptSettings(p => ({ ...p, [s.key]: !(p as any)[s.key] }))}
                      className={`relative w-12 h-6 rounded-full transition-colors ${(receiptSettings as any)[s.key] ? 'bg-primary' : 'bg-muted'}`}>
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${(receiptSettings as any)[s.key] ? 'translate-x-7' : 'translate-x-1'}`} />
                    </button>
                  </div>
                ))}
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Receipt Footer Text</label>
                  <textarea value={receiptSettings.footer_text} onChange={e => setReceiptSettings(p => ({ ...p, footer_text: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none" rows={2} />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Receipt Copies</label>
                    <input type="number" value={receiptSettings.receipt_copies} onChange={e => setReceiptSettings(p => ({ ...p, receipt_copies: +e.target.value }))}
                      className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Invoice Prefix</label>
                    <input value={receiptSettings.invoice_prefix} onChange={e => setReceiptSettings(p => ({ ...p, invoice_prefix: e.target.value }))}
                      className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground block mb-1">Booking Prefix</label>
                    <input value={receiptSettings.booking_prefix} onChange={e => setReceiptSettings(p => ({ ...p, booking_prefix: e.target.value }))}
                      className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── NOTIFICATIONS ── */}
          {activeTab === 'notifications' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Notification Preferences</h3>
              <div className="space-y-4">
                {[
                  { key: 'email_bookings', label: 'Email — New Bookings', desc: 'Receive email for every new booking' },
                  { key: 'email_payments', label: 'Email — Payments', desc: 'Receive email on payment events' },
                  { key: 'sms_checkin', label: 'SMS — Check-in Alerts', desc: 'SMS notification when guests check in' },
                  { key: 'push_orders', label: 'Push — Kitchen/Bar Orders', desc: 'Real-time push for new food/drink orders' },
                  { key: 'low_stock_alerts', label: 'In-App — Low Stock', desc: 'Alert when inventory falls below minimum' },
                  { key: 'daily_summary', label: 'Email — Daily Summary', desc: 'Receive daily revenue and operations summary' },
                ].map(s => (
                  <div key={s.key} className="flex items-center justify-between py-2 border-b border-border">
                    <div>
                      <p className="text-foreground text-sm">{s.label}</p>
                      <p className="text-muted-foreground text-xs">{s.desc}</p>
                    </div>
                    <button onClick={() => setNotifSettings(p => ({ ...p, [s.key]: !(p as any)[s.key] }))}
                      className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 ${(notifSettings as any)[s.key] ? 'bg-primary' : 'bg-muted'}`}>
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${(notifSettings as any)[s.key] ? 'translate-x-7' : 'translate-x-1'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ── BRANCHES ── */}
          {activeTab === 'branches' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Hotels & Branches</h3>
              <div className="space-y-4">
                {HOTELS.map(hotel => (
                  <div key={hotel.id} className="border border-border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-foreground text-sm">{hotel.name}</p>
                        <p className="text-muted-foreground text-xs">{hotel.city}, {hotel.country}</p>
                      </div>
                      <span className="text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-500 rounded-full">Active</span>
                    </div>
                    <div className="space-y-2 pl-3 border-l-2 border-primary/20">
                      {hotel.branches.map(branch => (
                        <div key={branch.id} className="flex items-center justify-between text-xs">
                          <div>
                            <p className="text-foreground">{branch.name}</p>
                            <p className="text-muted-foreground">{branch.phone} · Manager: {branch.manager}</p>
                          </div>
                          <span className="text-emerald-500 text-[10px]">● Active</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => toast.info('Add branch feature')} className="text-xs text-primary hover:underline">+ Add Branch</button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
