import { useState } from 'react';
import { Users, Plus, Printer, QrCode, Calendar, X } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { QRCodeDisplay } from '../../ui/QRCodeDisplay';
import { toast } from 'sonner';

export function Conference() {
  const { user } = useApp();
  const { conferenceHalls, setConferenceHalls, conferenceBookings, setConferenceBookings, addAuditEntry, dispatchAutoNotification } = useDB();
  const [qrModal, setQrModal] = useState<{ eventName: string; bookingId: string; participants: number } | null>(null);

  const [tab, setTab] = useState<'halls' | 'bookings' | 'new'>('halls');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newBooking, setNewBooking] = useState({
    hall_id: '', organizer: '', event_name: '', start: '2026-06-15T09:00',
    end: '2026-06-15T18:00', participants: 50, booking_type: 'full_hall' as const,
  });

  const statusColor: Record<string, string> = { vacant: '#52B788', booked: '#4A8FD4', occupied: '#C5A84A' };

  const handleNewBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const hall = conferenceHalls.find(h => h.id === newBooking.hall_id);
    if (!hall) return;
    const hours = (new Date(newBooking.end).getTime() - new Date(newBooking.start).getTime()) / 3600000;
    const amount = hours >= 24 ? hall.price_per_day * Math.ceil(hours / 24) : hall.price_per_hour * Math.max(1, hours);
    const booking = {
      id: `cb-${Date.now()}`, hall_id: hall.id, hall_name: hall.name,
      organizer: newBooking.organizer, event_name: newBooking.event_name,
      start: newBooking.start, end: newBooking.end, participants: newBooking.participants,
      booking_type: newBooking.booking_type, amount, status: 'confirmed', created_by: user?.id,
    };
    setConferenceBookings(prev => [booking, ...prev]);
    setConferenceHalls(prev => prev.map(h => h.id === hall.id ? { ...h, status: 'booked' as const } : h));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'CONFERENCE_BOOKED', module: 'Conference', target: `${hall.name} — ${newBooking.event_name}`, new_value: `$${amount} · ${newBooking.participants} participants` });
    dispatchAutoNotification({ type: 'new_booking', detail: `Conference: ${hall.name} booked for ${newBooking.event_name} — $${amount}` });
    toast.success(`Conference booking confirmed — ${hall.name}`);
    setTab('bookings');
  };

  const printQRTickets = (bookingId: string) => {
    const b = conferenceBookings.find(x => x.id === bookingId);
    if (!b) return;
    setQrModal({ eventName: b.event_name, bookingId, participants: b.participants });
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'TICKETS_PRINTED', module: 'Conference', target: b?.event_name || '', new_value: `${b.participants} QR tickets generated` });
  };

  const deleteBooking = (id: string) => {
    const b = conferenceBookings.find(x => x.id === id);
    setConferenceBookings(prev => prev.filter(x => x.id !== id));
    if (b) setConferenceHalls(prev => prev.map(h => h.id === b.hall_id ? { ...h, status: 'vacant' as const } : h));
    toast.success('Booking cancelled');
    setDeleteId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Conference Halls</h1>
          <p className="text-muted-foreground text-sm">Manage hall bookings, events, and entry tickets</p>
        </div>
        <button onClick={() => setTab('new')} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> New Booking
        </button>
      </div>

      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['halls', 'bookings', 'new'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {t === 'new' ? '+ New Booking' : t}
          </button>
        ))}
      </div>

      {tab === 'halls' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {conferenceHalls.map(hall => (
            <div key={hall.id} className="bg-card border border-border rounded-lg overflow-hidden">
              {hall.image && (
                <div className="h-36 bg-muted relative overflow-hidden">
                  <img src={hall.image} alt={hall.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-3">
                    <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: statusColor[hall.status], backgroundColor: `${statusColor[hall.status]}30` }}>{hall.status}</span>
                  </div>
                </div>
              )}
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-foreground text-sm">{hall.name}</h3>
                    <p className="text-muted-foreground text-xs">Capacity: {hall.capacity} people</p>
                  </div>
                  <div className="text-right">
                    <p className="text-primary text-xs">${hall.price_per_hour}/hr</p>
                    <p className="text-muted-foreground text-xs">${hall.price_per_day}/day</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {hall.equipment.slice(0, 3).map(e => (
                    <span key={e} className="text-[10px] text-muted-foreground border border-border px-1.5 py-0.5 rounded">{e}</span>
                  ))}
                  {hall.equipment.length > 3 && <span className="text-[10px] text-muted-foreground">+{hall.equipment.length - 3} more</span>}
                </div>
                <button onClick={() => { setNewBooking(p => ({ ...p, hall_id: hall.id })); setTab('new'); }}
                  disabled={hall.status === 'occupied'}
                  className="w-full py-1.5 bg-primary text-primary-foreground rounded text-xs hover:opacity-90 disabled:opacity-40">
                  {hall.status === 'occupied' ? 'Currently Occupied' : 'Book Now'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-3">
          {conferenceBookings.length === 0 && <div className="text-center py-12 text-muted-foreground text-sm">No conference bookings</div>}
          {conferenceBookings.map(b => (
            <div key={b.id} className="bg-card border border-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-foreground text-sm">{b.event_name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${b.status === 'occupied' ? 'bg-primary/20 text-primary' : 'bg-blue-500/20 text-blue-400'}`}>{b.status}</span>
                </div>
                <p className="text-muted-foreground text-xs">{b.hall_name} · {b.organizer}</p>
                <p className="text-muted-foreground text-xs flex items-center gap-1">
                  <Calendar size={10} /> {new Date(b.start).toLocaleString()} → {new Date(b.end).toLocaleTimeString()}
                </p>
                <p className="text-muted-foreground text-xs"><Users size={10} className="inline mr-1" />{b.participants} participants · <span className="text-primary">${b.amount.toLocaleString()}</span></p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { toast.info('Receipt printed'); addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'RECEIPT_PRINTED', module: 'Conference', target: b.event_name }); }} className="flex items-center gap-1 px-3 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground">
                  <Printer size={12} /> Receipt
                </button>
                <button onClick={() => printQRTickets(b.id)} className="flex items-center gap-1 px-3 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground">
                  <QrCode size={12} /> QR Tickets
                </button>
                <button onClick={() => setDeleteId(b.id)} className="px-2 py-1.5 border border-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/10">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'new' && (
        <div className="max-w-lg">
          <form onSubmit={handleNewBooking} className="bg-card border border-border rounded-lg p-6 space-y-4">
            <h3 className="text-foreground text-sm">New Conference Booking</h3>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Select Hall</label>
              <select required value={newBooking.hall_id} onChange={e => setNewBooking(p => ({ ...p, hall_id: e.target.value }))}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                <option value="">-- Select hall --</option>
                {conferenceHalls.filter(h => h.status !== 'occupied').map(h => (
                  <option key={h.id} value={h.id}>{h.name} (Cap: {h.capacity}) — ${h.price_per_day}/day</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Organizer / Company</label>
              <input required value={newBooking.organizer} onChange={e => setNewBooking(p => ({ ...p, organizer: e.target.value }))}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Company or person name" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Event Name</label>
              <input required value={newBooking.event_name} onChange={e => setNewBooking(p => ({ ...p, event_name: e.target.value }))}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="e.g. Annual General Meeting" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Start Date & Time</label>
                <input type="datetime-local" required value={newBooking.start} onChange={e => setNewBooking(p => ({ ...p, start: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">End Date & Time</label>
                <input type="datetime-local" required value={newBooking.end} onChange={e => setNewBooking(p => ({ ...p, end: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Participants</label>
                <input type="number" required value={newBooking.participants} onChange={e => setNewBooking(p => ({ ...p, participants: +e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Booking Type</label>
                <select value={newBooking.booking_type} onChange={e => setNewBooking(p => ({ ...p, booking_type: e.target.value as any }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  <option value="full_hall">Full Hall</option>
                  <option value="individual_ticket">Individual Tickets</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setTab('halls')} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
              <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Confirm Booking</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} title="Cancel Booking" message="Cancel this conference booking and free the hall?" onConfirm={() => deleteBooking(deleteId!)} onCancel={() => setDeleteId(null)} />

      {/* QR Ticket Modal */}
      {qrModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-sm p-6 text-center space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-foreground text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>Entry Tickets</h2>
              <button onClick={() => setQrModal(null)} className="text-muted-foreground hover:text-foreground"><X size={16} /></button>
            </div>
            <div className="border-b border-border pb-4">
              <p className="text-foreground text-sm">{qrModal.eventName}</p>
              <p className="text-muted-foreground text-xs">Nguzo Camp Conference Centre</p>
            </div>
            <div className="flex justify-center">
              <QRCodeDisplay
                value={`GL-CONF-${qrModal.bookingId}-${Date.now()}`}
                size={140}
                label="Scan at entrance"
              />
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div><p className="text-muted-foreground">Event</p><p className="text-foreground truncate">{qrModal.eventName}</p></div>
              <div><p className="text-muted-foreground">Ref</p><p className="text-primary" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{qrModal.bookingId.slice(-6).toUpperCase()}</p></div>
              <div><p className="text-muted-foreground">Tickets</p><p className="text-foreground">{qrModal.participants}</p></div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { window.print(); toast.success(`${qrModal.participants} QR tickets sent to printer`); }} className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90 flex items-center justify-center gap-1">
                <Printer size={14} /> Print {qrModal.participants} Tickets
              </button>
              <button onClick={() => setQrModal(null)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Close</button>
            </div>
            <p className="text-muted-foreground text-xs">Each attendee gets a unique QR code. Scan at entrance for verification.</p>
          </div>
        </div>
      )}
    </div>
  );
}
