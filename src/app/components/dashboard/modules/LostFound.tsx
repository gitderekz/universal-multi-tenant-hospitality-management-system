import { useState } from 'react';
import { Package, Plus, CheckCircle, Search, X, Clock } from 'lucide-react';
import { useDB, type LostFoundItem } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { SearchableSelect } from '../../ui/SearchableSelect';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

const STATUS_COLORS: Record<LostFoundItem['status'], string> = {
  unclaimed: '#F59E0B', claimed: '#52B788', discarded: '#6B7280',
};

export function LostFound() {
  const { user } = useApp();
  const { lostFoundItems, setLostFoundItems, rooms, guests, addAuditEntry } = useDB();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | LostFoundItem['status']>('all');
  const [showNew, setShowNew] = useState(false);
  const [showClaim, setShowClaim] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [claimData, setClaimData] = useState({ guest_name: '', guest_id: '', room_number: '', contact: '' });
  const [newItem, setNewItem] = useState({ description: '', location: '', found_by: user?.name || '', photo_desc: '' });

  const occupiedRoomOptions = rooms.filter(r => r.status === 'occupied').map(r => ({
    value: r.number, label: `Room ${r.number}`, sublabel: r.current_guest || '',
  }));
  const guestOptions = guests.map(g => ({ value: g.id, label: g.name, sublabel: g.phone }));

  const filtered = lostFoundItems.filter(item => {
    const matchSearch = item.description.toLowerCase().includes(search.toLowerCase()) || item.location.toLowerCase().includes(search.toLowerCase()) || (item.guest_name || '').toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || item.status === filter;
    return matchSearch && matchFilter;
  });

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const item: LostFoundItem = {
      id: `lf-${Date.now()}`, ...newItem,
      found_at: new Date().toISOString(), status: 'unclaimed',
    };
    setLostFoundItems(prev => [item, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'LOST_FOUND_LOGGED', module: 'LostFound', target: newItem.description, new_value: `Found at: ${newItem.location}` });
    toast.success('Lost & Found item logged');
    setShowNew(false);
    setNewItem({ description: '', location: '', found_by: user?.name || '', photo_desc: '' });
  };

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showClaim) return;
    const guest = guests.find(g => g.id === claimData.guest_id);
    setLostFoundItems(prev => prev.map(item => item.id === showClaim ? {
      ...item, status: 'claimed' as const,
      guest_name: guest?.name || claimData.guest_name,
      room_number: claimData.room_number,
      contact: claimData.contact,
      claimed_at: new Date().toISOString(),
    } : item));
    const item = lostFoundItems.find(i => i.id === showClaim);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'LOST_ITEM_CLAIMED', module: 'LostFound', target: item?.description || '', new_value: `Claimed by: ${guest?.name || claimData.guest_name}` });
    toast.success('Item marked as claimed');
    setShowClaim(null);
    setClaimData({ guest_name: '', guest_id: '', room_number: '', contact: '' });
  };

  const markDiscarded = (id: string) => {
    const item = lostFoundItems.find(i => i.id === id);
    setLostFoundItems(prev => prev.map(i => i.id === id ? { ...i, status: 'discarded' as const } : i));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'LOST_ITEM_DISCARDED', module: 'LostFound', target: item?.description || '' });
    toast.info('Item marked as discarded');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Lost & Found</h1>
          <p className="text-muted-foreground text-sm">Log found items, track status, and link to departing guests</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Log Found Item
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {(['unclaimed', 'claimed', 'discarded'] as const).map(s => (
          <div key={s} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: STATUS_COLORS[s], fontFamily: "'JetBrains Mono', monospace" }}>{lostFoundItems.filter(i => i.status === s).length}</p>
            <p className="text-muted-foreground text-xs capitalize">{s}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search items, location, guest..."
            className="w-full bg-card border border-border rounded text-sm px-3 py-2 pl-8 text-foreground focus:outline-none" />
        </div>
        <div className="flex gap-0 border border-border rounded overflow-hidden">
          {(['all', 'unclaimed', 'claimed', 'discarded'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-2 text-xs capitalize transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>{f}</button>
          ))}
        </div>
      </div>

      {/* Items list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            <Package size={32} className="mx-auto mb-2 opacity-30" />
            No items found
          </div>
        )}
        {filtered.map(item => (
          <div key={item.id} className="bg-card border border-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-foreground text-sm">{item.description}</span>
                <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: STATUS_COLORS[item.status], backgroundColor: `${STATUS_COLORS[item.status]}20` }}>{item.status}</span>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span>📍 {item.location}</span>
                <span>👤 Found by: {item.found_by}</span>
                <span className="flex items-center gap-1"><Clock size={10} /> {new Date(item.found_at).toLocaleString()}</span>
              </div>
              {item.photo_desc && <p className="text-muted-foreground text-xs italic">Description: {item.photo_desc}</p>}
              {item.status === 'claimed' && (
                <div className="text-xs text-emerald-500 space-y-0.5">
                  <p>✓ Claimed by: {item.guest_name} {item.room_number && `(Room ${item.room_number})`}</p>
                  {item.claimed_at && <p>✓ Claimed at: {new Date(item.claimed_at).toLocaleString()}</p>}
                </div>
              )}
            </div>
            {item.status === 'unclaimed' && (
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => setShowClaim(item.id)} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700">
                  <CheckCircle size={12} /> Mark Claimed
                </button>
                <button onClick={() => markDiscarded(item.id)} className="px-3 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground">Discard</button>
              </div>
            )}
            {(item.status === 'claimed' || item.status === 'discarded') && (
              <button onClick={() => setDeleteId(item.id)} className="px-2 py-1.5 border border-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/10"><X size={12} /></button>
            )}
          </div>
        ))}
      </div>

      {/* Log new item modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Log Found Item</h2>
            <form onSubmit={handleAddItem} className="space-y-3">
              <div><label className="text-xs text-muted-foreground block mb-1">Item Description *</label><input required value={newItem.description} onChange={e => setNewItem(p => ({ ...p, description: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="e.g. Black leather wallet with Visa card" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Location Found *</label>
                <SearchableSelect options={[...occupiedRoomOptions, { value: 'Restaurant', label: 'Restaurant' }, { value: 'Bar', label: 'Bar' }, { value: 'Swimming Pool', label: 'Swimming Pool' }, { value: 'Gym', label: 'Gym' }, { value: 'Lobby', label: 'Lobby' }, { value: 'Parking', label: 'Parking' }]} value={newItem.location} onChange={v => setNewItem(p => ({ ...p, location: v }))} placeholder="Select location..." />
              </div>
              <div><label className="text-xs text-muted-foreground block mb-1">Found By</label><input value={newItem.found_by} onChange={e => setNewItem(p => ({ ...p, found_by: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Additional Description</label><textarea rows={2} value={newItem.photo_desc} onChange={e => setNewItem(p => ({ ...p, photo_desc: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none" placeholder="Color, size, distinguishing features..." /></div>
              <div className="flex gap-2"><button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Log Item</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Claim modal */}
      {showClaim && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Record Claim</h2>
            <p className="text-muted-foreground text-xs mb-4">Item: {lostFoundItems.find(i => i.id === showClaim)?.description}</p>
            <form onSubmit={handleClaim} className="space-y-3">
              <div><label className="text-xs text-muted-foreground block mb-1">Hotel Guest (select if in-house)</label><SearchableSelect options={guestOptions} value={claimData.guest_id} onChange={v => { const g = guests.find(x => x.id === v); setClaimData(p => ({ ...p, guest_id: v, guest_name: g?.name || '' })); }} placeholder="Search hotel guest..." /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Or Enter Name Manually</label><input value={claimData.guest_name} onChange={e => setClaimData(p => ({ ...p, guest_name: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Claimant name" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Room Number (if applicable)</label><SearchableSelect options={occupiedRoomOptions} value={claimData.room_number} onChange={v => setClaimData(p => ({ ...p, room_number: v }))} placeholder="Select room..." /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Contact</label><input value={claimData.contact} onChange={e => setClaimData(p => ({ ...p, contact: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Phone or email" /></div>
              <div className="flex gap-2"><button type="button" onClick={() => setShowClaim(null)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded text-sm hover:bg-emerald-700">Confirm Claim</button></div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Remove this lost & found record?" onConfirm={() => { setLostFoundItems(prev => prev.filter(i => i.id !== deleteId)); setDeleteId(null); toast.success('Record removed'); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
