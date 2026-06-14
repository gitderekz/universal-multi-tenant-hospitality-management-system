import { useState } from 'react';
import { Building2, Plus, Edit2, Trash2, CreditCard, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { useDB, type CorporateAccount } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

export function CorporateAccounts() {
  const { user } = useApp();
  const { corporateAccounts, setCorporateAccounts, transactions, setTransactions, addAuditEntry } = useDB();
  const [showNew, setShowNew] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showCharge, setShowCharge] = useState<string | null>(null);
  const [chargeAmount, setChargeAmount] = useState('');
  const [chargeDesc, setChargeDesc] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [form, setForm] = useState({ company_name: '', contact_person: '', email: '', phone: '', address: '', credit_limit: 5000, payment_terms: 30 });

  const filtered = corporateAccounts.filter(a => statusFilter === 'all' || a.status === statusFilter);
  const totalExposure = corporateAccounts.reduce((s, a) => s + a.current_balance, 0);
  const totalLimit = corporateAccounts.reduce((s, a) => s + a.credit_limit, 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      setCorporateAccounts(prev => prev.map(a => a.id === editId ? { ...a, ...form } : a));
      addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'CORPORATE_ACCOUNT_UPDATED', module: 'CorporateAccounts', target: form.company_name });
      toast.success('Account updated');
    } else {
      const acc: CorporateAccount = {
        id: `ca-${Date.now()}`, ...form, current_balance: 0, status: 'active', created_at: new Date().toISOString().split('T')[0],
      };
      setCorporateAccounts(prev => [acc, ...prev]);
      addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'CORPORATE_ACCOUNT_CREATED', module: 'CorporateAccounts', target: form.company_name, new_value: `Limit: $${form.credit_limit} · Terms: ${form.payment_terms} days` });
      toast.success(`Corporate account created for ${form.company_name}`);
    }
    setShowNew(false); setEditId(null);
    setForm({ company_name: '', contact_person: '', email: '', phone: '', address: '', credit_limit: 5000, payment_terms: 30 });
  };

  const openEdit = (acc: CorporateAccount) => {
    setForm({ company_name: acc.company_name, contact_person: acc.contact_person, email: acc.email, phone: acc.phone, address: acc.address, credit_limit: acc.credit_limit, payment_terms: acc.payment_terms });
    setEditId(acc.id);
    setShowNew(true);
  };

  const toggleStatus = (id: string) => {
    const acc = corporateAccounts.find(a => a.id === id);
    const newStatus = acc?.status === 'active' ? 'suspended' as const : 'active' as const;
    setCorporateAccounts(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'CORPORATE_STATUS_CHANGED', module: 'CorporateAccounts', target: acc?.company_name || '', new_value: newStatus });
    toast.success(`Account ${newStatus}`);
  };

  const chargeAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showCharge || !chargeAmount) return;
    const acc = corporateAccounts.find(a => a.id === showCharge);
    if (!acc) return;
    const amount = parseFloat(chargeAmount);
    if (acc.current_balance + amount > acc.credit_limit) { toast.error('Exceeds credit limit'); return; }
    setCorporateAccounts(prev => prev.map(a => a.id === showCharge ? { ...a, current_balance: a.current_balance + amount } : a));
    const tx = { id: `tx-corp-${Date.now()}`, type: 'income' as const, category: 'Corporate Billing', description: chargeDesc || `Corporate charge — ${acc.company_name}`, amount, currency: 'USD', payment_method: 'credit' as const, reference: `CORP-${Date.now().toString().slice(-6)}`, created_by: user?.name || '', created_at: new Date().toISOString().split('T')[0], department: 'Administration' };
    setTransactions(prev => [tx, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'CORPORATE_CHARGED', module: 'CorporateAccounts', target: acc.company_name, new_value: `$${amount} — Balance: $${(acc.current_balance + amount).toFixed(2)}` });
    toast.success(`$${amount} charged to ${acc.company_name}`);
    setShowCharge(null); setChargeAmount(''); setChargeDesc('');
  };

  const recordPayment = (id: string, amount: number) => {
    const acc = corporateAccounts.find(a => a.id === id);
    setCorporateAccounts(prev => prev.map(a => a.id === id ? { ...a, current_balance: Math.max(0, a.current_balance - amount) } : a));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'CORPORATE_PAYMENT_RECEIVED', module: 'CorporateAccounts', target: acc?.company_name || '', new_value: `$${amount} payment` });
    toast.success(`$${amount} payment recorded for ${acc?.company_name}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Corporate Accounts</h1>
          <p className="text-muted-foreground text-sm">Manage credit accounts for corporate clients and charge-to-account billing</p>
        </div>
        <button onClick={() => { setShowNew(true); setEditId(null); setForm({ company_name: '', contact_person: '', email: '', phone: '', address: '', credit_limit: 5000, payment_terms: 30 }); }} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Add Account
        </button>
      </div>

      {/* Portfolio stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Accounts', value: corporateAccounts.length, color: '#C5A84A' },
          { label: 'Active', value: corporateAccounts.filter(a => a.status === 'active').length, color: '#52B788' },
          { label: 'Outstanding', value: `$${totalExposure.toLocaleString()}`, color: '#F59E0B' },
          { label: 'Total Credit Limit', value: `$${totalLimit.toLocaleString()}`, color: '#4A8FD4' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
            <p className="text-muted-foreground text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['all', 'active', 'suspended'] as const).map(f => (
          <button key={f} onClick={() => setStatusFilter(f)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${statusFilter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>{f}</button>
        ))}
      </div>

      {/* Accounts */}
      <div className="space-y-3">
        {filtered.length === 0 && <div className="text-center py-12 text-muted-foreground text-sm"><Building2 size={32} className="mx-auto mb-2 opacity-30" />No accounts</div>}
        {filtered.map(acc => {
          const utilization = Math.round((acc.current_balance / acc.credit_limit) * 100);
          const isOverLimit = acc.current_balance > acc.credit_limit * 0.8;
          return (
            <div key={acc.id} className={`bg-card border rounded-lg p-4 space-y-3 ${isOverLimit ? 'border-yellow-500/30' : 'border-border'}`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Building2 size={14} className="text-primary" />
                    <span className="text-foreground text-sm">{acc.company_name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${acc.status === 'active' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-400'}`}>{acc.status}</span>
                    {isOverLimit && <span className="text-yellow-500 text-xs flex items-center gap-1"><AlertTriangle size={10} />Near limit</span>}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>👤 {acc.contact_person}</span>
                    <span>✉️ {acc.email}</span>
                    <span>📞 {acc.phone}</span>
                    <span>📅 {acc.payment_terms}-day terms</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Credit Used: <span className="text-foreground">${acc.current_balance.toLocaleString()} / ${acc.credit_limit.toLocaleString()}</span></span>
                      <span className={utilization > 80 ? 'text-yellow-500' : 'text-muted-foreground'}>{utilization}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5">
                      <div className="h-1.5 rounded-full" style={{ width: `${Math.min(100, utilization)}%`, backgroundColor: utilization > 80 ? '#F59E0B' : '#52B788' }} />
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap flex-shrink-0">
                  <button onClick={() => setShowCharge(acc.id)} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
                    <CreditCard size={12} /> Charge
                  </button>
                  {acc.current_balance > 0 && (
                    <button onClick={() => { const amt = prompt('Enter payment amount:'); if (amt && !isNaN(+amt)) recordPayment(acc.id, +amt); }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700">
                      <CheckCircle size={12} /> Record Payment
                    </button>
                  )}
                  <button onClick={() => openEdit(acc)} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-primary"><Edit2 size={11} /></button>
                  <button onClick={() => toggleStatus(acc.id)} className={`px-3 py-1.5 border rounded text-xs transition-colors ${acc.status === 'active' ? 'border-red-500/20 text-red-400 hover:bg-red-500/10' : 'border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/10'}`}>
                    {acc.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                  <button onClick={() => setDeleteId(acc.id)} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><Trash2 size={11} /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* New/Edit account modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>{editId ? 'Edit Account' : 'New Corporate Account'}</h2>
            <form onSubmit={handleSave} className="space-y-3">
              <div><label className="text-xs text-muted-foreground block mb-1">Company Name *</label><input required value={form.company_name} onChange={e => setForm(p => ({ ...p, company_name: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground block mb-1">Contact Person</label><input value={form.contact_person} onChange={e => setForm(p => ({ ...p, contact_person: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
                <div><label className="text-xs text-muted-foreground block mb-1">Phone</label><input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              </div>
              <div><label className="text-xs text-muted-foreground block mb-1">Email</label><input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Address</label><input value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground block mb-1">Credit Limit ($)</label><input type="number" value={form.credit_limit} onChange={e => setForm(p => ({ ...p, credit_limit: +e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
                <div><label className="text-xs text-muted-foreground block mb-1">Payment Terms (days)</label><input type="number" value={form.payment_terms} onChange={e => setForm(p => ({ ...p, payment_terms: +e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              </div>
              <div className="flex gap-2"><button type="button" onClick={() => { setShowNew(false); setEditId(null); }} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">{editId ? 'Update' : 'Create Account'}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Charge modal */}
      {showCharge && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-sm p-6">
            <h2 className="text-foreground mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Charge to Account</h2>
            <p className="text-muted-foreground text-xs mb-4">Company: {corporateAccounts.find(a => a.id === showCharge)?.company_name}</p>
            <form onSubmit={chargeAccount} className="space-y-3">
              <div><label className="text-xs text-muted-foreground block mb-1">Amount ($) *</label><input type="number" required step="0.01" value={chargeAmount} onChange={e => setChargeAmount(e.target.value)} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="0.00" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Description</label><input value={chargeDesc} onChange={e => setChargeDesc(e.target.value)} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="e.g. Conference hall hire, dinner for 20" /></div>
              <div className="flex gap-2"><button type="button" onClick={() => setShowCharge(null)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Charge</button></div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Delete this corporate account?" onConfirm={() => { setCorporateAccounts(prev => prev.filter(a => a.id !== deleteId)); setDeleteId(null); toast.success('Account removed'); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
