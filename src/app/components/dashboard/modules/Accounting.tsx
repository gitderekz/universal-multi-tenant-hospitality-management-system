import { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Plus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { type Transaction } from '../../../data/mockData';
import { toast } from 'sonner';

const CHART_COLORS = ['#C5A84A', '#4A8FD4', '#52B788', '#A855F7', '#EF4444', '#F59E0B'];

export function Accounting() {
  const { user } = useApp();
  const { transactions, setTransactions, monthlyRevenue, departments, addAuditEntry, dispatchAutoNotification } = useDB();
  const [tab, setTab] = useState<'overview' | 'ledger' | 'new'>('overview');
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [newTx, setNewTx] = useState({ type: 'income' as 'income' | 'expense', category: '', description: '', amount: 0, payment_method: 'cash', department: '' });

  const filtered = transactions.filter(t => {
    const matchType = filter === 'all' || t.type === filter;
    const matchFrom = !dateFrom || t.created_at >= dateFrom;
    const matchTo = !dateTo || t.created_at <= dateTo;
    return matchType && matchFrom && matchTo;
  });

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const netProfit = totalIncome - totalExpense;

  const expenseByCategory = Object.entries(
    transactions.filter(t => t.type === 'expense').reduce((acc, t) => ({ ...acc, [t.category]: (acc[t.category] || 0) + t.amount }), {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const handleAddTx = (e: React.FormEvent) => {
    e.preventDefault();
    const tx: Transaction = {
      id: `tx-${Date.now()}`, ...newTx,
      currency: 'USD', reference: `REF-${Date.now().toString().slice(-6)}`,
      created_by: user?.name || '', created_at: new Date().toISOString().split('T')[0],
    };
    setTransactions(prev => [tx, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: newTx.type === 'income' ? 'INCOME_RECORDED' : 'EXPENSE_RECORDED', module: 'Accounting', target: newTx.description, new_value: `$${newTx.amount} via ${newTx.payment_method}` });
    if (newTx.type === 'income') dispatchAutoNotification({ type: 'payment_received', detail: `${newTx.description} — $${newTx.amount}` });
    toast.success(`${newTx.type === 'income' ? 'Income' : 'Expense'} of $${newTx.amount} recorded`);
    setTab('ledger');
    setNewTx({ type: 'income', category: '', description: '', amount: 0, payment_method: 'cash', department: '' });
  };

  const exportCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Method', 'Department', 'By'];
    const rows = filtered.map(t => [t.created_at, t.type, t.category, t.description, t.amount, t.payment_method, t.department || '', t.created_by]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `ledger-${new Date().toISOString().split('T')[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success('Ledger exported to CSV');
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'REPORT_EXPORTED', module: 'Accounting', target: 'Ledger CSV' });
  };

  const deptOptions = departments.map(d => d.name);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Accounting</h1>
          <p className="text-muted-foreground text-sm">Financial overview, general ledger, and reporting</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="flex items-center gap-1 px-3 py-2 border border-border rounded text-xs text-muted-foreground hover:text-foreground">↓ CSV</button>
          <button onClick={() => setTab('new')} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
            <Plus size={14} /> Record Transaction
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Income', value: totalIncome, icon: TrendingUp, color: '#52B788' },
          { label: 'Total Expenses', value: totalExpense, icon: TrendingDown, color: '#EF4444' },
          { label: 'Net Profit', value: netProfit, icon: DollarSign, color: netProfit >= 0 ? '#C5A84A' : '#EF4444' },
        ].map(card => (
          <div key={card.label} className="bg-card border border-border rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-muted-foreground text-xs uppercase tracking-wider">{card.label}</p>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${card.color}20` }}>
                <card.icon size={16} style={{ color: card.color }} />
              </div>
            </div>
            <p className="text-2xl" style={{ color: card.color, fontFamily: "'JetBrains Mono', monospace" }}>
              ${Math.abs(card.value).toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['overview', 'ledger', 'new'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {t === 'new' ? '+ New Entry' : t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-foreground text-sm mb-4">Monthly Revenue by Department</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 11 }} formatter={(v: number) => `$${v.toLocaleString()}`} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="rooms" fill={CHART_COLORS[0]} name="Rooms" radius={[2,2,0,0]} />
                <Bar dataKey="restaurant" fill={CHART_COLORS[1]} name="Restaurant" radius={[2,2,0,0]} />
                <Bar dataKey="bar" fill={CHART_COLORS[2]} name="Bar" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-foreground text-sm mb-4">Expense Breakdown</h3>
            <div className="space-y-3">
              {expenseByCategory.map((ec, i) => (
                <div key={ec.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{ec.name}</span>
                    <span className="text-foreground" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${ec.value.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div className="h-1.5 rounded-full" style={{ width: `${(ec.value / Math.max(1, totalExpense)) * 100}%`, backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'ledger' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex gap-0 border border-border rounded overflow-hidden">
              {(['all', 'income', 'expense'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs capitalize transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>{f}</button>
              ))}
            </div>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" />
            <span className="text-muted-foreground text-xs">to</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" />
          </div>
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-border">
                <tr className="text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="text-left px-4 py-3">Description</th>
                  <th className="text-left px-4 py-3 hidden sm:table-cell">Category</th>
                  <th className="text-left px-4 py-3">Amount</th>
                  <th className="text-left px-4 py-3 hidden md:table-cell">Method</th>
                  <th className="text-left px-4 py-3 hidden lg:table-cell">By</th>
                  <th className="text-left px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(tx => (
                  <tr key={tx.id} className="border-b border-border hover:bg-muted/50">
                    <td className="px-4 py-3 text-xs text-foreground max-w-xs truncate">{tx.description}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">{tx.category}</td>
                    <td className="px-4 py-3">
                      <span className={`text-sm flex items-center gap-1 ${tx.type === 'income' ? 'text-emerald-500' : 'text-red-400'}`} style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                        {tx.type === 'income' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell capitalize">{tx.payment_method?.replace('_', ' ')}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden lg:table-cell">{tx.created_by}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{tx.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'new' && (
        <div className="max-w-lg">
          <form onSubmit={handleAddTx} className="bg-card border border-border rounded-lg p-6 space-y-4">
            <h3 className="text-foreground text-sm">Record Transaction</h3>
            <div className="flex gap-2">
              {(['income', 'expense'] as const).map(t => (
                <button key={t} type="button" onClick={() => setNewTx(p => ({ ...p, type: t }))}
                  className={`flex-1 py-2.5 border rounded text-xs capitalize transition-colors ${newTx.type === t ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>{t}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Category</label>
                <input required value={newTx.category} onChange={e => setNewTx(p => ({ ...p, category: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="e.g. Room Revenue" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Amount ($)</label>
                <input type="number" step="0.01" required value={newTx.amount || ''} onChange={e => setNewTx(p => ({ ...p, amount: +e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="0.00" />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Description</label>
              <input required value={newTx.description} onChange={e => setNewTx(p => ({ ...p, description: e.target.value }))}
                className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Brief description" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Payment Method</label>
                <select value={newTx.payment_method} onChange={e => setNewTx(p => ({ ...p, payment_method: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  {['cash', 'card', 'bank_transfer', 'mobile_money'].map(m => <option key={m} value={m} className="capitalize">{m.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Department</label>
                <select value={newTx.department} onChange={e => setNewTx(p => ({ ...p, department: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  <option value="">-- Select dept --</option>
                  {deptOptions.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setTab('ledger')} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
              <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Record</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
