import { useState } from 'react';
import { Package, Plus, AlertTriangle, TrendingDown, TrendingUp, Search } from 'lucide-react';
import { type InventoryItem } from '../../../data/mockData';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { SearchableSelect } from '../../ui/SearchableSelect';
import { toast } from 'sonner';

const CATEGORY_COLORS: Record<string, string> = {
  food: '#52B788', drinks: '#4A8FD4', cleaning: '#F59E0B', room_supplies: '#C5A84A',
  office: '#A855F7', laundry: '#06B6D4', equipment: '#EF4444', other: '#6B7280',
};

export function Inventory() {
  const { user } = useApp();
  const { inventory: items, setInventory: setItems, categories, units, suppliers, departments, addAuditEntry, dispatchAutoNotification } = useDB();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [tab, setTab] = useState<'list' | 'new' | 'movements'>('list');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [movements, setMovements] = useState([
    { id: 'm1', item: 'Tusker Lager 24-pack', type: 'stock_in', qty: 20, by: 'Sarah Wanjiku', date: '2026-06-10', notes: 'Monthly supply' },
    { id: 'm2', item: 'Basmati Rice 50kg', type: 'stock_out', qty: 5, by: 'Chef Ahmed', date: '2026-06-11', notes: 'Kitchen use' },
  ]);
  const [newItem, setNewItem] = useState({ name: '', category: '', unit: '', quantity: 0, min_quantity: 5, unit_price: 0, supplier: '', department: '' });

  // DB-driven options
  const categoryOptions = categories.map(c => ({ value: c.name.toLowerCase().replace(/\s+/g, '_'), label: c.name }));
  const unitOptions = units.map(u => ({ value: u.name, label: u.name, sublabel: u.abbreviation }));
  const supplierOptions = suppliers.map(s => ({ value: s.name, label: s.name, sublabel: s.category }));
  const departmentOptions = departments.map(d => ({ value: d.name, label: d.name, sublabel: d.head }));

  const categoryList = ['all', ...Array.from(new Set(items.map(i => i.category)))];
  const filtered = items.filter(i => {
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase()) || i.department.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'all' || i.category === category;
    return matchSearch && matchCat;
  });

  const lowStock = items.filter(i => i.quantity <= i.min_quantity);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const item: InventoryItem = { ...newItem, id: `inv-${Date.now()}`, last_restocked: new Date().toISOString().split('T')[0], category: newItem.category as any };
    setItems(prev => [item, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'INVENTORY_ITEM_ADDED', module: 'Inventory', target: newItem.name, new_value: `Qty: ${newItem.quantity} ${newItem.unit}` });
    // Check if low stock on creation
    if (item.quantity <= item.min_quantity) {
      dispatchAutoNotification({ type: 'low_stock', detail: `${item.name} added with low stock (${item.quantity} ${item.unit})` });
    }
    toast.success(`${newItem.name} added to inventory`);
    setMovements(prev => [{ id: `mv-${Date.now()}`, item: newItem.name, type: 'stock_in', qty: newItem.quantity, by: user?.name || '', date: new Date().toISOString().split('T')[0], notes: 'Initial stock' }, ...prev]);
    setTab('list');
    setNewItem({ name: '', category: '', unit: '', quantity: 0, min_quantity: 5, unit_price: 0, supplier: '', department: '' });
  };

  const adjustStock = (id: string, delta: number) => {
    const item = items.find(i => i.id === id);
    setItems(prev => prev.map(i => {
      if (i.id !== id) return i;
      const newQty = Math.max(0, i.quantity + delta);
      if (newQty <= i.min_quantity) {
        dispatchAutoNotification({ type: 'low_stock', detail: `${i.name} is low (${newQty} ${i.unit} remaining)` });
      }
      return { ...i, quantity: newQty };
    }));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: delta > 0 ? 'STOCK_IN' : 'STOCK_OUT', module: 'Inventory', target: item?.name || '', old_value: String(item?.quantity), new_value: String(Math.max(0, (item?.quantity || 0) + delta)) });
    if (item) setMovements(prev => [{ id: `mv-${Date.now()}`, item: item.name, type: delta > 0 ? 'stock_in' : 'stock_out', qty: Math.abs(delta), by: user?.name || '', date: new Date().toISOString().split('T')[0], notes: 'Manual adjustment' }, ...prev]);
    toast.success('Stock adjusted');
  };

  const deleteItem = (id: string) => {
    const item = items.find(i => i.id === id);
    setItems(prev => prev.filter(i => i.id !== id));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'INVENTORY_ITEM_DELETED', module: 'Inventory', target: item?.name || '' });
    toast.success('Item removed from inventory');
    setDeleteId(null);
  };

  const totalValue = items.reduce((s, i) => s + i.quantity * i.unit_price, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Inventory</h1>
          <p className="text-muted-foreground text-sm">Track all stock across every department</p>
        </div>
        <button onClick={() => setTab('new')} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Add Item
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Items', value: items.length, color: '#C5A84A' },
          { label: 'Low Stock', value: lowStock.length, color: '#EF4444' },
          { label: 'Total Value', value: `$${totalValue.toLocaleString()}`, color: '#52B788' },
          { label: 'Categories', value: new Set(items.map(i => i.category)).size, color: '#4A8FD4' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
            <p className="text-muted-foreground text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={14} className="text-yellow-500" />
            <span className="text-yellow-500 text-xs">{lowStock.length} item{lowStock.length > 1 ? 's' : ''} below minimum stock level</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {lowStock.map(i => (
              <span key={i.id} className="text-xs text-yellow-600 border border-yellow-500/30 px-2 py-0.5 rounded">{i.name} ({i.quantity} {i.unit})</span>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['list', 'movements', 'new'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {t === 'new' ? '+ Add Item' : t}
          </button>
        ))}
      </div>

      {tab === 'list' && (
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search items..."
                className="w-full bg-card border border-border rounded text-sm px-3 py-2 pl-8 text-foreground focus:outline-none" />
            </div>
            <select value={category} onChange={e => setCategory(e.target.value)}
              className="bg-card border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none capitalize">
              {categoryList.map(c => <option key={c} value={c} className="capitalize">{c === 'all' ? 'All Categories' : c.replace('_', ' ')}</option>)}
            </select>
          </div>

          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-border">
                <tr className="text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="text-left px-4 py-3">Item</th>
                  <th className="text-left px-4 py-3">Dept</th>
                  <th className="text-left px-4 py-3">Stock</th>
                  <th className="text-left px-4 py-3">Value</th>
                  <th className="text-left px-4 py-3 hidden md:table-cell">Supplier</th>
                  <th className="text-left px-4 py-3">Adjust</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className={`border-b border-border hover:bg-muted/50 transition-colors ${item.quantity <= item.min_quantity ? 'bg-yellow-500/5' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#6B7280' }} />
                        <div>
                          <p className="text-foreground text-xs">{item.name}</p>
                          <p className="text-muted-foreground text-[10px] capitalize">{item.category.replace('_', ' ')}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{item.department}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs ${item.quantity <= item.min_quantity ? 'text-yellow-500' : 'text-foreground'}`} style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                          {item.quantity}
                        </span>
                        <span className="text-muted-foreground text-[10px]">{item.unit}</span>
                        {item.quantity <= item.min_quantity && <AlertTriangle size={10} className="text-yellow-500" />}
                      </div>
                      <div className="w-20 bg-muted rounded-full h-1 mt-1">
                        <div className="h-1 rounded-full transition-all" style={{ width: `${Math.min(100, (item.quantity / (item.min_quantity * 3)) * 100)}%`, backgroundColor: item.quantity <= item.min_quantity ? '#EF4444' : '#52B788' }} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-primary">${(item.quantity * item.unit_price).toFixed(0)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">{item.supplier}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => adjustStock(item.id, -1)} className="w-6 h-6 border border-border rounded text-muted-foreground hover:text-red-400 flex items-center justify-center text-xs" title="Remove 1"><TrendingDown size={10} /></button>
                        <button onClick={() => adjustStock(item.id, 10)} className="w-6 h-6 border border-border rounded text-muted-foreground hover:text-emerald-500 flex items-center justify-center text-xs" title="Add 10"><TrendingUp size={10} /></button>
                        <button onClick={() => setDeleteId(item.id)} className="w-6 h-6 border border-red-500/20 rounded text-red-400/60 hover:text-red-400 flex items-center justify-center text-xs" title="Delete">×</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'movements' && (
        <div className="space-y-2">
          {movements.map(m => (
            <div key={m.id} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="text-foreground text-xs">{m.item}</p>
                <p className="text-muted-foreground text-xs">{m.by} · {m.date} · {m.notes}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm flex items-center gap-1 ${m.type === 'stock_in' ? 'text-emerald-500' : 'text-red-400'}`} style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  {m.type === 'stock_in' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {m.type === 'stock_in' ? '+' : '-'}{m.qty}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'new' && (
        <div className="max-w-lg">
          <form onSubmit={handleAddItem} className="bg-card border border-border rounded-lg p-6 space-y-4">
            <h3 className="text-foreground text-sm">Add Inventory Item</h3>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Item Name</label>
              <input required value={newItem.name} onChange={e => setNewItem(p => ({ ...p, name: e.target.value }))}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="e.g. Basmati Rice 50kg" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Category <span className="text-primary">*</span></label>
                <SearchableSelect options={categoryOptions} value={newItem.category} onChange={v => setNewItem(p => ({ ...p, category: v }))} placeholder="Select category..." required />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Unit <span className="text-primary">*</span></label>
                <SearchableSelect options={unitOptions} value={newItem.unit} onChange={v => setNewItem(p => ({ ...p, unit: v }))} placeholder="Select unit..." searchPlaceholder="kg, Bag, Bottle..." required />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Quantity</label>
                <input type="number" required value={newItem.quantity} onChange={e => setNewItem(p => ({ ...p, quantity: +e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Min Stock</label>
                <input type="number" required value={newItem.min_quantity} onChange={e => setNewItem(p => ({ ...p, min_quantity: +e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Unit Price ($)</label>
                <input type="number" step="0.01" required value={newItem.unit_price} onChange={e => setNewItem(p => ({ ...p, unit_price: +e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Supplier <span className="text-primary">*</span></label>
                <SearchableSelect options={supplierOptions} value={newItem.supplier} onChange={v => setNewItem(p => ({ ...p, supplier: v }))} placeholder="Select supplier..." searchPlaceholder="Search suppliers..." required />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Department <span className="text-primary">*</span></label>
                <SearchableSelect options={departmentOptions} value={newItem.department} onChange={v => setNewItem(p => ({ ...p, department: v }))} placeholder="Select department..." searchPlaceholder="Search departments..." required />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setTab('list')} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
              <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Add Item</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Remove this inventory item permanently?" onConfirm={() => deleteItem(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
