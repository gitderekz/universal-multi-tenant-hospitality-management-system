import { useState } from 'react';
import { Building2, Globe, Palette, Bell, Receipt, DollarSign, Save } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { LANGUAGES } from '../../../data/translations';
import { HOTELS } from '../../../data/mockData';
import { toast } from 'sonner';

export function SettingsModule() {
  const { theme, toggleTheme, language, setLanguage, t } = useApp();
  const [activeTab, setActiveTab] = useState('general');
  const [hotelSettings, setHotelSettings] = useState({
    name: 'Grand Luxe Hotel & Resort', email: 'info@grandluxe.co.tz', phone: '+255 22 123 4567',
    address: 'Plot 1, Ocean Road', city: 'Dar es Salaam', country: 'Tanzania',
    currency: 'USD', tax_rate: 18, check_in_time: '14:00', check_out_time: '11:00',
  });
  const [receiptSettings, setReceiptSettings] = useState({
    show_logo: true, show_tax: true, footer_text: 'Thank you for choosing Grand Luxe Hotel & Resort.',
    receipt_copies: 2, invoice_prefix: 'INV-', booking_prefix: 'BK-',
  });
  const [notifSettings, setNotifSettings] = useState({
    email_bookings: true, email_payments: true, sms_checkin: false, push_orders: true,
    low_stock_alerts: true, daily_summary: false,
  });

  const TABS = [
    { key: 'general', label: 'General', icon: Building2 },
    { key: 'appearance', label: 'Appearance', icon: Palette },
    { key: 'receipt', label: 'Receipts', icon: Receipt },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'branches', label: 'Branches', icon: Globe },
  ];

  const handleSave = () => toast.success('Settings saved successfully');

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Settings</h1>
          <p className="text-muted-foreground text-sm">Configure system preferences, branches, and integrations</p>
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
              </button>
            ))}
          </div>
        </div>

        {/* Settings content */}
        <div className="lg:col-span-3 bg-card border border-border rounded-lg p-5 space-y-5">
          {activeTab === 'general' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Hotel Information</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { label: 'Hotel Name', key: 'name', type: 'text', placeholder: 'Grand Luxe Hotel' },
                  { label: 'Email', key: 'email', type: 'email', placeholder: 'info@hotel.com' },
                  { label: 'Phone', key: 'phone', type: 'text', placeholder: '+255 22 000 0000' },
                  { label: 'Address', key: 'address', type: 'text', placeholder: 'Street address' },
                  { label: 'City', key: 'city', type: 'text', placeholder: 'City' },
                  { label: 'Country', key: 'country', type: 'text', placeholder: 'Country' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="text-xs text-muted-foreground block mb-1">{field.label}</label>
                    <input type={field.type} value={(hotelSettings as any)[field.key]} onChange={e => setHotelSettings(p => ({ ...p, [field.key]: e.target.value }))}
                      className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none focus:border-primary/50" placeholder={field.placeholder} />
                  </div>
                ))}
              </div>
              <h3 className="text-foreground text-sm border-b border-border pb-3 pt-2">Financial Settings</h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Currency</label>
                  <select value={hotelSettings.currency} onChange={e => setHotelSettings(p => ({ ...p, currency: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                    {['USD', 'TZS', 'KES', 'EUR', 'GBP', 'CNY'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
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
              </div>
            </>
          )}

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
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'receipt' && (
            <>
              <h3 className="text-foreground text-sm border-b border-border pb-3">Receipt & Invoice Settings</h3>
              <div className="space-y-4">
                {[
                  { key: 'show_logo', label: 'Show Hotel Logo on Receipts' },
                  { key: 'show_tax', label: 'Show Tax Breakdown' },
                ].map(setting => (
                  <div key={setting.key} className="flex items-center justify-between">
                    <p className="text-foreground text-sm">{setting.label}</p>
                    <button onClick={() => setReceiptSettings(p => ({ ...p, [setting.key]: !p[setting.key as keyof typeof p] }))}
                      className={`relative w-12 h-6 rounded-full transition-colors ${(receiptSettings as any)[setting.key] ? 'bg-primary' : 'bg-muted'}`}>
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${(receiptSettings as any)[setting.key] ? 'translate-x-7' : 'translate-x-1'}`} />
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
                    <button onClick={() => setNotifSettings(p => ({ ...p, [s.key]: !p[s.key as keyof typeof p] }))}
                      className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 ${(notifSettings as any)[s.key] ? 'bg-primary' : 'bg-muted'}`}>
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${(notifSettings as any)[s.key] ? 'translate-x-7' : 'translate-x-1'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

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
                    <button onClick={() => toast.info('Add branch — feature available in full version')} className="text-xs text-primary hover:underline">+ Add Branch</button>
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
