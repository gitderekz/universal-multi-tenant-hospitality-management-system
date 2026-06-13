import { useState } from 'react';
import { Plus, Search, LogIn, LogOut, Printer, User, BedDouble, Calendar, CreditCard } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { SearchableSelect } from '../../ui/SearchableSelect';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { type Booking, type Room, type RoomStatus } from '../../../data/mockData';
import { toast } from 'sonner';

const statusColors: Record<RoomStatus, string> = {
  vacant: '#52B788', reserved: '#4A8FD4', occupied: '#C5A84A',
  cleaning: '#F59E0B', maintenance: '#EF4444', out_of_service: '#6B7280',
};

export function Reception() {
  const { user, t } = useApp();
  const { rooms, setRooms, bookings, setBookings, guests, addAuditEntry, dispatchAutoNotification } = useDB();

  const [tab, setTab] = useState<'rooms' | 'bookings' | 'checkin'>('rooms');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [checkoutConfirm, setCheckoutConfirm] = useState<string | null>(null);
  const [newBooking, setNewBooking] = useState({
    guest_name: '', guest_id: '', room_id: '',
    check_in: new Date().toISOString().split('T')[0],
    check_out: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    payment_method: 'cash', notes: '', guest_type: 'new' as 'existing' | 'new',
  });

  const guestOptions = guests.map(g => ({ value: g.id, label: g.name, sublabel: `${g.id_type}: ${g.id_number}` }));
  const vacantRoomOptions = rooms.filter(r => r.status === 'vacant').map(r => ({
    value: r.id, label: `Room ${r.number} — ${r.type}`, sublabel: `$${r.price}/night`,
  }));

  const filteredRooms = rooms.filter(r => {
    const matchSearch = r.number.includes(search) || r.type.includes(search.toLowerCase()) || (r.current_guest || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const selectedRoom = rooms.find(r => r.id === newBooking.room_id);
  const nights = Math.max(1, Math.ceil((new Date(newBooking.check_out).getTime() - new Date(newBooking.check_in).getTime()) / 86400000));
  const totalAmount = (selectedRoom?.price || 0) * nights;

  const selectedGuest = guests.find(g => g.id === newBooking.guest_id);
  const guestName = newBooking.guest_type === 'existing' ? (selectedGuest?.name || '') : newBooking.guest_name;

  const handleCheckIn = (bookingId: string) => {
    const booking = bookings.find(b => b.id === bookingId);
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'checked_in' as const } : b));
    if (booking) {
      setRooms(prev => prev.map(r => r.id === booking.room_id ? { ...r, status: 'occupied' as const, current_guest: booking.guest_name, check_in: booking.check_in, check_out: booking.check_out } : r));
    }
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'CHECK_IN', module: 'Reception', target: `Room ${booking?.room_number} — ${booking?.guest_name}`, old_value: 'confirmed', new_value: 'checked_in' });
    dispatchAutoNotification({ type: 'check_in', detail: `${booking?.guest_name} checked in to Room ${booking?.room_number}` });
    toast.success('Guest checked in successfully');
  };

  const handleCheckOut = (bookingId: string) => {
    const booking = bookings.find(b => b.id === bookingId);
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'checked_out' as const } : b));
    if (booking) {
      setRooms(prev => prev.map(r => r.id === booking.room_id ? { ...r, status: 'cleaning' as const, current_guest: undefined, check_in: undefined, check_out: undefined } : r));
    }
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'CHECK_OUT', module: 'Reception', target: `Room ${booking?.room_number} — ${booking?.guest_name}`, old_value: 'checked_in', new_value: 'checked_out' });
    dispatchAutoNotification({ type: 'check_out', detail: `${booking?.guest_name} checked out from Room ${booking?.room_number}` });
    toast.success('Guest checked out — room queued for cleaning');
    setCheckoutConfirm(null);
  };

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;
    const nb: Booking = {
      id: `bk-${Date.now()}`,
      guest_id: newBooking.guest_id || `g-${Date.now()}`,
      guest_name: guestName,
      room_id: selectedRoom.id,
      room_number: selectedRoom.number,
      check_in: newBooking.check_in,
      check_out: newBooking.check_out,
      nights,
      amount: totalAmount,
      status: 'confirmed',
      payment_status: 'pending',
      payment_method: newBooking.payment_method as any,
      created_by: user?.name || '',
      created_at: new Date().toISOString().split('T')[0],
      notes: newBooking.notes,
    };
    setBookings(prev => [nb, ...prev]);
    setRooms(prev => prev.map(r => r.id === selectedRoom.id ? { ...r, status: 'reserved' as const } : r));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'BOOKING_CREATED', module: 'Reception', target: `Room ${selectedRoom.number} — ${guestName}`, new_value: `${newBooking.check_in} → ${newBooking.check_out}` });
    dispatchAutoNotification({ type: 'new_booking', detail: `New booking: Room ${selectedRoom.number} for ${guestName} (${newBooking.check_in} → ${newBooking.check_out})` });
    toast.success(`Booking confirmed — Room ${selectedRoom.number} for ${guestName}`);
    setShowNewBooking(false);
    setNewBooking({ guest_name: '', guest_id: '', room_id: '', check_in: new Date().toISOString().split('T')[0], check_out: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0], payment_method: 'cash', notes: '', guest_type: 'new' });
  };

  const printReceipt = (booking: Booking) => {
    toast.info(`Receipt printed for ${booking.guest_name} — Room ${booking.room_number} ($${booking.amount})`);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'RECEIPT_PRINTED', module: 'Reception', target: `Booking ${booking.id}` });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Reception</h1>
          <p className="text-muted-foreground text-sm">Manage check-ins, check-outs and reservations</p>
        </div>
        <button onClick={() => setShowNewBooking(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> New Booking
        </button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Vacant', count: rooms.filter(r => r.status === 'vacant').length, color: '#52B788' },
          { label: 'Occupied', count: rooms.filter(r => r.status === 'occupied').length, color: '#C5A84A' },
          { label: 'Reserved', count: rooms.filter(r => r.status === 'reserved').length, color: '#4A8FD4' },
          { label: 'Unavailable', count: rooms.filter(r => ['maintenance', 'cleaning', 'out_of_service'].includes(r.status)).length, color: '#EF4444' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-2xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.count}</p>
            <p className="text-muted-foreground text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['rooms', 'bookings', 'checkin'] as const).map(tab_ => (
          <button key={tab_} onClick={() => setTab(tab_)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${tab === tab_ ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {tab_ === 'checkin' ? 'Check In / Out' : tab_}
          </button>
        ))}
      </div>

      {/* Rooms grid */}
      {tab === 'rooms' && (
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search room, type or guest..."
                className="w-full bg-card border border-border rounded text-sm px-3 py-2 pl-8 text-foreground focus:outline-none focus:border-primary/50" />
            </div>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="bg-card border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
              {['all', 'vacant', 'occupied', 'reserved', 'cleaning', 'maintenance'].map(s => (
                <option key={s} value={s} className="capitalize">{s === 'all' ? 'All Status' : s}</option>
              ))}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredRooms.map(room => (
              <div key={room.id} className="bg-card border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BedDouble size={16} className="text-primary" />
                    <span className="text-foreground text-sm">Room {room.number}</span>
                    <span className="text-muted-foreground text-xs capitalize">({room.type})</span>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: statusColors[room.status], backgroundColor: `${statusColors[room.status]}20` }}>{room.status}</span>
                </div>
                <p className="text-muted-foreground text-xs">Floor {room.floor} · Cap: {room.capacity} · <span className="text-primary">${room.price}/night</span></p>
                {room.current_guest && <p className="text-foreground text-xs flex items-center gap-1"><User size={10} /> {room.current_guest}</p>}
                {room.check_in && <p className="text-muted-foreground text-xs flex items-center gap-1"><Calendar size={10} /> {room.check_in} → {room.check_out}</p>}
                <div className="flex flex-wrap gap-1">
                  {room.amenities.slice(0, 3).map(a => (
                    <span key={a} className="text-[10px] text-muted-foreground border border-border px-1.5 py-0.5 rounded">{a}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bookings list */}
      {tab === 'bookings' && (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr className="text-muted-foreground text-xs uppercase tracking-wider">
                <th className="text-left px-4 py-3">Guest</th>
                <th className="text-left px-4 py-3">Room</th>
                <th className="text-left px-4 py-3 hidden sm:table-cell">Dates</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Amount</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Payment</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3"><p className="text-foreground text-xs">{b.guest_name}</p><p className="text-muted-foreground text-[10px]">#{b.id.slice(-6)}</p></td>
                  <td className="px-4 py-3 text-xs text-foreground">Room {b.room_number}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">{b.check_in} – {b.check_out}</td>
                  <td className="px-4 py-3 text-xs text-primary hidden md:table-cell">${b.amount.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${b.status === 'checked_in' ? 'bg-emerald-500/20 text-emerald-500' : b.status === 'confirmed' ? 'bg-blue-500/20 text-blue-400' : b.status === 'checked_out' ? 'bg-gray-500/20 text-gray-400' : 'bg-yellow-500/20 text-yellow-500'}`}>
                      {b.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${b.payment_status === 'paid' ? 'bg-emerald-500/20 text-emerald-500' : b.payment_status === 'partial' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-red-500/20 text-red-400'}`}>{b.payment_status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => printReceipt(b)} className="flex items-center gap-1 px-2 py-1 border border-border rounded text-xs text-muted-foreground hover:text-foreground">
                      <Printer size={10} /> Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Check In/Out */}
      {tab === 'checkin' && (
        <div className="space-y-3">
          {bookings.filter(b => b.status === 'confirmed' || b.status === 'checked_in').map(b => (
            <div key={b.id} className="bg-card border border-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <User size={14} className="text-primary" />
                  <span className="text-foreground text-sm">{b.guest_name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${b.status === 'checked_in' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-blue-500/20 text-blue-400'}`}>{b.status.replace('_', ' ')}</span>
                  {b.payment_status !== 'paid' && <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-500">Payment {b.payment_status}</span>}
                </div>
                <p className="text-muted-foreground text-xs">Room {b.room_number} · {b.nights} nights · <span className="text-primary">${b.amount}</span></p>
                <p className="text-muted-foreground text-xs flex items-center gap-1"><Calendar size={10} /> {b.check_in} → {b.check_out}</p>
                {b.notes && <p className="text-muted-foreground text-xs italic">"{b.notes}"</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => printReceipt(b)} className="flex items-center gap-1 px-3 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground">
                  <Printer size={12} /> Receipt
                </button>
                {b.status === 'confirmed' && (
                  <button onClick={() => handleCheckIn(b.id)} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700">
                    <LogIn size={12} /> Check In
                  </button>
                )}
                {b.status === 'checked_in' && (
                  <button onClick={() => setCheckoutConfirm(b.id)} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
                    <LogOut size={12} /> Check Out
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Booking Modal */}
      {showNewBooking && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-card border border-border rounded-lg w-full max-w-lg p-6 my-4">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>New Booking</h2>
            <form onSubmit={handleCreateBooking} className="space-y-3">
              {/* Guest type */}
              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">Guest Type</label>
                <div className="flex gap-2 mb-2">
                  {(['new', 'existing'] as const).map(t => (
                    <button key={t} type="button" onClick={() => setNewBooking(p => ({ ...p, guest_type: t, guest_id: '', guest_name: '' }))}
                      className={`flex-1 py-2 border rounded text-xs capitalize transition-colors ${newBooking.guest_type === t ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                      {t === 'new' ? '+ New Guest' : '📋 Existing Guest'}
                    </button>
                  ))}
                </div>
                {newBooking.guest_type === 'existing' ? (
                  <SearchableSelect options={guestOptions} value={newBooking.guest_id} onChange={v => setNewBooking(p => ({ ...p, guest_id: v }))} placeholder="Search guest by name..." required />
                ) : (
                  <input required value={newBooking.guest_name} onChange={e => setNewBooking(p => ({ ...p, guest_name: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Guest full name" />
                )}
              </div>

              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">Select Room</label>
                <SearchableSelect options={vacantRoomOptions} value={newBooking.room_id} onChange={v => setNewBooking(p => ({ ...p, room_id: v }))} placeholder="Search vacant rooms..." required />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Check In</label>
                  <input type="date" required value={newBooking.check_in} onChange={e => setNewBooking(p => ({ ...p, check_in: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Check Out</label>
                  <input type="date" required value={newBooking.check_out} onChange={e => setNewBooking(p => ({ ...p, check_out: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Payment Method</label>
                <select value={newBooking.payment_method} onChange={e => setNewBooking(p => ({ ...p, payment_method: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  {['cash', 'card', 'mobile_money', 'bank_transfer'].map(m => (
                    <option key={m} value={m} className="capitalize">{m.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Notes (optional)</label>
                <textarea value={newBooking.notes} onChange={e => setNewBooking(p => ({ ...p, notes: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none" rows={2} placeholder="Special requests..." />
              </div>
              {selectedRoom && (
                <div className="bg-primary/10 border border-primary/20 rounded p-3 text-xs text-primary">
                  <div className="flex items-center justify-between">
                    <span>Room {selectedRoom.number} — {selectedRoom.type}</span>
                    <span className="font-mono">${selectedRoom.price}/night</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span>{nights} night{nights !== 1 ? 's' : ''}</span>
                    <span className="font-mono text-base">${totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              )}
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setShowNewBooking(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground hover:text-foreground">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={checkoutConfirm !== null}
        title="Confirm Check Out"
        message={`Check out ${bookings.find(b => b.id === checkoutConfirm)?.guest_name || 'guest'}? The room will be queued for cleaning.`}
        confirmLabel="Check Out"
        destructive={false}
        onConfirm={() => handleCheckOut(checkoutConfirm!)}
        onCancel={() => setCheckoutConfirm(null)}
      />
    </div>
  );
}
