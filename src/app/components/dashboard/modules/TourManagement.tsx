import { useState } from 'react';
import { MapPin, Plus, Calendar, Users, CheckCircle, X } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

const STATUS_COLORS: Record<string, string> = {
  planned: '#6B7280', scheduled: '#4A8FD4', ongoing: '#C5A84A', completed: '#52B788', cancelled: '#EF4444',
};

export function TourManagement() {
  const { user } = useApp();
  const { tourPackages, setTourPackages, tourBookings, setTourBookings, addAuditEntry, dispatchAutoNotification } = useDB();

  const [tab, setTab] = useState<'packages' | 'bookings' | 'new'>('packages');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newBooking, setNewBooking] = useState({
    package_id: '', departure_date: '', return_date: '',
    guests: [{ name: '', id_number: '' }], payment_method: 'cash',
  });

  const handleNewBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const pkg = tourPackages.find(p => p.id === newBooking.package_id);
    if (!pkg) return;
    const validGuests = newBooking.guests.filter(g => g.name && g.id_number);
    const booking = {
      id: `tb-${Date.now()}`, package_id: pkg.id, package_name: pkg.name,
      guests: validGuests, departure_date: newBooking.departure_date,
      return_date: newBooking.return_date, total_participants: validGuests.length,
      amount: pkg.price_per_person * validGuests.length,
      status: 'scheduled' as const, payment_status: 'pending' as const,
    };
    setTourBookings(prev => [booking, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'TOUR_BOOKED', module: 'Tours', target: `${pkg.name} — ${validGuests.length} guests`, new_value: `Departs: ${newBooking.departure_date} · $${booking.amount}` });
    dispatchAutoNotification({ type: 'new_booking', detail: `Tour booking: ${pkg.name} for ${validGuests.length} guest${validGuests.length > 1 ? 's' : ''}` });
    toast.success(`Tour booking confirmed — ${pkg.name}`);
    setTab('bookings');
  };

  const updateBookingStatus = (id: string, status: string) => {
    setTourBookings(prev => prev.map(b => b.id === id ? { ...b, status: status as any } : b));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'TOUR_STATUS_UPDATED', module: 'Tours', target: tourBookings.find(b => b.id === id)?.package_name || '', new_value: status });
    toast.success(`Tour status updated to ${status}`);
  };

  const deleteBooking = (id: string) => {
    setTourBookings(prev => prev.filter(b => b.id !== id));
    toast.success('Tour booking removed');
    setDeleteId(null);
  };

  const addGuest = () => setNewBooking(p => ({ ...p, guests: [...p.guests, { name: '', id_number: '' }] }));
  const removeGuest = (i: number) => setNewBooking(p => ({ ...p, guests: p.guests.filter((_, idx) => idx !== i) }));
  const updateGuest = (i: number, field: 'name' | 'id_number', value: string) => {
    setNewBooking(p => ({ ...p, guests: p.guests.map((g, idx) => idx === i ? { ...g, [field]: value } : g) }));
  };

  const selectedPkg = tourPackages.find(p => p.id === newBooking.package_id);
  const estimatedTotal = selectedPkg ? selectedPkg.price_per_person * newBooking.guests.filter(g => g.name).length : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Tour Management</h1>
          <p className="text-muted-foreground text-sm">Manage tour packages, bookings, guides and transport</p>
        </div>
        <button onClick={() => setTab('new')} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Book Tour
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Active Tours', value: tourBookings.filter(b => b.status === 'ongoing').length, color: '#C5A84A' },
          { label: 'Scheduled', value: tourBookings.filter(b => b.status === 'scheduled').length, color: '#4A8FD4' },
          { label: 'Completed', value: tourBookings.filter(b => b.status === 'completed').length, color: '#52B788' },
          { label: 'Total Guests', value: tourBookings.reduce((s, b) => s + b.total_participants, 0), color: '#A855F7' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
            <p className="text-muted-foreground text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['packages', 'bookings', 'new'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {t === 'new' ? '+ Book Tour' : t}
          </button>
        ))}
      </div>

      {tab === 'packages' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tourPackages.map(pkg => (
            <div key={pkg.id} className="bg-card border border-border rounded-lg overflow-hidden">
              {pkg.image && (
                <div className="h-36 bg-muted relative">
                  <img src={pkg.image} alt={pkg.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-3 left-3">
                    <p className="text-white text-sm">{pkg.name}</p>
                    <p className="text-primary text-xs">${pkg.price_per_person}/person</p>
                  </div>
                </div>
              )}
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><p className="text-muted-foreground">Duration</p><p className="text-foreground">{pkg.duration_days} day{pkg.duration_days > 1 ? 's' : ''}</p></div>
                  <div><p className="text-muted-foreground">Max Group</p><p className="text-foreground">{pkg.max_participants}</p></div>
                  <div><p className="text-muted-foreground">Transport</p><p className="text-foreground">{pkg.transport_type}</p></div>
                  <div><p className="text-muted-foreground">Guide</p><p className="text-foreground">{pkg.guide_name || 'TBD'}</p></div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {pkg.destinations.map(d => <span key={d} className="text-[10px] text-muted-foreground border border-border px-1.5 py-0.5 rounded flex items-center gap-0.5"><MapPin size={8} />{d}</span>)}
                </div>
                <div className="flex flex-wrap gap-1">
                  {pkg.includes.map(inc => <span key={inc} className="text-[10px] text-emerald-500 border border-emerald-500/30 px-1.5 py-0.5 rounded flex items-center gap-0.5"><CheckCircle size={8} />{inc}</span>)}
                </div>
                <button onClick={() => { setNewBooking(p => ({ ...p, package_id: pkg.id })); setTab('new'); }}
                  className="w-full py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">Book This Tour</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-3">
          {tourBookings.length === 0 && <div className="text-center py-12 text-muted-foreground text-sm">No tour bookings</div>}
          {tourBookings.map(b => (
            <div key={b.id} className="bg-card border border-border rounded-lg p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-foreground text-sm">{b.package_name}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: STATUS_COLORS[b.status] || '#6B7280', backgroundColor: `${STATUS_COLORS[b.status] || '#6B7280'}20` }}>{b.status}</span>
                  </div>
                  <p className="text-muted-foreground text-xs flex items-center gap-1"><Calendar size={10} /> {b.departure_date} → {b.return_date}</p>
                  <p className="text-muted-foreground text-xs flex items-center gap-1"><Users size={10} /> {b.total_participants} participant{b.total_participants > 1 ? 's' : ''}</p>
                </div>
                <div className="text-right">
                  <p className="text-primary text-sm">${b.amount.toLocaleString()}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${b.payment_status === 'paid' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-yellow-500/20 text-yellow-500'}`}>{b.payment_status}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {b.guests.map((g, i) => <span key={i} className="text-xs text-muted-foreground border border-border px-2 py-0.5 rounded">{g.name}</span>)}
              </div>
              <div className="flex gap-2 flex-wrap">
                {b.status === 'scheduled' && <button onClick={() => updateBookingStatus(b.id, 'ongoing')} className="px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">Start Tour</button>}
                {b.status === 'ongoing' && <button onClick={() => updateBookingStatus(b.id, 'completed')} className="px-3 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700">Complete</button>}
                <button onClick={() => { toast.info('Tour manifest printed'); }} className="px-3 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground">Print Manifest</button>
                <button onClick={() => setDeleteId(b.id)} className="px-2 py-1.5 border border-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/10"><X size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'new' && (
        <div className="max-w-lg">
          <form onSubmit={handleNewBooking} className="bg-card border border-border rounded-lg p-6 space-y-4">
            <h3 className="text-foreground text-sm">New Tour Booking</h3>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Select Package</label>
              <select required value={newBooking.package_id} onChange={e => setNewBooking(p => ({ ...p, package_id: e.target.value }))}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                <option value="">-- Select tour package --</option>
                {tourPackages.map(pkg => <option key={pkg.id} value={pkg.id}>{pkg.name} — ${pkg.price_per_person}/person</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Departure Date</label>
                <input type="date" required value={newBooking.departure_date} onChange={e => setNewBooking(p => ({ ...p, departure_date: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Return Date</label>
                <input type="date" required value={newBooking.return_date} onChange={e => setNewBooking(p => ({ ...p, return_date: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-muted-foreground">Guests</label>
                <button type="button" onClick={addGuest} className="text-xs text-primary hover:underline">+ Add Guest</button>
              </div>
              <div className="space-y-2">
                {newBooking.guests.map((g, i) => (
                  <div key={i} className="flex gap-2">
                    <input value={g.name} onChange={e => updateGuest(i, 'name', e.target.value)}
                      className="flex-1 bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Full Name" />
                    <input value={g.id_number} onChange={e => updateGuest(i, 'id_number', e.target.value)}
                      className="flex-1 bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Passport/ID" />
                    {newBooking.guests.length > 1 && <button type="button" onClick={() => removeGuest(i)} className="text-red-400"><X size={14} /></button>}
                  </div>
                ))}
              </div>
            </div>
            {estimatedTotal > 0 && (
              <div className="bg-primary/10 border border-primary/20 rounded p-3 text-xs text-primary">
                Estimated Total: ${estimatedTotal.toLocaleString()} ({newBooking.guests.filter(g => g.name).length} guest × ${selectedPkg?.price_per_person})
              </div>
            )}
            <div className="flex gap-2">
              <button type="button" onClick={() => setTab('packages')} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
              <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Confirm Booking</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Remove this tour booking?" onConfirm={() => deleteBooking(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
