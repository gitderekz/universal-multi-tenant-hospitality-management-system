import { useState } from 'react';
import { ShoppingBag, Plus, CheckCircle, X, Truck, TrendingDown, TrendingUp, Package } from 'lucide-react';
import { useDB, type PurchaseOrder } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { SearchableSelect } from '../../ui/SearchableSelect';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

type POStatus = PurchaseOrder['status'];
const STATUS_COLORS: Record<POStatus, string> = {
  draft: '#6B7280', sent: '#4A8FD4', received: '#52B788', partial: '#F59E0B', cancelled: '#EF4444',
};

export function Procurement() {
  const { user } = useApp();
  const { purchaseOrders, setPurchaseOrders, suppliers, departments, inventory, setInventory, transactions, setTransactions, addAuditEntry, dispatchAutoNotification } = useDB();

  const [showNew, setShowNew] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | POStatus>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newPO, setNewPO] = useState({ supplier_id: '', expected_date: '', notes: '', department: '' });
  const [newItems, setNewItems] = useState<{ name: string; qty: number; unit: string; unit_price: number }[]>([{ name: '', qty: 1, unit: '', unit_price: 0 }]);

  const supplierOptions = suppliers.map(s => ({ value: s.id, label: s.name, sublabel: s.category }));
  const deptOptions = departments.map(d => ({ value: d.name, label: d.name }));

  // Item name suggestions from existing inventory
  const inventoryNames = Array.from(new Set(inventory.map(i => i.name)));
  const unitOptions = Array.from(new Set(inventory.map(i => i.unit))).map(u => ({ value: u, label: u }));

  const filteredOrders = purchaseOrders.filter(o => statusFilter === 'all' || o.status === statusFilter);
  const totalPOValue = purchaseOrders.reduce((s, o) => s + o.total, 0);
  const pendingPOs = purchaseOrders.filter(o => o.status === 'sent' || o.status === 'partial').length;
  const receivedValue = purchaseOrders.filter(o => o.status === 'received').reduce((s, o) => s + o.total, 0);

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    const supplier = suppliers.find(s => s.id === newPO.supplier_id);
    if (!supplier) { toast.error('Select a supplier'); return; }
    const validItems = newItems.filter(i => i.name && i.qty > 0);
    if (validItems.length === 0) { toast.error('Add at least one item'); return; }
    const total = validItems.reduce((s, i) => s + i.qty * i.unit_price, 0);
    const po: PurchaseOrder = {
      id: `po-${Date.now()}`, supplier_id: supplier.id, supplier_name: supplier.name,
      items: validItems, total, status: 'draft',
      requested_by: user?.name || '', created_at: new Date().toISOString().split('T')[0],
      expected_date: newPO.expected_date, notes: newPO.notes, department: newPO.department,
    };
    setPurchaseOrders(prev => [po, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'PURCHASE_ORDER_CREATED', module: 'Procurement', target: `${supplier.name} — $${total}`, new_value: validItems.map(i => `${i.qty}× ${i.name}`).join(', ') });
    toast.success(`Purchase order created — ${supplier.name}`);
    setShowNew(false);
    setNewPO({ supplier_id: '', expected_date: '', notes: '', department: '' });
    setNewItems([{ name: '', qty: 1, unit: '', unit_price: 0 }]);
  };

  const sendPO = (id: string) => {
    const po = purchaseOrders.find(o => o.id === id);
    setPurchaseOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'sent' as const } : o));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'PURCHASE_ORDER_SENT', module: 'Procurement', target: `${po?.supplier_name} — PO ${id.slice(-4).toUpperCase()}` });
    toast.success('Purchase order sent to supplier');
  };

  const receiveGoods = (id: string) => {
    const po = purchaseOrders.find(o => o.id === id);
    if (!po) return;
    setPurchaseOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'received' as const, received_at: new Date().toISOString().split('T')[0] } : o));

    // ── Single source of truth: update Inventory quantities ──
    po.items.forEach(item => {
      setInventory(prev => {
        const existing = prev.find(i => i.name.toLowerCase() === item.name.toLowerCase());
        if (existing) {
          return prev.map(i => i.id === existing.id ? { ...i, quantity: i.quantity + item.qty, last_restocked: new Date().toISOString().split('T')[0] } : i);
        }
        // Auto-create inventory item if it doesn't exist yet
        const newInvItem = {
          id: `inv-po-${Date.now()}-${item.name.slice(0, 4)}`,
          name: item.name, category: 'other' as const, unit: item.unit,
          quantity: item.qty, min_quantity: Math.ceil(item.qty * 0.2),
          unit_price: item.unit_price, supplier: po.supplier_name,
          department: po.department, last_restocked: new Date().toISOString().split('T')[0],
        };
        return [...prev, newInvItem];
      });
    });

    // Log as stock_in movement
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'GOODS_RECEIVED', module: 'Procurement', target: `${po.supplier_name} — PO-${id.slice(-4).toUpperCase()}`, new_value: po.items.map(i => `+${i.qty} ${i.name}`).join(', ') });

    // Record transaction
    const tx = {
      id: `tx-po-${Date.now()}`, type: 'expense' as const, category: 'Procurement',
      description: `Goods received — ${po.supplier_name} (PO-${id.slice(-4).toUpperCase()})`,
      amount: po.total, currency: 'USD', payment_method: 'bank_transfer' as const,
      reference: `PO-${id.slice(-4).toUpperCase()}`, created_by: user?.name || '',
      created_at: new Date().toISOString().split('T')[0], department: po.department,
    };
    setTransactions(prev => [tx, ...prev]);
    toast.success('Goods received — inventory and ledger updated automatically');
  };

  const cancelPO = (id: string) => {
    setPurchaseOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'cancelled' as const } : o));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'PURCHASE_ORDER_CANCELLED', module: 'Procurement', target: `PO-${id.slice(-4).toUpperCase()}` });
    toast.info('Purchase order cancelled');
  };

  const deletePO = (id: string) => {
    setPurchaseOrders(prev => prev.filter(o => o.id !== id));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'PURCHASE_ORDER_DELETED', module: 'Procurement', target: `PO-${id.slice(-4).toUpperCase()}` });
    toast.success('Purchase order deleted');
    setDeleteId(null);
  };

  const addItemRow = () => setNewItems(prev => [...prev, { name: '', qty: 1, unit: '', unit_price: 0 }]);
  const removeItemRow = (i: number) => setNewItems(prev => prev.filter((_, idx) => idx !== i));
  const newTotal = newItems.reduce((s, i) => s + i.qty * i.unit_price, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Procurement</h1>
          <p className="text-muted-foreground text-sm">Purchase orders → goods receiving → inventory auto-update (single source of truth)</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> New Purchase Order
        </button>
      </div>

      {/* Flow diagram */}
      <div className="bg-card border border-border rounded-lg p-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1"><Package size={12} className="text-primary" /> Create PO (Draft)</span>
          <span>→</span>
          <span className="flex items-center gap-1"><Truck size={12} className="text-blue-400" /> Send to Supplier</span>
          <span>→</span>
          <span className="flex items-center gap-1"><CheckCircle size={12} className="text-emerald-500" /> Receive Goods</span>
          <span>→</span>
          <span className="flex items-center gap-1 text-primary"><TrendingUp size={12} /> Inventory Auto-Updated</span>
          <span>+</span>
          <span className="flex items-center gap-1 text-primary"><TrendingDown size={12} /> Expense Recorded in Ledger</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total POs', value: purchaseOrders.length, color: '#C5A84A' },
          { label: 'Awaiting Delivery', value: pendingPOs, color: '#F59E0B' },
          { label: 'PO Value Total', value: `$${totalPOValue.toLocaleString()}`, color: '#4A8FD4' },
          { label: 'Received Value', value: `$${receivedValue.toLocaleString()}`, color: '#52B788' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
            <p className="text-muted-foreground text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-1">
        {(['all', 'draft', 'sent', 'received', 'partial', 'cancelled'] as const).map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 border rounded text-xs capitalize transition-colors ${statusFilter === s ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
            {s} {s !== 'all' && `(${purchaseOrders.filter(o => o.status === s).length})`}
          </button>
        ))}
      </div>

      {/* PO list */}
      <div className="space-y-3">
        {filteredOrders.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            <ShoppingBag size={32} className="mx-auto mb-2 opacity-30" />
            No purchase orders in this filter
          </div>
        )}
        {filteredOrders.map(po => (
          <div key={po.id} className="bg-card border border-border rounded-lg p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-foreground text-sm font-mono">PO-{po.id.slice(-4).toUpperCase()}</span>
                  <span className="text-foreground text-sm">· {po.supplier_name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: STATUS_COLORS[po.status], backgroundColor: `${STATUS_COLORS[po.status]}20` }}>{po.status}</span>
                  {po.department && <span className="text-xs text-muted-foreground border border-border px-1.5 py-0.5 rounded">{po.department}</span>}
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <span>By: {po.requested_by}</span>
                  <span>Created: {po.created_at}</span>
                  <span>Expected: {po.expected_date || 'N/A'}</span>
                  {po.received_at && <span className="text-emerald-500">Received: {po.received_at}</span>}
                  <span className="text-primary">Total: ${po.total.toLocaleString()}</span>
                </div>
                {po.notes && <p className="text-muted-foreground text-xs mt-1 italic">"{po.notes}"</p>}
              </div>
              <div className="flex gap-2 flex-shrink-0 flex-wrap">
                {po.status === 'draft' && (
                  <button onClick={() => sendPO(po.id)} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
                    <Truck size={12} /> Send to Supplier
                  </button>
                )}
                {(po.status === 'sent' || po.status === 'partial') && (
                  <button onClick={() => receiveGoods(po.id)} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700">
                    <CheckCircle size={12} /> Receive Goods
                  </button>
                )}
                {(po.status === 'draft' || po.status === 'sent') && (
                  <button onClick={() => cancelPO(po.id)} className="px-2 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground">Cancel</button>
                )}
                {(po.status === 'cancelled' || po.status === 'received') && (
                  <button onClick={() => setDeleteId(po.id)} className="px-2 py-1.5 border border-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/10"><X size={12} /></button>
                )}
              </div>
            </div>
            <div className="border-t border-border pt-2 space-y-1">
              {po.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{item.qty} {item.unit} × {item.name}</span>
                  <span className="text-foreground">${(item.qty * item.unit_price).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* New PO Modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>New Purchase Order</h2>
            <form onSubmit={handleCreatePO} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Supplier *</label>
                  <SearchableSelect options={supplierOptions} value={newPO.supplier_id} onChange={v => setNewPO(p => ({ ...p, supplier_id: v }))} placeholder="Select supplier..." required />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Department</label>
                  <SearchableSelect options={deptOptions} value={newPO.department} onChange={v => setNewPO(p => ({ ...p, department: v }))} placeholder="Select department..." />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Expected Delivery Date</label>
                  <input type="date" required value={newPO.expected_date} onChange={e => setNewPO(p => ({ ...p, expected_date: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Notes</label>
                  <input value={newPO.notes} onChange={e => setNewPO(p => ({ ...p, notes: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Special instructions..." />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs text-muted-foreground">Order Items *</label>
                  <button type="button" onClick={addItemRow} className="text-xs text-primary hover:underline">+ Add Row</button>
                </div>
                <div className="space-y-2">
                  <div className="grid grid-cols-5 gap-2 text-xs text-muted-foreground px-1">
                    <span className="col-span-2">Item Name</span><span>Qty</span><span>Unit</span><span>Unit Price ($)</span>
                  </div>
                  {newItems.map((item, i) => (
                    <div key={i} className="grid grid-cols-5 gap-2 items-center">
                      <input list="inv-names" value={item.name} onChange={e => setNewItems(prev => prev.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x))}
                        className="col-span-2 bg-background border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" placeholder="Item name" />
                      <datalist id="inv-names">{inventoryNames.map(n => <option key={n} value={n} />)}</datalist>
                      <input type="number" min="1" value={item.qty || ''} onChange={e => setNewItems(prev => prev.map((x, idx) => idx === i ? { ...x, qty: +e.target.value } : x))}
                        className="bg-background border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" placeholder="Qty" />
                      <input value={item.unit} list="unit-names" onChange={e => setNewItems(prev => prev.map((x, idx) => idx === i ? { ...x, unit: e.target.value } : x))}
                        className="bg-background border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" placeholder="Unit" />
                      <datalist id="unit-names">{unitOptions.map(u => <option key={u.value} value={u.value} />)}</datalist>
                      <div className="flex gap-1">
                        <input type="number" step="0.01" value={item.unit_price || ''} onChange={e => setNewItems(prev => prev.map((x, idx) => idx === i ? { ...x, unit_price: +e.target.value } : x))}
                          className="flex-1 bg-background border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" placeholder="0.00" />
                        {newItems.length > 1 && <button type="button" onClick={() => removeItemRow(i)} className="text-red-400 hover:text-red-300 px-1"><X size={12} /></button>}
                      </div>
                    </div>
                  ))}
                </div>
                {newTotal > 0 && (
                  <div className="mt-2 flex justify-between text-xs">
                    <span className="text-muted-foreground">{newItems.filter(i => i.name).length} items</span>
                    <span className="text-primary">Total: <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>${newTotal.toFixed(2)}</span></span>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Create PO (Draft)</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Delete this purchase order permanently?" onConfirm={() => deletePO(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
