import { useState } from 'react';
import { Shirt, Plus, CheckCircle, Clock, ArrowRight, Search } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { SearchableSelect } from '../../ui/SearchableSelect';
import { toast } from 'sonner';

type LaundryStatus = 'received' | 'washing' | 'drying' | 'ironing' | 'completed' | 'delivered';

const STATUS_FLOW: LaundryStatus[] = ['received', 'washing', 'drying', 'ironing', 'completed', 'delivered'];
const STATUS_COLORS: Record<LaundryStatus, string> = {
  received: '#6B7280', washing: '#4A8FD4', drying: '#F59E0B', ironing: '#A855F7', completed: '#52B788', delivered: '#C5A84A',
};

export function Laundry() {
  const { user } = useApp();
  const { laundryItems, setLaundryItems, rooms, guests, addAuditEntry, dispatchAutoNotification } = useDB();

  const [showNew, setShowNew] = useState(false);
  const [filter, setFilter] = useState<LaundryStatus | 'all'>('all');
  const [clientType, setClientType] = useState<'in_client' | 'out_client'>('in_client');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [guestNameManual, setGuestNameManual] = useState('');
  const [itemsText, setItemsText] = useState('');
  const [expectedHours, setExpectedHours] = useState(12);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const occupiedRooms = rooms.filter(r => r.status === 'occupied');

  // Options for searchable dropdowns
  const roomOptions = occupiedRooms.map(r => ({
    value: r.id,
    label: `Room ${r.number}`,
    sublabel: r.current_guest || r.type,
  }));

  const selectedRoom = rooms.find(r => r.id === selectedRoomId);
  const guestName = clientType === 'in_client' ? (selectedRoom?.current_guest || '') : guestNameManual;
  const roomNumber = clientType === 'in_client' ? (selectedRoom?.number || '') : '';

  const advanceStatus = (id: string) => {
    setLaundryItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      const idx = STATUS_FLOW.indexOf(item.status as LaundryStatus);
      if (idx === STATUS_FLOW.length - 1) return item;
      const next = STATUS_FLOW[idx + 1];
      addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'LAUNDRY_STATUS_UPDATED', module: 'Laundry', target: `Room ${item.room_number} laundry`, old_value: item.status, new_value: next });
      if (next === 'delivered') toast.success(`Laundry delivered to Room ${item.room_number}`);
      return { ...item, status: next };
    }));
  };

  const handleNewLaundry = (e: React.FormEvent) => {
    e.preventDefault();
    if (clientType === 'in_client' && !selectedRoomId) { toast.error('Please select a room'); return; }
    if (clientType === 'out_client' && !guestNameManual) { toast.error('Please enter guest name'); return; }

    const parsed = itemsText.split(',').map(s => {
      const parts = s.trim().split(' ');
      const qty = parseInt(parts[0]) || 1;
      const name = isNaN(parseInt(parts[0])) ? s.trim() : parts.slice(1).join(' ') || 'Item';
      return { name: name.trim(), quantity: qty };
    }).filter(i => i.name);

    const now = new Date();
    const expected = new Date(now.getTime() + expectedHours * 3600000);
    const item = {
      id: `l-${Date.now()}`,
      room_id: selectedRoomId || `ext-${Date.now()}`,
      room_number: roomNumber || 'Walk-in',
      guest_name: guestName,
      items: parsed,
      received_at: now.toISOString(),
      status: 'received' as LaundryStatus,
      expected_at: expected.toISOString(),
      amount: parsed.reduce((s, i) => s + i.quantity * 5, 0),
    };

    setLaundryItems(prev => [item, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'LAUNDRY_RECEIVED', module: 'Laundry', target: `${clientType === 'in_client' ? `Room ${roomNumber}` : 'Walk-in'} — ${guestName}`, new_value: parsed.map(i => `${i.quantity}x ${i.name}`).join(', ') });
    toast.success(`Laundry received from ${guestName}`);
    setShowNew(false);
    setSelectedRoomId('');
    setGuestNameManual('');
    setItemsText('');
    setExpectedHours(12);
  };

  const deleteItem = (id: string) => {
    setLaundryItems(prev => prev.filter(i => i.id !== id));
    toast.success('Laundry record removed');
    setDeleteConfirm(null);
  };

  const filtered = laundryItems.filter(i => filter === 'all' || i.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Laundry</h1>
          <p className="text-muted-foreground text-sm">Track laundry by room — receive, wash, dry, iron, deliver</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Receive Laundry
        </button>
      </div>

      {/* Pipeline counts */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button onClick={() => setFilter('all')}
          className={`flex-shrink-0 px-3 py-2 rounded border text-xs transition-colors ${filter === 'all' ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
          All ({laundryItems.length})
        </button>
        {STATUS_FLOW.map(s => (
          <button key={s} onClick={() => setFilter(f => f === s ? 'all' : s)}
            className={`flex-shrink-0 px-3 py-2 rounded border text-xs capitalize transition-colors`}
            style={{ borderColor: filter === s ? STATUS_COLORS[s] : undefined, color: filter === s ? STATUS_COLORS[s] : '#6B6555', backgroundColor: filter === s ? `${STATUS_COLORS[s]}10` : undefined }}>
            {s} ({laundryItems.filter(i => i.status === s).length})
          </button>
        ))}
      </div>

      {/* Items list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            <Shirt size={32} className="mx-auto mb-2 opacity-30" />
            No laundry items
          </div>
        )}
        {filtered.map(item => {
          const idx = STATUS_FLOW.indexOf(item.status as LaundryStatus);
          const isLast = idx === STATUS_FLOW.length - 1;
          const isOverdue = !isLast && new Date(item.expected_at) < new Date();
          return (
            <div key={item.id} className={`bg-card border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isOverdue ? 'border-red-500/30' : 'border-border'}`}>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Shirt size={14} className="text-primary" />
                  <span className="text-foreground text-sm">
                    {item.room_number !== 'Walk-in' ? `Room ${item.room_number}` : 'Walk-in Customer'}
                  </span>
                  <span className="text-muted-foreground text-xs">·</span>
                  <span className="text-muted-foreground text-xs">{item.guest_name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: STATUS_COLORS[item.status as LaundryStatus], backgroundColor: `${STATUS_COLORS[item.status as LaundryStatus]}20` }}>
                    {item.status}
                  </span>
                  {isOverdue && <span className="text-xs text-red-400">OVERDUE</span>}
                </div>
                <div className="flex flex-wrap gap-1">
                  {item.items.map((i, idx) => (
                    <span key={idx} className="text-xs text-muted-foreground border border-border px-1.5 py-0.5 rounded">{i.quantity}× {i.name}</span>
                  ))}
                </div>
                <p className="text-muted-foreground text-xs flex items-center gap-1">
                  <Clock size={10} /> Received: {new Date(item.received_at).toLocaleTimeString()} · Due: {new Date(item.expected_at).toLocaleString()}
                </p>
                <p className="text-primary text-xs">${item.amount}</p>
              </div>
              <div className="flex gap-2">
                {!isLast && (
                  <button onClick={() => advanceStatus(item.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
                    <ArrowRight size={12} />
                    {STATUS_FLOW[idx + 1].charAt(0).toUpperCase() + STATUS_FLOW[idx + 1].slice(1)}
                  </button>
                )}
                {isLast && <span className="flex items-center gap-1 text-primary text-xs"><CheckCircle size={12} /> Delivered</span>}
                <button onClick={() => setDeleteConfirm(item.id)} className="px-2 py-1.5 border border-red-500/30 text-red-400 rounded text-xs hover:bg-red-500/10 transition-colors">×</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* New laundry modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Receive Laundry</h2>
            <form onSubmit={handleNewLaundry} className="space-y-4">
              {/* Client type */}
              <div>
                <label className="text-xs text-muted-foreground block mb-2">Customer Type</label>
                <div className="flex gap-2">
                  {(['in_client', 'out_client'] as const).map(t => (
                    <button key={t} type="button" onClick={() => { setClientType(t); setSelectedRoomId(''); setGuestNameManual(''); }}
                      className={`flex-1 py-2 border rounded text-xs transition-colors ${clientType === t ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {t === 'in_client' ? '🏨 Hotel Guest (default)' : '🚶 Walk-in Customer'}
                    </button>
                  ))}
                </div>
              </div>

              {clientType === 'in_client' ? (
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Select Room (Occupied Rooms)</label>
                  {occupiedRooms.length === 0 ? (
                    <p className="text-muted-foreground text-xs p-3 bg-muted rounded">No occupied rooms at the moment</p>
                  ) : (
                    <SearchableSelect
                      options={roomOptions}
                      value={selectedRoomId}
                      onChange={setSelectedRoomId}
                      placeholder="Search by room number or guest name..."
                      searchPlaceholder="Room number or guest..."
                      required
                    />
                  )}
                  {selectedRoom && (
                    <p className="text-muted-foreground text-xs mt-1">Guest: <span className="text-foreground">{selectedRoom.current_guest}</span></p>
                  )}
                </div>
              ) : (
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Customer Name</label>
                  <input required value={guestNameManual} onChange={e => setGuestNameManual(e.target.value)}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Customer's full name" />
                </div>
              )}

              <div>
                <label className="text-xs text-muted-foreground block mb-1">Items <span className="text-muted-foreground/60">(format: qty name, qty name... or just name, name)</span></label>
                <textarea required value={itemsText} onChange={e => setItemsText(e.target.value)}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none" rows={2}
                  placeholder="3 Shirts, 2 Trousers, 1 Suit, Dress" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Expected Turnaround</label>
                <select value={expectedHours} onChange={e => setExpectedHours(+e.target.value)}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  {[4, 8, 12, 24, 48].map(h => <option key={h} value={h}>{h < 24 ? `${h} hours` : `${h/24} day(s)`}</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Receive</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteConfirm !== null}
        message="Remove this laundry record permanently?"
        onConfirm={() => deleteItem(deleteConfirm!)}
        onCancel={() => setDeleteConfirm(null)}
      />
    </div>
  );
}
