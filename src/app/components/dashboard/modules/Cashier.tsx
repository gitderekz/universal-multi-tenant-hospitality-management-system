import { useState } from 'react';
import { Printer, CreditCard, Banknote, Smartphone, Search, CheckCircle } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { type Transaction } from '../../../data/mockData';
import { toast } from 'sonner';

type PayMethod = 'cash' | 'card' | 'mobile_money' | 'bank_transfer';
const PAY_ICONS: Record<PayMethod, React.ElementType> = { cash: Banknote, card: CreditCard, mobile_money: Smartphone, bank_transfer: CreditCard };

export function Cashier() {
  const { user } = useApp();
  const { bookings, setBookings, transactions, setTransactions, addAuditEntry, dispatchAutoNotification } = useDB();

  const [search, setSearch] = useState('');
  const [payModal, setPayModal] = useState<{ bookingId: string; guestName: string; roomNumber: string; amount: number } | null>(null);
  const [payMethod, setPayMethod] = useState<PayMethod>('cash');
  const [cashReceived, setCashReceived] = useState('');
  const [tab, setTab] = useState<'pending' | 'transactions'>('pending');
  const [txFilter, setTxFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const pendingBookings = bookings.filter(b =>
    (b.payment_status === 'pending' || b.payment_status === 'partial') &&
    (b.guest_name.toLowerCase().includes(search.toLowerCase()) || b.room_number.includes(search))
  );

  const filteredTx = transactions.filter(tx => {
    const matchType = txFilter === 'all' || tx.type === txFilter;
    const matchFrom = !dateFrom || tx.created_at >= dateFrom;
    const matchTo = !dateTo || tx.created_at <= dateTo;
    return matchType && matchFrom && matchTo;
  });

  const todayTotal = transactions.filter(t => t.type === 'income' && t.created_at === new Date().toISOString().split('T')[0]).reduce((s, t) => s + t.amount, 0);
  const totalTodayTx = transactions.filter(t => t.created_at === new Date().toISOString().split('T')[0]).length;

  const handlePayment = () => {
    if (!payModal) return;
    const booking = bookings.find(b => b.id === payModal.bookingId);
    setBookings(prev => prev.map(b => b.id === payModal.bookingId ? { ...b, payment_status: 'paid' as const, payment_method: payMethod } : b));

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'income',
      category: 'Room Revenue',
      description: `Payment — ${payModal.guestName} (Room ${payModal.roomNumber})`,
      amount: payModal.amount,
      currency: 'USD',
      payment_method: payMethod,
      reference: `RCP-${Date.now().toString().slice(-6)}`,
      created_by: user?.name || '',
      created_at: new Date().toISOString().split('T')[0],
      department: 'Rooms',
    };
    setTransactions(prev => [tx, ...prev]);

    addAuditEntry({
      user: user?.name || '', user_id: user?.id || '', role: user?.role || '',
      action: 'PAYMENT_RECEIVED', module: 'Cashier',
      target: `${payModal.guestName} — Room ${payModal.roomNumber}`,
      old_value: 'pending', new_value: `paid $${payModal.amount} via ${payMethod}`,
    });
    dispatchAutoNotification({ type: 'payment_received', detail: `$${payModal.amount} received from ${payModal.guestName} (Room ${payModal.roomNumber})` });

    if (payMethod === 'cash' && cashReceived) {
      const change = parseFloat(cashReceived) - payModal.amount;
      if (change > 0) toast.success(`Payment received — Change: $${change.toFixed(2)}`);
      else toast.success('Payment received — receipt printed');
    } else {
      toast.success(`$${payModal.amount} payment confirmed via ${payMethod.replace('_', ' ')}`);
    }
    setPayModal(null);
    setCashReceived('');
  };

  const printReceipt = (guestName: string, roomNumber: string, amount: number) => {
    toast.info(`Receipt printed for ${guestName} — Room ${roomNumber} — $${amount}`);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'RECEIPT_PRINTED', module: 'Cashier', target: `${guestName} — Room ${roomNumber}` });
  };

  const exportCSV = () => {
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Method', 'Reference'];
    const rows = filteredTx.map(t => [t.created_at, t.description, t.category, t.type, t.amount, t.payment_method, t.reference]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success('Transactions exported to CSV');
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'REPORT_EXPORTED', module: 'Cashier', target: 'Transaction CSV export' });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Cashier</h1>
          <p className="text-muted-foreground text-sm">Process payments and print receipts</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-card border border-border rounded-lg px-4 py-2 text-center">
            <p className="text-primary text-lg" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${todayTotal.toLocaleString()}</p>
            <p className="text-muted-foreground text-xs">Today's Collections</p>
          </div>
          <div className="bg-card border border-border rounded-lg px-4 py-2 text-center">
            <p className="text-foreground text-lg" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{totalTodayTx}</p>
            <p className="text-muted-foreground text-xs">Transactions</p>
          </div>
        </div>
      </div>

      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['pending', 'transactions'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {t === 'pending' ? `Pending (${pendingBookings.length})` : 'Transaction Log'}
          </button>
        ))}
      </div>

      {tab === 'pending' && (
        <div className="space-y-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search guest or room..."
              className="w-full bg-card border border-border rounded text-sm px-3 py-2 pl-8 text-foreground focus:outline-none focus:border-primary/50" />
          </div>
          {pendingBookings.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">No pending payments</div>
          ) : pendingBookings.map(b => (
            <div key={b.id} className="bg-card border border-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-foreground text-sm">{b.guest_name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${b.payment_status === 'partial' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-red-500/20 text-red-400'}`}>{b.payment_status}</span>
                </div>
                <p className="text-muted-foreground text-xs">Room {b.room_number} · {b.check_in} → {b.check_out} · {b.nights} nights</p>
                <p className="text-primary text-xs">Amount Due: <span className="text-base" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${b.amount.toLocaleString()}</span></p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => printReceipt(b.guest_name, b.room_number, b.amount)} className="flex items-center gap-1 px-3 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground">
                  <Printer size={12} /> Print
                </button>
                <button onClick={() => { setPayModal({ bookingId: b.id, guestName: b.guest_name, roomNumber: b.room_number, amount: b.amount }); setPayMethod('cash'); setCashReceived(''); }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
                  <CreditCard size={12} /> Collect Payment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'transactions' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex gap-0 border border-border rounded overflow-hidden">
              {(['all', 'income', 'expense'] as const).map(f => (
                <button key={f} onClick={() => setTxFilter(f)}
                  className={`px-3 py-1.5 text-xs capitalize transition-colors ${txFilter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>{f}</button>
              ))}
            </div>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" />
            <span className="text-muted-foreground text-xs">to</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" />
            <button onClick={exportCSV} className="flex items-center gap-1 px-3 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground ml-auto">
              ↓ Export CSV
            </button>
          </div>
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-border">
                <tr className="text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="text-left px-4 py-3">Description</th>
                  <th className="text-left px-4 py-3 hidden sm:table-cell">Method</th>
                  <th className="text-left px-4 py-3 hidden sm:table-cell">Ref</th>
                  <th className="text-left px-4 py-3">Amount</th>
                  <th className="text-left px-4 py-3 hidden md:table-cell">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredTx.map(tx => (
                  <tr key={tx.id} className="border-b border-border hover:bg-muted/50">
                    <td className="px-4 py-3"><p className="text-foreground text-xs">{tx.description}</p><p className="text-muted-foreground text-[10px]">{tx.category}</p></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell capitalize">{tx.payment_method.replace('_', ' ')}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{tx.reference}</td>
                    <td className="px-4 py-3">
                      <span className={`text-sm ${tx.type === 'income' ? 'text-emerald-500' : 'text-red-400'}`} style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                        {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">{tx.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {payModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-sm p-6 space-y-4">
            <h2 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Collect Payment</h2>
            <div className="bg-muted rounded p-3 space-y-1 text-xs">
              <p className="text-muted-foreground">Guest: <span className="text-foreground">{payModal.guestName}</span></p>
              <p className="text-muted-foreground">Room: <span className="text-foreground">{payModal.roomNumber}</span></p>
              <p className="text-muted-foreground">Amount Due: <span className="text-primary text-base" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${payModal.amount}</span></p>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-2">Payment Method</label>
              <div className="grid grid-cols-2 gap-2">
                {(['cash', 'card', 'mobile_money', 'bank_transfer'] as PayMethod[]).map(m => {
                  const Icon = PAY_ICONS[m];
                  return (
                    <button key={m} onClick={() => setPayMethod(m)}
                      className={`flex items-center gap-2 p-2.5 border rounded text-xs transition-colors ${payMethod === m ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      <Icon size={14} /> <span className="capitalize">{m.replace('_', ' ')}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {payMethod === 'cash' && (
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Cash Received ($)</label>
                <input type="number" value={cashReceived} onChange={e => setCashReceived(e.target.value)}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none focus:border-primary/50" placeholder="0.00" />
                {cashReceived && parseFloat(cashReceived) >= payModal.amount && (
                  <p className="text-emerald-500 text-xs mt-1">Change: ${(parseFloat(cashReceived) - payModal.amount).toFixed(2)}</p>
                )}
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={() => setPayModal(null)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground hover:text-foreground">Cancel</button>
              <button onClick={handlePayment} className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90 flex items-center justify-center gap-1">
                <CheckCircle size={14} /> Confirm & Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
