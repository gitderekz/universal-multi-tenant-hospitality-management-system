import { useState, useMemo } from 'react';
import { User, Star, Phone, Mail, MapPin, Plus, Search, Calendar, BedDouble, DollarSign, X } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { type Guest } from '../../../data/mockData';
import { GUESTS } from '../../../data/mockData';
import { toast } from 'sonner';

export function GuestCRM() {
  const { user } = useApp();
  const { guests: dbGuests, setGuests: setDbGuests, bookings, orders, transactions, addAuditEntry } = useDB();
  const [guests, setGuests] = useState<Guest[]>(() => dbGuests.length > 0 ? dbGuests : GUESTS);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'vip' | 'in_client' | 'out_client'>('all');
  const [selected, setSelected] = useState<Guest | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newGuest, setNewGuest] = useState({ name: '', email: '', phone: '', nationality: '', id_type: 'passport' as const, id_number: '', type: 'in_client' as 'in_client' | 'out_client', vip: false });

  const syncGuests = (updated: Guest[]) => {
    setGuests(updated);
    setDbGuests(updated);
  };

  const filtered = guests.filter(g => {
    const matchSearch = g.name.toLowerCase().includes(search.toLowerCase()) || g.email.toLowerCase().includes(search.toLowerCase()) || g.phone.includes(search) || g.id_number.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'vip' && g.vip) || g.type === filter;
    return matchSearch && matchFilter;
  });

  // Guest history
  const guestHistory = useMemo(() => {
    if (!selected) return { bookings: [], orders: [], totalSpend: 0, visits: 0 };
    const guestBookings = bookings.filter(b => b.guest_id === selected.id || b.guest_name === selected.name);
    const guestOrders = orders.filter(o => o.waiter_name === selected.name);
    const totalSpend = guestBookings.reduce((s, b) => s + b.amount, 0);
    return { bookings: guestBookings, orders: guestOrders, totalSpend, visits: guestBookings.length };
  }, [selected, bookings, orders]);

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    const guest: Guest = { id: `g-${Date.now()}`, ...newGuest, created_at: new Date().toISOString().split('T')[0] };
    syncGuests([guest, ...guests]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'GUEST_CREATED', module: 'GuestCRM', target: newGuest.name, new_value: `${newGuest.type}, ${newGuest.nationality}` });
    toast.success(`Guest ${newGuest.name} registered`);
    setShowNew(false);
    setNewGuest({ name: '', email: '', phone: '', nationality: '', id_type: 'passport', id_number: '', type: 'in_client', vip: false });
  };

  const toggleVIP = (id: string) => {
    const updated = guests.map(g => g.id === id ? { ...g, vip: !g.vip } : g);
    syncGuests(updated);
    const g = guests.find(x => x.id === id);
    toast.success(`${g?.name} ${g?.vip ? 'removed from' : 'marked as'} VIP`);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'GUEST_VIP_TOGGLED', module: 'GuestCRM', target: g?.name || '' });
  };

  const deleteGuest = (id: string) => {
    syncGuests(guests.filter(g => g.id !== id));
    if (selected?.id === id) setSelected(null);
    toast.success('Guest removed');
    setDeleteId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Guest CRM</h1>
          <p className="text-muted-foreground text-sm">Manage guest profiles, history, preferences and VIP status</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Register Guest
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Guests', value: guests.length, color: '#C5A84A' },
          { label: 'VIP Guests', value: guests.filter(g => g.vip).length, color: '#F59E0B' },
          { label: 'In-Hotel', value: guests.filter(g => g.type === 'in_client').length, color: '#52B788' },
          { label: 'Walk-in', value: guests.filter(g => g.type === 'out_client').length, color: '#4A8FD4' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
            <p className="text-muted-foreground text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        {/* Guest list */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search guests..."
                className="w-full bg-card border border-border rounded text-sm px-3 py-2 pl-8 text-foreground focus:outline-none" />
            </div>
            <select value={filter} onChange={e => setFilter(e.target.value as any)}
              className="bg-card border border-border rounded text-xs px-2 py-2 text-foreground focus:outline-none">
              <option value="all">All</option>
              <option value="vip">VIP</option>
              <option value="in_client">Hotel Guests</option>
              <option value="out_client">Walk-in</option>
            </select>
          </div>

          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {filtered.map(g => (
              <button key={g.id} onClick={() => setSelected(g)}
                className={`w-full text-left p-3 border rounded-lg transition-colors ${selected?.id === g.id ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/30'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${g.vip ? 'bg-yellow-500/20 text-yellow-500' : 'bg-primary/20 text-primary'}`}>
                    {g.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-foreground text-xs truncate">{g.name}</p>
                      {g.vip && <Star size={10} fill="#F59E0B" className="text-yellow-500 flex-shrink-0" />}
                    </div>
                    <p className="text-muted-foreground text-[10px]">{g.nationality} · {g.type === 'in_client' ? '🏨 Hotel Guest' : '🚶 Walk-in'}</p>
                  </div>
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-xs">No guests found</div>
            )}
          </div>
        </div>

        {/* Guest detail */}
        <div className="lg:col-span-3 bg-card border border-border rounded-lg overflow-hidden">
          {!selected ? (
            <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
              <div className="text-center"><User size={32} className="mx-auto mb-2 opacity-20" /><p>Select a guest to view their profile</p></div>
            </div>
          ) : (
            <div className="p-5 space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl ${selected.vip ? 'bg-yellow-500/20 text-yellow-500' : 'bg-primary/20 text-primary'}`}>
                    {selected.name[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-foreground text-lg" style={{ fontFamily: "'Playfair Display', serif" }}>{selected.name}</h2>
                      {selected.vip && <span className="text-xs px-2 py-0.5 bg-yellow-500/20 text-yellow-500 rounded-full flex items-center gap-1"><Star size={9} fill="currentColor" /> VIP</span>}
                    </div>
                    <p className="text-muted-foreground text-xs">{selected.nationality} · {selected.type === 'in_client' ? 'Hotel Guest' : 'Walk-in Customer'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => toggleVIP(selected.id)} className={`px-3 py-1.5 border rounded text-xs transition-colors ${selected.vip ? 'border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/10' : 'border-border text-muted-foreground hover:border-yellow-500/30 hover:text-yellow-500'}`}>
                    {selected.vip ? '★ Remove VIP' : '☆ Mark VIP'}
                  </button>
                  <button onClick={() => setDeleteId(selected.id)} className="px-3 py-1.5 border border-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/10"><X size={12} /></button>
                </div>
              </div>

              {/* Contact info */}
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2"><Mail size={12} className="text-primary" /><span className="text-muted-foreground">{selected.email}</span></div>
                <div className="flex items-center gap-2"><Phone size={12} className="text-primary" /><span className="text-muted-foreground">{selected.phone}</span></div>
                <div className="flex items-center gap-2"><MapPin size={12} className="text-primary" /><span className="text-muted-foreground">{selected.nationality}</span></div>
                <div className="flex items-center gap-2"><User size={12} className="text-primary" /><span className="text-muted-foreground capitalize">{selected.id_type}: {selected.id_number}</span></div>
              </div>

              {/* Lifetime stats */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Total Visits', value: guestHistory.visits, icon: Calendar, color: '#C5A84A' },
                  { label: 'Total Spent', value: `$${guestHistory.totalSpend.toLocaleString()}`, icon: DollarSign, color: '#52B788' },
                  { label: 'Since', value: selected.created_at, icon: BedDouble, color: '#4A8FD4' },
                ].map(s => (
                  <div key={s.label} className="bg-muted rounded-lg p-3 text-center">
                    <s.icon size={16} className="mx-auto mb-1" style={{ color: s.color }} />
                    <p className="text-foreground text-sm" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
                    <p className="text-muted-foreground text-[10px]">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Booking history */}
              {guestHistory.bookings.length > 0 && (
                <div>
                  <h3 className="text-foreground text-xs uppercase tracking-wider mb-2">Stay History</h3>
                  <div className="space-y-2">
                    {guestHistory.bookings.map(b => (
                      <div key={b.id} className="flex items-center justify-between text-xs bg-muted rounded p-2">
                        <div>
                          <p className="text-foreground">Room {b.room_number} · {b.nights} nights</p>
                          <p className="text-muted-foreground">{b.check_in} → {b.check_out}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-primary">${b.amount}</p>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${b.status === 'checked_out' ? 'bg-gray-500/20 text-gray-400' : 'bg-emerald-500/20 text-emerald-500'}`}>{b.status.replace('_', ' ')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {guestHistory.bookings.length === 0 && (
                <p className="text-muted-foreground text-xs text-center py-4">No booking history found for this guest</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* New guest modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Register Guest</h2>
            <form onSubmit={handleAddGuest} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Full Name *</label>
                  <input required value={newGuest.name} onChange={e => setNewGuest(p => ({ ...p, name: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Nationality *</label>
                  <input required value={newGuest.nationality} onChange={e => setNewGuest(p => ({ ...p, nationality: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Email</label>
                  <input type="email" value={newGuest.email} onChange={e => setNewGuest(p => ({ ...p, email: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Phone</label>
                  <input value={newGuest.phone} onChange={e => setNewGuest(p => ({ ...p, phone: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">ID Type</label>
                  <select value={newGuest.id_type} onChange={e => setNewGuest(p => ({ ...p, id_type: e.target.value as any }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                    <option value="passport">Passport</option>
                    <option value="national_id">National ID</option>
                    <option value="driving_license">Driving License</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">ID Number *</label>
                  <input required value={newGuest.id_number} onChange={e => setNewGuest(p => ({ ...p, id_number: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground block mb-1">Guest Type</label>
                  <select value={newGuest.type} onChange={e => setNewGuest(p => ({ ...p, type: e.target.value as any }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                    <option value="in_client">Hotel Guest</option>
                    <option value="out_client">Walk-in</option>
                  </select>
                </div>
                <div className="flex items-end pb-0.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={newGuest.vip} onChange={e => setNewGuest(p => ({ ...p, vip: e.target.checked }))} className="w-4 h-4" />
                    <span className="text-xs text-muted-foreground">VIP Guest</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Register</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Remove this guest from the registry?" onConfirm={() => deleteGuest(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
