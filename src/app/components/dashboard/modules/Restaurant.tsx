import { useState, useEffect } from 'react';
import { Plus, Send, Clock, CheckCircle, Truck, X, UtensilsCrossed } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { type Order } from '../../../data/mockData';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  pending: '#F59E0B', preparing: '#4A8FD4', ready: '#52B788', delivered: '#6B7280', cancelled: '#EF4444',
};
const StatusIcon: Record<string, React.ElementType> = {
  pending: Clock, preparing: UtensilsCrossed, ready: CheckCircle, delivered: Truck,
};

export function Restaurant() {
  const { user } = useApp();
  const { orders, setOrders, tables, setTables, menuItems, rooms, addAuditEntry, dispatchAutoNotification } = useDB();

  const [tab, setTab] = useState<'orders' | 'tables' | 'new'>('orders');
  const [cancelConfirm, setCancelConfirm] = useState<string | null>(null);
  const [newOrder, setNewOrder] = useState({
    type: 'food' as 'food' | 'drink' | 'room_service',
    table_id: '',
    room_id: '',
    items: [] as { menuId: string; name: string; price: number; qty: number; notes: string }[],
    notes: '',
  });
  // For room_service orders, track whether it's food or drink separately
  const [rsMenuType, setRsMenuType] = useState<'food' | 'drink'>('food');
  const [menuSearch, setMenuSearch] = useState('');

  // Real-time simulated updates
  useEffect(() => {
    const id = setInterval(() => {
      setOrders(prev => prev.map(o => {
        if (o.type === 'room_service') return o;
        if (o.status === 'pending' && Math.random() > 0.9) return { ...o, status: 'preparing' as const, updated_at: new Date().toISOString() };
        if (o.status === 'preparing' && Math.random() > 0.92) {
          dispatchAutoNotification({ type: 'order_ready', detail: `Order for ${o.table_number ? 'Table ' + o.table_number : 'Room ' + o.room_number} is ready` });
          return { ...o, status: 'ready' as const, updated_at: new Date().toISOString() };
        }
        return o;
      }));
    }, 9000);
    return () => clearInterval(id);
  }, []);

  const allOrders = orders.filter(o => o.type !== 'room_service');
  // Determine active menu list: for room_service, use rsMenuType; for food/drink, use order type directly
  const activeMenuType = newOrder.type === 'room_service' ? rsMenuType : newOrder.type === 'food' ? 'food' : 'drink';
  const menuList = activeMenuType === 'food' ? menuItems.food : menuItems.drinks;
  const filteredMenu = menuList.filter(i => i.name.toLowerCase().includes(menuSearch.toLowerCase()));

  const addItem = (item: typeof menuList[0]) => {
    setNewOrder(prev => {
      const existing = prev.items.find(i => i.menuId === item.id);
      if (existing) return { ...prev, items: prev.items.map(i => i.menuId === item.id ? { ...i, qty: i.qty + 1 } : i) };
      return { ...prev, items: [...prev.items, { menuId: item.id, name: item.name, price: item.price, qty: 1, notes: '' }] };
    });
  };

  const removeItem = (menuId: string) => setNewOrder(prev => ({ ...prev, items: prev.items.filter(i => i.menuId !== menuId) }));
  const total = newOrder.items.reduce((s, i) => s + i.price * i.qty, 0);

  const selectedTable = tables.find(t => t.id === newOrder.table_id);
  const selectedRoom = rooms.find(r => r.id === newOrder.room_id);

  const handleSubmitOrder = () => {
    if (newOrder.items.length === 0) { toast.error('Add at least one item'); return; }
    if (newOrder.type !== 'room_service' && !newOrder.table_id) { toast.error('Select a table'); return; }
    if (newOrder.type === 'room_service' && !newOrder.room_id) { toast.error('Select a room'); return; }

    const order: Order = {
      id: `ord-${Date.now()}`,
      type: newOrder.type,
      table_id: newOrder.table_id || undefined,
      table_number: selectedTable?.number,
      room_id: newOrder.room_id || undefined,
      room_number: selectedRoom?.number,
      items: newOrder.items.map((i, idx) => ({ id: `oi-${Date.now()}-${idx}`, name: i.name, quantity: i.qty, price: i.price, notes: i.notes })),
      total,
      status: 'pending',
      waiter_id: user?.id || 'u5',
      waiter_name: user?.name || 'Waiter',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      notes: newOrder.notes,
    };
    setOrders(prev => [order, ...prev]);

    // For room_service, use rsMenuType to determine which kitchen/bar to route to
    const effectiveType = newOrder.type === 'room_service' ? rsMenuType : newOrder.type === 'food' ? 'food' : 'drink';
    const destination = effectiveType === 'drink' ? 'Bar' : 'Kitchen';
    const location = selectedTable ? 'Table ' + selectedTable.number : 'Room ' + selectedRoom?.number;

    addAuditEntry({
      user: user?.name || '', user_id: user?.id || '', role: user?.role || '',
      action: 'ORDER_CREATED', module: 'Restaurant',
      target: `${effectiveType === 'food' ? 'Food' : 'Drink'} order — ${location}`,
      new_value: newOrder.items.map(i => `${i.qty}× ${i.name}`).join(', '),
    });
    dispatchAutoNotification({
      type: effectiveType === 'drink' ? 'drink_order_created' : 'food_order_created',
      detail: `${effectiveType === 'food' ? 'Food' : 'Drink'} order from ${location} → ${destination}`,
    });

    if (newOrder.type === 'room_service') {
      dispatchAutoNotification({ type: 'room_service', detail: `Room service ${effectiveType} order for Room ${selectedRoom?.number}` });
    }

    toast.success(`Order sent to ${newOrder.type === 'drink' ? 'bar' : 'kitchen'}`);
    setNewOrder({ type: 'food', table_id: '', room_id: '', items: [], notes: '' });
    setMenuSearch('');
    setTab('orders');
  };

  const markDelivered = (orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'delivered' as const } : o));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ORDER_DELIVERED', module: 'Restaurant', target: `Order ${orderId}` });
    toast.success('Order marked as delivered');
  };

  const cancelOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' as const } : o));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ORDER_CANCELLED', module: 'Restaurant', target: `Order ${orderId}` });
    toast.info('Order cancelled');
    setCancelConfirm(null);
  };

  const occupiedRooms = rooms.filter(r => r.status === 'occupied');

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Restaurant</h1>
          <p className="text-muted-foreground text-sm">Manage food & drink orders with real-time kitchen sync</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-emerald-500">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live sync active
          </div>
        </div>
      </div>

      {/* Order stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(['pending', 'preparing', 'ready', 'delivered'] as const).map(s => (
          <div key={s} className="bg-card border border-border rounded-lg p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${statusColors[s]}20` }}>
              {(() => { const Icon = StatusIcon[s] || Clock; return <Icon size={14} style={{ color: statusColors[s] }} />; })()}
            </div>
            <div>
              <p className="text-foreground text-sm" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{allOrders.filter(o => o.status === s).length}</p>
              <p className="text-muted-foreground text-xs capitalize">{s}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['orders', 'tables', 'new'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {t === 'new' ? '+ New Order' : t}
          </button>
        ))}
      </div>

      {/* Orders list */}
      {tab === 'orders' && (
        <div className="space-y-3">
          {allOrders.filter(o => o.status !== 'cancelled').length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-sm">No active orders</div>
          )}
          {allOrders.filter(o => o.status !== 'cancelled').map(order => (
            <div key={order.id} className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-foreground text-sm">
                    {order.table_number ? `Table ${order.table_number}` : `Room ${order.room_number}`}
                  </span>
                  <span className="text-muted-foreground text-xs">#{order.id}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: statusColors[order.status], backgroundColor: `${statusColors[order.status]}20` }}>{order.status}</span>
                  <span className="text-xs px-2 py-0.5 rounded border border-border text-muted-foreground capitalize">{order.type.replace('_', ' ')}</span>
                </div>
                <span className="text-primary text-sm" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${order.total}</span>
              </div>
              <div className="space-y-1 mb-3">
                {order.items.map(item => (
                  <div key={item.id} className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{item.name} × {item.quantity}{item.notes ? ` (${item.notes})` : ''}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-xs">{new Date(order.created_at).toLocaleTimeString()} · {order.waiter_name}</span>
                <div className="flex gap-2">
                  {order.status === 'ready' && (
                    <button onClick={() => markDelivered(order.id)} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700">
                      <Truck size={12} /> Delivered
                    </button>
                  )}
                  {(order.status === 'pending') && (
                    <button onClick={() => setCancelConfirm(order.id)} className="px-3 py-1.5 border border-red-500/30 text-red-400 rounded text-xs hover:bg-red-500/10">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tables */}
      {tab === 'tables' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tables.map(table => (
            <div key={table.id} className={`bg-card border rounded-lg p-4 ${table.status === 'occupied' ? 'border-primary/30' : table.status === 'reserved' ? 'border-blue-500/30' : 'border-border'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-foreground text-sm">Table {table.number}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${table.status === 'occupied' ? 'bg-primary/20 text-primary' : table.status === 'reserved' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-500'}`}>{table.status}</span>
              </div>
              <p className="text-muted-foreground text-xs">Capacity: {table.capacity} · Section: {table.section}</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => { setTab('new'); setNewOrder(p => ({ ...p, table_id: table.id, type: 'food' })); }}
                  className="flex-1 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors">
                  Add Order
                </button>
                <button onClick={() => {
                  const next = table.status === 'occupied' ? 'available' as const : 'occupied' as const;
                  setTables(prev => prev.map(t => t.id === table.id ? { ...t, status: next } : t));
                  addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'TABLE_STATUS_CHANGED', module: 'Restaurant', target: `Table ${table.number}`, new_value: next });
                }} className="flex-1 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground transition-colors">
                  Toggle
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Order */}
      {tab === 'new' && (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-3">
            {/* Order type */}
            <div className="flex gap-2">
              {(['food', 'drink', 'room_service'] as const).map(type => (
                <button key={type} onClick={() => setNewOrder(p => ({ ...p, type, items: [], table_id: '', room_id: '' }))}
                  className={`flex-1 py-2 border rounded text-xs capitalize transition-colors ${newOrder.type === type ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                  {type === 'food' ? '🍽️ Food' : type === 'drink' ? '🍹 Drinks' : '🛎️ Room Service'}
                </button>
              ))}
            </div>

            {/* Table / Room selection */}
            {newOrder.type !== 'room_service' ? (
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Select Table</label>
                <select value={newOrder.table_id} onChange={e => setNewOrder(p => ({ ...p, table_id: e.target.value }))}
                  className="w-full bg-card border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  <option value="">-- Select table --</option>
                  {tables.map(t => <option key={t.id} value={t.id}>Table {t.number} ({t.section}) — {t.status}</option>)}
                </select>
              </div>
            ) : (
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Select Room</label>
                  <select value={newOrder.room_id} onChange={e => setNewOrder(p => ({ ...p, room_id: e.target.value }))}
                    className="w-full bg-card border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                    <option value="">-- Select occupied room --</option>
                    {occupiedRooms.map(r => <option key={r.id} value={r.id}>Room {r.number} — {r.current_guest}</option>)}
                  </select>
                </div>
                {/* Food vs Drink sub-selector for room service */}
                <div className="flex gap-1 border border-border rounded overflow-hidden">
                  {(['food', 'drink'] as const).map(st => (
                    <button key={st} type="button"
                      onClick={() => { setRsMenuType(st); setNewOrder(p => ({ ...p, items: [] })); setMenuSearch(''); }}
                      className={`flex-1 py-1.5 text-xs capitalize transition-colors ${rsMenuType === st ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
                      {st === 'food' ? '🍽️ Food → Kitchen' : '🍹 Drinks → Bar'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Menu search */}
            <input value={menuSearch} onChange={e => setMenuSearch(e.target.value)} placeholder="Search menu items..."
              className="w-full bg-card border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />

            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {filteredMenu.map(item => (
                <button key={item.id} onClick={() => addItem(item)}
                  className="w-full flex items-center justify-between p-2.5 bg-card border border-border rounded hover:border-primary/40 transition-colors text-left">
                  <span className="text-foreground text-xs">{item.name}</span>
                  <span className="text-primary text-xs ml-2 flex-shrink-0">${item.price}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Order summary */}
          <div className="bg-card border border-border rounded-lg p-4 space-y-3">
            <h3 className="text-foreground text-sm">Order Summary</h3>
            {newOrder.items.length === 0 ? (
              <p className="text-muted-foreground text-xs text-center py-8">No items added yet</p>
            ) : (
              <div className="space-y-2">
                {newOrder.items.map(item => (
                  <div key={item.menuId} className="flex items-center gap-2">
                    <div className="flex-1">
                      <p className="text-foreground text-xs">{item.name}</p>
                      <p className="text-muted-foreground text-xs">${item.price} × {item.qty}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setNewOrder(p => ({ ...p, items: p.items.map(i => i.menuId === item.menuId ? { ...i, qty: Math.max(1, i.qty - 1) } : i) }))}
                        className="w-6 h-6 border border-border rounded text-muted-foreground hover:text-foreground flex items-center justify-center text-xs">-</button>
                      <span className="text-foreground text-xs w-4 text-center" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{item.qty}</span>
                      <button onClick={() => addItem({ id: item.menuId, name: item.name, price: item.price, description: '', category: '', available: true })}
                        className="w-6 h-6 border border-border rounded text-muted-foreground hover:text-foreground flex items-center justify-center text-xs">+</button>
                      <button onClick={() => removeItem(item.menuId)} className="w-6 h-6 text-red-400 hover:text-red-300 flex items-center justify-center"><X size={12} /></button>
                    </div>
                    <span className="text-primary text-xs w-14 text-right" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${(item.price * item.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
            <textarea value={newOrder.notes} onChange={e => setNewOrder(p => ({ ...p, notes: e.target.value }))}
              placeholder="Special instructions..." rows={2}
              className="w-full bg-background border border-border rounded text-xs px-3 py-2 text-foreground focus:outline-none resize-none" />
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="text-muted-foreground text-sm">Total</span>
              <span className="text-primary text-lg" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${total.toFixed(2)}</span>
            </div>
            <button onClick={handleSubmitOrder} className="w-full py-3 bg-primary text-primary-foreground rounded text-sm hover:opacity-90 flex items-center justify-center gap-2">
              <Send size={14} /> Send to {(newOrder.type === 'room_service' ? rsMenuType : newOrder.type) === 'drink' ? 'Bar' : 'Kitchen'}
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog open={cancelConfirm !== null} title="Cancel Order" message="Cancel this order? This cannot be undone." confirmLabel="Cancel Order" onConfirm={() => cancelOrder(cancelConfirm!)} onCancel={() => setCancelConfirm(null)} />
    </div>
  );
}
