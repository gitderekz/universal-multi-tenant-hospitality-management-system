import { useState, useEffect } from 'react';
import { Clock, ChefHat, CheckCircle, AlertCircle, Flame } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { toast } from 'sonner';

export function Kitchen() {
  const { user } = useApp();
  const { orders, setOrders, addAuditEntry, dispatchAutoNotification } = useDB();
  const [filter, setFilter] = useState<'all' | 'pending' | 'preparing' | 'ready'>('all');
  const [elapsed, setElapsed] = useState<Record<string, number>>({});

  const kitchenOrders = orders.filter(o => o.type === 'food' || o.type === 'room_service');

  // Live elapsed time counter
  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(() => {
        const next: Record<string, number> = {};
        kitchenOrders.filter(o => o.status === 'pending' || o.status === 'preparing').forEach(o => {
          next[o.id] = Math.floor((Date.now() - new Date(o.created_at).getTime()) / 60000);
        });
        return next;
      });
    }, 15000);
    return () => clearInterval(id);
  }, [orders]);

  const startPreparing = (orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'preparing' as const, updated_at: new Date().toISOString() } : o));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ORDER_PREPARING', module: 'Kitchen', target: `Order ${orderId}`, old_value: 'pending', new_value: 'preparing' });
    toast.info('Order is now being prepared');
  };

  const markReady = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'ready' as const, updated_at: new Date().toISOString() } : o));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ORDER_READY', module: 'Kitchen', target: `Order ${orderId}`, old_value: 'preparing', new_value: 'ready' });
    dispatchAutoNotification({ type: 'order_ready', detail: `Kitchen: Order ready for ${order?.type === 'room_service' ? 'Room ' + order?.room_number : 'Table ' + order?.table_number}` });
    toast.success('Order marked ready for pickup');
  };

  const filtered = kitchenOrders.filter(o => {
    if (o.status === 'delivered' || o.status === 'cancelled') return false;
    return filter === 'all' || o.status === filter;
  });

  const pendingCount = kitchenOrders.filter(o => o.status === 'pending').length;
  const preparingCount = kitchenOrders.filter(o => o.status === 'preparing').length;
  const readyCount = kitchenOrders.filter(o => o.status === 'ready').length;

  const getUrgencyColor = (mins: number) => {
    if (mins >= 20) return 'text-red-400';
    if (mins >= 10) return 'text-yellow-500';
    return 'text-emerald-500';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Kitchen</h1>
          <p className="text-muted-foreground text-sm">Real-time food order queue — cook dashboard</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-emerald-500">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live queue active
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Pending', count: pendingCount, color: '#F59E0B', icon: AlertCircle },
          { label: 'Preparing', count: preparingCount, color: '#4A8FD4', icon: Flame },
          { label: 'Ready', count: readyCount, color: '#52B788', icon: CheckCircle },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-4 text-center">
            <s.icon size={20} className="mx-auto mb-2" style={{ color: s.color }} />
            <p className="text-2xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.count}</p>
            <p className="text-muted-foreground text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['all', 'pending', 'preparing', 'ready'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-12 text-muted-foreground text-sm">
            <ChefHat size={32} className="mx-auto mb-2 opacity-30" />
            No orders in this category
          </div>
        )}
        {filtered.map(order => {
          const mins = elapsed[order.id] ?? Math.floor((Date.now() - new Date(order.created_at).getTime()) / 60000);
          // Preparation timer: how long since "preparing" started
          const prepMins = order.status === 'preparing' ? Math.max(0, mins - 2) : 0;
          const assignedCook = (order as any).assigned_cook || '';
          return (
            <div key={order.id} className={`bg-card rounded-lg p-4 space-y-3 border ${order.status === 'pending' ? 'border-yellow-500/40' : order.status === 'preparing' ? 'border-blue-500/40' : 'border-emerald-500/40'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-foreground text-sm">
                    {order.type === 'room_service' ? `🛎️ Room ${order.room_number}` : `Table ${order.table_number}`}
                  </p>
                  <p className="text-muted-foreground text-xs">#{order.id.slice(-6)}</p>
                  {assignedCook && <p className="text-xs text-primary">👨‍🍳 {assignedCook}</p>}
                </div>
                <div className="text-right">
                  <div className={`flex items-center gap-1 text-xs ${getUrgencyColor(mins)}`}>
                    <Clock size={11} />
                    <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{mins}m waiting</span>
                  </div>
                  {order.status === 'preparing' && (
                    <div className="text-xs text-blue-400" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                      ⏱ {prepMins}m in prep
                    </div>
                  )}
                  <span className={`text-xs capitalize ${order.status === 'pending' ? 'text-yellow-500' : order.status === 'preparing' ? 'text-blue-400' : 'text-emerald-500'}`}>{order.status}</span>
                </div>
              </div>

              {/* Cook assignment */}
              {order.status === 'pending' && !assignedCook && (
                <select defaultValue="" onChange={e => { if (e.target.value) { setOrders(prev => prev.map(o => o.id === order.id ? { ...o, assigned_cook: e.target.value } as any : o)); toast.success(`Assigned to ${e.target.value}`); } }}
                  className="w-full bg-muted border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none">
                  <option value="">Assign to cook...</option>
                  {['Chef Ahmed', 'Cook Maria', 'Cook James', 'Chef Fatuma'].map(c => <option key={c}>{c}</option>)}
                </select>
              )}

              {/* Prep timer bar for "preparing" orders */}
              {order.status === 'preparing' && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Prep time</span>
                    <span className={prepMins > 20 ? 'text-red-400' : 'text-muted-foreground'}>{prepMins}m / ~25m target</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1">
                    <div className="h-1 rounded-full transition-all" style={{ width: `${Math.min(100, (prepMins / 25) * 100)}%`, backgroundColor: prepMins > 20 ? '#EF4444' : '#4A8FD4' }} />
                  </div>
                </div>
              )}

              <div className="space-y-1.5 border-t border-border pt-2">
                {order.items.map(item => (
                  <div key={item.id} className="flex items-start justify-between text-xs">
                    <div>
                      <span className="text-foreground">{item.quantity}× {item.name}</span>
                      {item.notes && <p className="text-muted-foreground text-[10px] mt-0.5 italic">"{item.notes}"</p>}
                    </div>
                  </div>
                ))}
                {order.notes && <p className="text-muted-foreground text-xs italic border-t border-border pt-1.5">Note: {order.notes}</p>}
              </div>
              <div className="pt-1">
                {order.status === 'pending' && (
                  <button onClick={() => startPreparing(order.id)} className="w-full py-2 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 flex items-center justify-center gap-1">
                    <Flame size={12} /> Start Preparing
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button onClick={() => markReady(order.id)} className="w-full py-2 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700 flex items-center justify-center gap-1">
                    <CheckCircle size={12} /> Mark Ready
                  </button>
                )}
                {order.status === 'ready' && (
                  <div className="w-full py-2 text-center text-emerald-500 text-xs border border-emerald-500/30 rounded">
                    ✓ Waiting for waiter pickup
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
