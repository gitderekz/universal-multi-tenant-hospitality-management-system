import { useState, useEffect } from 'react';
import { BedDouble, Utensils, Shirt, AlertTriangle, CheckCircle, Clock, Plus, Send, X } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { type RoomStatus } from '../../../data/mockData';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

type ServiceTab = 'rooms' | 'orders' | 'cleanliness' | 'attributes';

const ROOM_STATUS_COLORS: Record<RoomStatus, string> = {
  vacant: '#52B788', reserved: '#4A8FD4', occupied: '#C5A84A',
  cleaning: '#F59E0B', maintenance: '#EF4444', out_of_service: '#6B7280',
};
const ATTRS = ['soap', 'toothbrush', 'toothpaste', 'slippers', 'towels', 'tissue', 'toiletPaper'] as const;
type Attr = typeof ATTRS[number];

export function RoomService() {
  const { user } = useApp();
  const { rooms, setRooms, orders, setOrders, menuItems, addAuditEntry, dispatchAutoNotification } = useDB();

  const [tab, setTab] = useState<ServiceTab>('rooms');

  // Cleanliness: occupied rooms start dirty each morning
  const [cleanStatus, setCleanStatus] = useState<Record<string, 'clean' | 'dirty' | 'in_progress'>>(() => {
    const saved = localStorage.getItem('gl_cleanStatus');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Check if it was last saved today; if not, reset occupied rooms to dirty
      const today = new Date().toDateString();
      const savedDate = localStorage.getItem('gl_cleanDate');
      if (savedDate !== today) {
        const reset: Record<string, 'clean' | 'dirty' | 'in_progress'> = { ...parsed };
        rooms.filter(r => r.status === 'occupied').forEach(r => { reset[r.id] = 'dirty'; });
        localStorage.setItem('gl_cleanDate', today);
        localStorage.setItem('gl_cleanStatus', JSON.stringify(reset));
        return reset;
      }
      return parsed;
    }
    // First load: occupied rooms are dirty
    const init: Record<string, 'clean' | 'dirty' | 'in_progress'> = {};
    rooms.forEach(r => { init[r.id] = r.status === 'occupied' ? 'dirty' : 'clean'; });
    localStorage.setItem('gl_cleanDate', new Date().toDateString());
    localStorage.setItem('gl_cleanStatus', JSON.stringify(init));
    return init;
  });

  // Room attributes: all missing for occupied rooms on new day
  const [attributes, setAttributes] = useState<Record<string, Record<Attr, boolean>>>(() => {
    const saved = localStorage.getItem('gl_roomAttrs');
    if (saved) {
      const parsed = JSON.parse(saved);
      const today = new Date().toDateString();
      const savedDate = localStorage.getItem('gl_attrsDate');
      if (savedDate !== today) {
        const reset: Record<string, Record<Attr, boolean>> = { ...parsed };
        rooms.filter(r => r.status === 'occupied').forEach(r => {
          reset[r.id] = { soap: false, toothbrush: false, toothpaste: false, slippers: false, towels: false, tissue: false, toiletPaper: false };
        });
        localStorage.setItem('gl_attrsDate', today);
        localStorage.setItem('gl_roomAttrs', JSON.stringify(reset));
        return reset;
      }
      return parsed;
    }
    const init: Record<string, Record<Attr, boolean>> = {};
    rooms.forEach(r => {
      init[r.id] = { soap: r.status !== 'occupied', toothbrush: r.status !== 'occupied', toothpaste: r.status !== 'occupied', slippers: r.status !== 'occupied', towels: r.status !== 'occupied', tissue: r.status !== 'occupied', toiletPaper: r.status !== 'occupied' };
    });
    localStorage.setItem('gl_attrsDate', new Date().toDateString());
    localStorage.setItem('gl_roomAttrs', JSON.stringify(init));
    return init;
  });

  // Room order modal
  const [orderModal, setOrderModal] = useState<{ room: typeof rooms[0] } | null>(null);
  const [orderType, setOrderType] = useState<'food' | 'drink'>('food');
  const [orderItems, setOrderItems] = useState<{ menuId: string; name: string; price: number; qty: number }[]>([]);
  const [menuSearch, setMenuSearch] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [confirmState, setConfirmState] = useState<{ open: boolean; roomId: string; status: RoomStatus }>({ open: false, roomId: '', status: 'vacant' });

  const persistAttrs = (updated: Record<string, Record<Attr, boolean>>) => {
    setAttributes(updated);
    localStorage.setItem('gl_roomAttrs', JSON.stringify(updated));
  };
  const persistClean = (updated: Record<string, 'clean' | 'dirty' | 'in_progress'>) => {
    setCleanStatus(updated);
    localStorage.setItem('gl_cleanStatus', JSON.stringify(updated));
  };

  const updateRoomStatus = (roomId: string, status: RoomStatus) => {
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status } : r));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ROOM_STATUS_UPDATED', module: 'RoomService', target: `Room ${rooms.find(r => r.id === roomId)?.number} → ${status}`, old_value: rooms.find(r => r.id === roomId)?.status, new_value: status });
    toast.success(`Room status updated to ${status}`);
    setConfirmState({ open: false, roomId: '', status: 'vacant' });
  };

  const toggleAttr = (roomId: string, attr: Attr) => {
    const cur = attributes[roomId] || {};
    const updated = { ...attributes, [roomId]: { ...cur, [attr]: !cur[attr] } };
    persistAttrs(updated);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ROOM_ATTR_TOGGLED', module: 'RoomService', target: `Room ${rooms.find(r => r.id === roomId)?.number} — ${attr}`, new_value: !cur[attr] ? 'stocked' : 'missing' });
  };

  const updateClean = (roomId: string, status: 'clean' | 'dirty' | 'in_progress') => {
    const updated = { ...cleanStatus, [roomId]: status };
    persistClean(updated);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ROOM_CLEAN_STATUS', module: 'RoomService', target: `Room ${rooms.find(r => r.id === roomId)?.number}`, new_value: status });
  };

  const menuList = orderType === 'food' ? menuItems.food : menuItems.drinks;
  const filteredMenu = menuList.filter(i => i.name.toLowerCase().includes(menuSearch.toLowerCase()));

  const addToOrder = (item: typeof menuList[0]) => {
    setOrderItems(prev => {
      const ex = prev.find(i => i.menuId === item.id);
      if (ex) return prev.map(i => i.menuId === item.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { menuId: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  };

  const submitRoomOrder = () => {
    if (!orderModal || orderItems.length === 0) { toast.error('Add at least one item'); return; }
    const total = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
    const newOrder = {
      id: `rs-${Date.now()}`, type: 'room_service' as const,
      room_id: orderModal.room.id, room_number: orderModal.room.number,
      items: orderItems.map((i, idx) => ({ id: `ri-${idx}`, name: i.name, quantity: i.qty, price: i.price })),
      total, status: 'pending' as const, waiter_id: user?.id || 'u5', waiter_name: user?.name || 'Room Service',
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(), notes: orderNotes,
    };
    setOrders(prev => [newOrder, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ROOM_ORDER_CREATED', module: 'RoomService', target: `Room ${orderModal.room.number} — ${orderType}`, new_value: orderItems.map(i => `${i.qty}x ${i.name}`).join(', ') });
    dispatchAutoNotification({ type: orderType === 'food' ? 'food_order_created' : 'drink_order_created', detail: `Room service ${orderType} order for Room ${orderModal.room.number}` });
    dispatchAutoNotification({ type: 'room_service', detail: `New room service order for Room ${orderModal.room.number}` });
    toast.success(`${orderType === 'food' ? 'Food' : 'Drink'} order sent for Room ${orderModal.room.number}`);
    setOrderModal(null);
    setOrderItems([]);
    setOrderNotes('');
    setMenuSearch('');
  };

  const occupiedRooms = rooms.filter(r => r.status === 'occupied');
  const roomOrders = orders.filter(o => o.type === 'room_service');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Room Service</h1>
        <p className="text-muted-foreground text-sm">Manage rooms, orders, daily cleanliness reset and amenity tracking</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Occupied', count: rooms.filter(r => r.status === 'occupied').length, color: '#C5A84A' },
          { label: 'Vacant', count: rooms.filter(r => r.status === 'vacant').length, color: '#52B788' },
          { label: 'Cleaning', count: rooms.filter(r => r.status === 'cleaning').length, color: '#F59E0B' },
          { label: 'Maintenance', count: rooms.filter(r => r.status === 'maintenance').length, color: '#EF4444' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.count}</p>
            <p className="text-muted-foreground text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-0 border border-border rounded overflow-hidden w-fit">
        {(['rooms', 'orders', 'cleanliness', 'attributes'] as ServiceTab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-3 py-2 text-xs capitalize transition-colors ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {t}{t === 'orders' && roomOrders.filter(o => o.status === 'pending').length > 0 && <span className="ml-1.5 bg-destructive text-destructive-foreground rounded-full text-[9px] px-1.5">{roomOrders.filter(o => o.status === 'pending').length}</span>}
          </button>
        ))}
      </div>

      {/* Rooms Grid */}
      {tab === 'rooms' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {rooms.map(room => (
            <div key={room.id} className="bg-card border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BedDouble size={16} className="text-primary" />
                  <span className="text-foreground text-sm">Room {room.number}</span>
                  <span className="text-muted-foreground text-xs capitalize">({room.type})</span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: ROOM_STATUS_COLORS[room.status], backgroundColor: `${ROOM_STATUS_COLORS[room.status]}20` }}>
                  {room.status}
                </span>
              </div>
              <p className="text-muted-foreground text-xs">Floor {room.floor} · Cap: {room.capacity} · <span className="text-primary">${room.price}/night</span></p>
              {room.current_guest && <p className="text-foreground text-xs">👤 {room.current_guest}</p>}
              {room.check_in && <p className="text-muted-foreground text-xs">📅 {room.check_in} → {room.check_out}</p>}
              <div className="flex gap-1 flex-wrap">
                {(['vacant', 'cleaning', 'maintenance', 'out_of_service'] as RoomStatus[]).map(s => (
                  <button key={s} onClick={() => setConfirmState({ open: true, roomId: room.id, status: s })}
                    className={`px-2 py-1 border rounded text-[10px] capitalize transition-colors ${room.status === s ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>
              {room.status === 'occupied' && (
                <button onClick={() => { setOrderModal({ room }); setOrderItems([]); setOrderType('food'); }}
                  className="w-full py-1.5 bg-primary/10 border border-primary/30 text-primary rounded text-xs hover:bg-primary/20 transition-colors flex items-center justify-center gap-1">
                  <Plus size={12} /> Place Order
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Room orders */}
      {tab === 'orders' && (
        <div className="space-y-3">
          {roomOrders.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">No room service orders</div>
          ) : (
            roomOrders.map(order => (
              <div key={order.id} className="bg-card border border-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-foreground text-sm">Room {order.room_number}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      order.status === 'delivered' ? 'bg-emerald-500/20 text-emerald-500' :
                      order.status === 'ready' ? 'bg-primary/20 text-primary' :
                      order.status === 'preparing' ? 'bg-blue-500/20 text-blue-400' : 'bg-yellow-500/20 text-yellow-500'
                    }`}>{order.status}</span>
                  </div>
                  <p className="text-muted-foreground text-xs">{order.items.map(i => `${i.quantity}× ${i.name}`).join(', ')}</p>
                  <p className="text-muted-foreground text-xs flex items-center gap-1"><Clock size={10} />{new Date(order.created_at).toLocaleTimeString()} · <span className="text-primary">${order.total}</span></p>
                </div>
                {order.status === 'ready' && (
                  <button onClick={() => {
                    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'delivered' as const } : o));
                    toast.success(`Room ${order.room_number} order delivered`);
                  }} className="px-3 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700">Delivered</button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Cleanliness */}
      {tab === 'cleanliness' && (
        <div>
          <div className="bg-primary/10 border border-primary/20 rounded p-3 mb-4 text-xs text-primary">
            🔄 Each morning, all occupied rooms are automatically reset to <strong>Dirty</strong> status, prompting housekeeping to service them.
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {occupiedRooms.map(room => {
              const status = cleanStatus[room.id] || 'dirty';
              return (
                <div key={room.id} className="bg-card border border-border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-foreground text-sm">Room {room.number}</span>
                    <span className={`text-xs flex items-center gap-1 ${status === 'clean' ? 'text-emerald-500' : status === 'in_progress' ? 'text-yellow-500' : 'text-red-400'}`}>
                      {status === 'clean' ? <CheckCircle size={12} /> : status === 'in_progress' ? <Clock size={12} /> : <AlertTriangle size={12} />}
                      {status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-xs">{room.current_guest}</p>
                  <div className="flex gap-1">
                    {(['dirty', 'in_progress', 'clean'] as const).map(s => (
                      <button key={s} onClick={() => updateClean(room.id, s)}
                        className={`flex-1 py-1.5 border rounded text-[10px] capitalize transition-colors ${cleanStatus[room.id] === s ? 'border-primary text-primary bg-primary/10' : 'border-border text-muted-foreground'}`}>
                        {s.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Attributes */}
      {tab === 'attributes' && (
        <div>
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded p-3 mb-4 text-xs text-yellow-600">
            ⚠️ Each morning, all amenities for occupied rooms are automatically marked as <strong>missing</strong> — restock after room service.
          </div>
          <div className="space-y-3">
            {occupiedRooms.map(room => {
              const attr = attributes[room.id] || {};
              const missing = ATTRS.filter(k => !attr[k]);
              return (
                <div key={room.id} className={`bg-card border rounded-lg p-4 ${missing.length > 0 ? 'border-yellow-500/30' : 'border-border'}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-foreground text-sm">Room {room.number}</span>
                      <p className="text-muted-foreground text-xs">{room.current_guest}</p>
                    </div>
                    {missing.length > 0 ? (
                      <span className="text-yellow-500 text-xs flex items-center gap-1"><AlertTriangle size={12} />{missing.length} missing</span>
                    ) : (
                      <span className="text-emerald-500 text-xs flex items-center gap-1"><CheckCircle size={12} />All stocked</span>
                    )}
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {ATTRS.map(k => (
                      <button key={k} onClick={() => toggleAttr(room.id, k)}
                        className={`p-1.5 rounded border text-[10px] capitalize transition-colors ${attr[k] ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500' : 'border-red-500/30 bg-red-500/10 text-red-400'}`}>
                        {k.replace(/([A-Z])/g, ' $1')}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Status change confirm */}
      <ConfirmDialog
        open={confirmState.open}
        title="Change Room Status"
        message={`Set Room ${rooms.find(r => r.id === confirmState.roomId)?.number} to "${confirmState.status.replace('_', ' ')}"?`}
        confirmLabel="Update Status"
        destructive={false}
        onConfirm={() => updateRoomStatus(confirmState.roomId, confirmState.status)}
        onCancel={() => setConfirmState({ open: false, roomId: '', status: 'vacant' })}
      />

      {/* Room order modal */}
      {orderModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-foreground text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>Room Service Order</h2>
                <p className="text-muted-foreground text-xs">Room {orderModal.room.number} · {orderModal.room.current_guest}</p>
              </div>
              <button onClick={() => setOrderModal(null)} className="text-muted-foreground hover:text-foreground"><X size={16} /></button>
            </div>
            <div className="p-5 space-y-4">
              {/* Food/Drink toggle */}
              <div className="flex gap-1 border border-border rounded overflow-hidden">
                {(['food', 'drink'] as const).map(type => (
                  <button key={type} onClick={() => { setOrderType(type); setOrderItems([]); setMenuSearch(''); }}
                    className={`flex-1 py-2 text-xs capitalize transition-colors ${orderType === type ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
                    {type === 'food' ? '🍽️ Food' : '🍹 Drinks'}
                  </button>
                ))}
              </div>

              <input value={menuSearch} onChange={e => setMenuSearch(e.target.value)}
                placeholder={`Search ${orderType} items...`}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />

              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {filteredMenu.map(item => (
                  <button key={item.id} onClick={() => addToOrder(item)}
                    className="w-full flex items-center justify-between p-2.5 bg-card border border-border rounded hover:border-primary/40 transition-colors text-left">
                    <span className="text-foreground text-xs">{item.name}</span>
                    <div className="flex items-center gap-2">
                      {orderItems.find(i => i.menuId === item.id) && (
                        <span className="text-primary text-xs">{orderItems.find(i => i.menuId === item.id)?.qty}×</span>
                      )}
                      <span className="text-muted-foreground text-xs">${item.price}</span>
                    </div>
                  </button>
                ))}
              </div>

              {orderItems.length > 0 && (
                <div className="bg-muted rounded p-3 space-y-1">
                  <p className="text-muted-foreground text-xs mb-2">Order Items</p>
                  {orderItems.map(item => (
                    <div key={item.menuId} className="flex items-center justify-between text-xs">
                      <span className="text-foreground">{item.name} × {item.qty}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary">${(item.price * item.qty).toFixed(2)}</span>
                        <button onClick={() => setOrderItems(prev => prev.filter(i => i.menuId !== item.menuId))} className="text-red-400 hover:text-red-300"><X size={10} /></button>
                      </div>
                    </div>
                  ))}
                  <div className="border-t border-border pt-1 flex justify-between text-xs">
                    <span className="text-muted-foreground">Total</span>
                    <span className="text-primary">${orderItems.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)}</span>
                  </div>
                </div>
              )}

              <textarea value={orderNotes} onChange={e => setOrderNotes(e.target.value)}
                placeholder="Special instructions..." rows={2}
                className="w-full bg-background border border-border rounded text-xs px-3 py-2 text-foreground focus:outline-none resize-none" />

              <div className="flex gap-2">
                <button onClick={() => setOrderModal(null)} className="flex-1 py-2.5 border border-border rounded text-sm text-muted-foreground">Cancel</button>
                <button onClick={submitRoomOrder} className="flex-1 py-2.5 bg-primary text-primary-foreground rounded text-sm hover:opacity-90 flex items-center justify-center gap-1">
                  <Send size={14} /> Send to {orderType === 'food' ? 'Kitchen' : 'Bar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
