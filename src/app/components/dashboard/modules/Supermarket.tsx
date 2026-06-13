import { useState } from 'react';
import { ShoppingCart, Search, Plus, Minus, Printer, X, Barcode, Package } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { type SupermarketProduct } from '../../../data/mockData';
import { SUPERMARKET_PRODUCTS } from '../../../data/mockData';
import { toast } from 'sonner';

interface CartItem extends SupermarketProduct { qty: number }

export function Supermarket() {
  const { user } = useApp();
  const { supermarketProducts, setSupermarketProducts, transactions, setTransactions, addAuditEntry, inventory } = useDB();
  const [products, setProducts] = useState<SupermarketProduct[]>(() => supermarketProducts.length > 0 ? supermarketProducts : SUPERMARKET_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [tab, setTab] = useState<'pos' | 'products' | 'add'>('pos');
  const [receiptModal, setReceiptModal] = useState<{ items: CartItem[]; total: number; change: number; method: string } | null>(null);
  const [cashReceived, setCashReceived] = useState('');
  const [payMethod, setPayMethod] = useState('cash');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState({ barcode: '', name: '', category: '', price: 0, quantity: 0, unit: 'piece' });

  const syncProducts = (updated: SupermarketProduct[]) => {
    setProducts(updated);
    setSupermarketProducts(updated);
  };

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];
  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search);
    const matchCat = category === 'All' || p.category === category;
    return matchSearch && matchCat;
  });

  const addToCart = (product: SupermarketProduct) => {
    if (product.quantity === 0) { toast.error('Out of stock'); return; }
    setCart(prev => {
      const ex = prev.find(c => c.id === product.id);
      if (ex) {
        if (ex.qty >= product.quantity) { toast.error('Not enough stock'); return prev; }
        return prev.map(c => c.id === product.id ? { ...c, qty: c.qty + 1 } : c);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(c => c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c).filter(c => c.qty > 0));
  };

  const cartTotal = cart.reduce((s, c) => s + c.price * c.qty, 0);

  const handleBarcodeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.barcode === barcodeInput);
    if (product) { addToCart(product); setBarcodeInput(''); toast.success(`${product.name} added`); }
    else toast.error('Product not found — check barcode');
  };

  const handleCheckout = () => {
    if (cart.length === 0) { toast.error('Cart is empty'); return; }
    const change = payMethod === 'cash' ? Math.max(0, (parseFloat(cashReceived) || 0) - cartTotal) : 0;
    const updated = products.map(p => {
      const cartItem = cart.find(c => c.id === p.id);
      return cartItem ? { ...p, quantity: p.quantity - cartItem.qty } : p;
    });
    syncProducts(updated);

    const tx = {
      id: `tx-sm-${Date.now()}`, type: 'income' as const, category: 'Supermarket',
      description: `Supermarket sale — ${cart.length} item${cart.length > 1 ? 's' : ''}`,
      amount: cartTotal, currency: 'USD', payment_method: payMethod as any,
      reference: `SM-${Date.now().toString().slice(-6)}`, created_by: user?.name || '',
      created_at: new Date().toISOString().split('T')[0], department: 'Supermarket',
    };
    setTransactions(prev => [tx, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'SUPERMARKET_SALE', module: 'Supermarket', target: `${cart.length} items — $${cartTotal.toFixed(2)}`, new_value: cart.map(i => `${i.qty}× ${i.name}`).join(', ') });

    setReceiptModal({ items: [...cart], total: cartTotal, change, method: payMethod });
    setCart([]);
    setCashReceived('');
    toast.success('Checkout complete — receipt printed');
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const product: SupermarketProduct = { ...newProduct, id: `sp-${Date.now()}` };
    syncProducts([product, ...products]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'PRODUCT_ADDED', module: 'Supermarket', target: newProduct.name, new_value: `$${newProduct.price}, Qty: ${newProduct.quantity}` });
    toast.success(`${newProduct.name} added to supermarket`);
    setNewProduct({ barcode: '', name: '', category: '', price: 0, quantity: 0, unit: 'piece' });
    setTab('products');
  };

  const deleteProduct = (id: string) => {
    syncProducts(products.filter(p => p.id !== id));
    toast.success('Product removed');
    setDeleteId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Supermarket POS</h1>
          <p className="text-muted-foreground text-sm">Point of sale — scan, add items, checkout</p>
        </div>
        <div className="flex gap-2">
          {(['pos', 'products', 'add'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-3 py-1.5 border rounded text-xs capitalize transition-colors ${tab === t ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
              {t === 'pos' ? 'POS Terminal' : t === 'add' ? '+ Add Product' : 'Products'}
            </button>
          ))}
        </div>
      </div>

      {tab === 'pos' && (
        <div className="grid lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3 space-y-3">
            {/* Barcode scanner */}
            <form onSubmit={handleBarcodeSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Barcode size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input value={barcodeInput} onChange={e => setBarcodeInput(e.target.value)}
                  className="w-full bg-card border border-border rounded text-sm px-3 py-2 pl-8 text-foreground focus:outline-none"
                  placeholder="Scan barcode or enter manually..." />
              </div>
              <button type="submit" className="px-3 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Scan</button>
            </form>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  className="w-full bg-card border border-border rounded text-sm px-3 py-2 pl-8 text-foreground focus:outline-none" placeholder="Search products..." />
              </div>
              <select value={category} onChange={e => setCategory(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-2 text-foreground focus:outline-none">
                {categories.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-96 overflow-y-auto pr-1">
              {filtered.map(product => (
                <button key={product.id} onClick={() => addToCart(product)}
                  className={`bg-card border rounded-lg p-3 text-left hover:border-primary/40 transition-colors ${product.quantity === 0 ? 'opacity-40 cursor-not-allowed' : ''}`}>
                  <p className="text-foreground text-xs truncate">{product.name}</p>
                  <p className="text-muted-foreground text-[10px] mt-0.5">{product.category}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-primary text-sm">${product.price}</span>
                    <span className={`text-[10px] ${product.quantity < 10 ? 'text-yellow-500' : 'text-muted-foreground'}`}>{product.quantity} left</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 bg-card border border-border rounded-lg p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-foreground text-sm flex items-center gap-2"><ShoppingCart size={16} /> Cart ({cart.length})</h3>
              {cart.length > 0 && <button onClick={() => setCart([])} className="text-xs text-muted-foreground hover:text-red-400">Clear</button>}
            </div>
            <div className="flex-1 space-y-2 max-h-64 overflow-y-auto">
              {cart.length === 0 && <p className="text-muted-foreground text-xs text-center py-8">Add items to cart</p>}
              {cart.map(item => (
                <div key={item.id} className="flex items-center gap-2 py-1.5 border-b border-border">
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground text-xs truncate">{item.name}</p>
                    <p className="text-muted-foreground text-[10px]">${item.price} each</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 border border-border rounded text-xs text-muted-foreground hover:text-foreground flex items-center justify-center"><Minus size={10} /></button>
                    <span className="text-foreground text-xs w-5 text-center" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{item.qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 border border-border rounded text-xs text-muted-foreground hover:text-foreground flex items-center justify-center"><Plus size={10} /></button>
                    <button onClick={() => setCart(prev => prev.filter(c => c.id !== item.id))} className="w-6 h-6 text-red-400 hover:text-red-300 flex items-center justify-center"><X size={10} /></button>
                  </div>
                  <span className="text-primary text-xs w-14 text-right" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-sm">Total</span>
                <span className="text-primary text-xl" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {['cash', 'card', 'mobile_money'].map(m => (
                  <button key={m} onClick={() => setPayMethod(m)}
                    className={`py-1.5 border rounded text-xs capitalize transition-colors ${payMethod === m ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                    {m.replace('_', ' ')}
                  </button>
                ))}
              </div>
              {payMethod === 'cash' && (
                <div>
                  <input type="number" value={cashReceived} onChange={e => setCashReceived(e.target.value)}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Cash received ($)" />
                  {cashReceived && parseFloat(cashReceived) >= cartTotal && (
                    <p className="text-emerald-500 text-xs mt-1">Change: ${(parseFloat(cashReceived) - cartTotal).toFixed(2)}</p>
                  )}
                </div>
              )}
              <button onClick={handleCheckout} className="w-full py-3 bg-primary text-primary-foreground rounded text-sm hover:opacity-90 flex items-center justify-center gap-2">
                <Printer size={14} /> Checkout & Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr className="text-muted-foreground text-xs uppercase tracking-wider">
                <th className="text-left px-4 py-3">Product</th>
                <th className="text-left px-4 py-3 hidden sm:table-cell">Barcode</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-left px-4 py-3">Price</th>
                <th className="text-left px-4 py-3">Stock</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="border-b border-border hover:bg-muted/50">
                  <td className="px-4 py-3 text-xs text-foreground">{p.name}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{p.barcode}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{p.category}</td>
                  <td className="px-4 py-3 text-xs text-primary">${p.price}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${p.quantity < 10 ? 'bg-yellow-500/20 text-yellow-500' : 'bg-emerald-500/20 text-emerald-500'}`}>{p.quantity}</span></td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => setDeleteId(p.id)} className="w-7 h-7 border border-red-500/20 rounded flex items-center justify-center mx-auto text-red-400/60 hover:text-red-400"><X size={12} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'add' && (
        <div className="max-w-md">
          <form onSubmit={handleAddProduct} className="bg-card border border-border rounded-lg p-6 space-y-4">
            <h3 className="text-foreground text-sm">Add Product</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Barcode</label>
                <input value={newProduct.barcode} onChange={e => setNewProduct(p => ({ ...p, barcode: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="501234567890" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Category</label>
                <input required value={newProduct.category} onChange={e => setNewProduct(p => ({ ...p, category: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Beverages" />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Product Name</label>
              <input required value={newProduct.name} onChange={e => setNewProduct(p => ({ ...p, name: e.target.value }))}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Coca-Cola 500ml" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Price ($)</label>
                <input type="number" step="0.01" required value={newProduct.price || ''} onChange={e => setNewProduct(p => ({ ...p, price: +e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Quantity</label>
                <input type="number" required value={newProduct.quantity || ''} onChange={e => setNewProduct(p => ({ ...p, quantity: +e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Unit</label>
                <input value={newProduct.unit} onChange={e => setNewProduct(p => ({ ...p, unit: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="bottle" />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setTab('products')} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
              <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Add Product</button>
            </div>
          </form>
        </div>
      )}

      {/* Receipt modal */}
      {receiptModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-xs p-6 text-center space-y-3">
            <div className="border-b border-border pb-3">
              <p className="text-foreground text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>Grand Luxe Supermarket</p>
              <p className="text-muted-foreground text-xs">{new Date().toLocaleString()}</p>
            </div>
            <div className="text-left space-y-1">
              {receiptModal.items.map(item => (
                <div key={item.id} className="flex justify-between text-xs">
                  <span className="text-muted-foreground">{item.name} ×{item.qty}</span>
                  <span className="text-foreground">${(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3 space-y-1">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Total</span><span className="text-primary">${receiptModal.total.toFixed(2)}</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Method</span><span className="text-foreground capitalize">{receiptModal.method.replace('_', ' ')}</span></div>
              {receiptModal.change > 0 && <div className="flex justify-between text-xs"><span className="text-muted-foreground">Change</span><span className="text-emerald-500">${receiptModal.change.toFixed(2)}</span></div>}
            </div>
            <button onClick={() => setReceiptModal(null)} className="w-full py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Done</button>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Remove this product from the supermarket?" onConfirm={() => deleteProduct(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
