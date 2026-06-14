import { useState, useEffect } from 'react';
import { Wine, CheckCircle, Truck, Plus, X } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { toast } from 'sonner';

export function Bar() {
  const { user } = useApp();
  const { orders, setOrders, menuItems, tables, addAuditEntry, dispatchAutoNotification } = useDB();
  const [showAdd, setShowAdd] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newItems, setNewItems] = useState<{ id: string; name: string; price: number; qty: number }[]>([]);

  const barOrders = orders.filter(o => o.type === 'drink');

  useEffect(() => {
    const id = setInterval(() => {
      setOrders(prev => prev.map(o => {
        if (o.type !== 'drink') return o;
        if (o.status === 'pending' && Math.random() > 0.9) return { ...o, status: 'preparing' as const };
        if (o.status === 'preparing' && Math.random() > 0.93) {
          dispatchAutoNotification({ type: 'order_ready', detail: `Bar: Drinks ready for Table ${o.table_number || o.room_number}` });
          return { ...o, status: 'ready' as const };
        }
        return o;
      }));
    }, 8000);
    return () => clearInterval(id);
  }, []);

  const markReady = (id: string) => {
    const order = orders.find(o => o.id === id);
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'ready' as const } : o));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ORDER_READY', module: 'Bar', target: `Drink order — Table ${order?.table_number}`, old_value: 'preparing', new_value: 'ready' });
    dispatchAutoNotification({ type: 'order_ready', detail: `Bar: Drinks ready for Table ${order?.table_number || order?.room_number}` });
    toast.success('Drinks marked as ready');
  };

  const markDelivered = (id: string) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'delivered' as const } : o));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ORDER_DELIVERED', module: 'Bar', target: `Order ${id}` });
    toast.success('Drinks delivered');
  };

  const addDrinkItem = (item: typeof menuItems.drinks[0]) => {
    setNewItems(prev => {
      const ex = prev.find(i => i.id === item.id);
      if (ex) return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { id: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  };

  const submitOrder = () => {
    if (!newTableNumber || newItems.length === 0) { toast.error('Select a table and add items'); return; }
    const total = newItems.reduce((s, i) => s + i.price * i.qty, 0);
    const order = {
      id: `bar-${Date.now()}`, type: 'drink' as const,
      table_number: newTableNumber,
      items: newItems.map((i, idx) => ({ id: `bi-${idx}`, name: i.name, quantity: i.qty, price: i.price })),
      total, status: 'pending' as const,
      waiter_id: user?.id || 'u7', waiter_name: user?.name || 'Bartender',
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    };
    setOrders(prev => [order, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'DRINK_ORDER_CREATED', module: 'Bar', target: `Table ${newTableNumber}`, new_value: newItems.map(i => `${i.qty}× ${i.name}`).join(', ') });
    dispatchAutoNotification({ type: 'drink_order_created', detail: `Bar drink order for Table ${newTableNumber}` });
    setShowAdd(false);
    setNewTableNumber('');
    setNewItems([]);
    toast.success('Drink order added to queue');
  };

  const statusColor: Record<string, string> = { pending: '#F59E0B', preparing: '#4A8FD4', ready: '#52B788', delivered: '#6B7280' };
  const activeOrders = barOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const deliveredOrders = barOrders.filter(o => o.status === 'delivered').slice(0, 3);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Bar</h1>
          <p className="text-muted-foreground text-sm">Drinks queue — process and dispatch orders</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Add Order
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {['pending', 'preparing', 'ready', 'delivered'].map(s => (
          <div key={s} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-lg" style={{ color: statusColor[s] || '#6B7280', fontFamily: "'JetBrains Mono', monospace" }}>{barOrders.filter(o => o.status === s).length}</p>
            <p className="text-muted-foreground text-xs capitalize">{s}</p>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {activeOrders.map(order => (
          <div key={order.id} className={`bg-card border rounded-lg p-4 space-y-3 ${order.status === 'ready' ? 'border-emerald-500/40' : order.status === 'preparing' ? 'border-blue-500/40' : 'border-yellow-500/30'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-foreground text-sm">Table {order.table_number || order.room_number}</p>
                <p className="text-muted-foreground text-xs">{new Date(order.created_at).toLocaleTimeString()}</p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: statusColor[order.status], backgroundColor: `${statusColor[order.status]}20` }}>{order.status}</span>
            </div>
            <div className="space-y-1">
              {order.items.map(item => (
                <div key={item.id} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{item.quantity}× {item.name}</span>
                  <span className="text-primary">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-border pt-1 flex justify-between text-xs">
                <span className="text-muted-foreground">Total</span>
                <span className="text-primary" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${order.total.toFixed(2)}</span>
              </div>
            </div>
            <div className="space-y-2">
              {order.status === 'pending' && (
                <button onClick={() => {
                  setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'preparing' as const } : o));
                  toast.info('Processing...');
                }} className="w-full py-2 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 flex items-center justify-center gap-1">
                  <Wine size={12} /> Start Preparing
                </button>
              )}
              {order.status === 'preparing' && (
                <button onClick={() => markReady(order.id)} className="w-full py-2 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700 flex items-center justify-center gap-1">
                  <CheckCircle size={12} /> Mark Ready
                </button>
              )}
              {order.status === 'ready' && (
                <button onClick={() => markDelivered(order.id)} className="w-full py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90 flex items-center justify-center gap-1">
                  <Truck size={12} /> Mark Delivered
                </button>
              )}
            </div>
          </div>
        ))}
        {activeOrders.length === 0 && (
          <div className="col-span-3 text-center py-12 text-muted-foreground text-sm">
            <Wine size={32} className="mx-auto mb-2 opacity-30" /> Bar queue is empty
          </div>
        )}
      </div>

      {deliveredOrders.length > 0 && (
        <div>
          <h3 className="text-muted-foreground text-xs uppercase tracking-wider mb-2">Recently Delivered</h3>
          <div className="space-y-2">
            {deliveredOrders.map(order => (
              <div key={order.id} className="flex items-center justify-between bg-card border border-border rounded px-4 py-2">
                <span className="text-muted-foreground text-xs">Table {order.table_number} — {order.items.map(i => i.name).join(', ')}</span>
                <span className="text-emerald-500 text-xs flex items-center gap-1"><CheckCircle size={10} /> Delivered</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-foreground text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>New Bar Order</h2>
              <button onClick={() => setShowAdd(false)} className="text-muted-foreground hover:text-foreground"><X size={16} /></button>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Table Number</label>
              <select value={newTableNumber} onChange={e => setNewTableNumber(e.target.value)}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                <option value="">-- Select table --</option>
                {tables.map(t => <option key={t.id} value={t.number}>Table {t.number} ({t.section})</option>)}
              </select>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2">Select Drinks</p>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {menuItems.drinks.map(item => (
                  <button key={item.id} onClick={() => addDrinkItem(item)}
                    className="w-full flex items-center justify-between p-2 border border-border rounded hover:border-primary/40 transition-colors text-left">
                    <span className="text-foreground text-xs">{item.name}</span>
                    <div className="flex items-center gap-2">
                      {newItems.find(i => i.id === item.id) && <span className="text-primary text-xs">{newItems.find(i => i.id === item.id)?.qty}×</span>}
                      <span className="text-muted-foreground text-xs">${item.price}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            {newItems.length > 0 && (
              <div className="bg-muted rounded p-2 text-xs">
                <p className="text-muted-foreground mb-1">Selected: {newItems.map(i => `${i.qty}× ${i.name}`).join(', ')}</p>
                <p className="text-primary">Total: ${newItems.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)}</p>
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={() => { setShowAdd(false); setNewItems([]); }} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
              <button onClick={submitOrder} className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Add to Queue</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
