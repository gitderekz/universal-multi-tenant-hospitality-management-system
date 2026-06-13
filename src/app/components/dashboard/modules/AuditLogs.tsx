import { useState } from 'react';
import { Search, Download, Shield, Clock, Monitor } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { toast } from 'sonner';

const ACTION_COLORS: Record<string, string> = {
  CHECK_IN: '#52B788', CHECK_OUT: '#4A8FD4', PAYMENT_RECEIVED: '#C5A84A',
  ORDER_CREATED: '#F59E0B', ORDER_UPDATED: '#4A8FD4', ORDER_READY: '#52B788',
  ORDER_DELIVERED: '#6B7280', ORDER_CANCELLED: '#EF4444',
  STOCK_IN: '#52B788', STOCK_OUT: '#F59E0B', BOOKING_CREATED: '#C5A84A',
  USER_CREATED: '#A855F7', REPORT_GENERATED: '#6B7280', ROOM_UPDATED: '#F59E0B',
  LAUNDRY_RECEIVED: '#4A8FD4', ROOM_ORDER_CREATED: '#C5A84A',
  RECEIPT_PRINTED: '#6B7280', CLIENT_BOOKING_CREATED: '#52B788',
  MESSAGE_REPLIED: '#4A8FD4', NOTIFICATION_PUBLISHED: '#A855F7',
  WEBSITE_CONTENT_UPDATED: '#C5A84A',
};

export function AuditLogs() {
  const { user } = useApp();
  const { auditLog } = useDB();

  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const allActions = Array.from(new Set(auditLog.map(l => l.action)));
  const allUsers = Array.from(new Set(auditLog.map(l => l.user)));

  const filtered = auditLog.filter(l => {
    const matchSearch = l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.user.toLowerCase().includes(search.toLowerCase()) ||
      l.target.toLowerCase().includes(search.toLowerCase());
    const matchAction = actionFilter === 'all' || l.action === actionFilter;
    const matchUser = userFilter === 'all' || l.user === userFilter;
    const matchFrom = !dateFrom || l.timestamp >= dateFrom;
    const matchTo = !dateTo || l.timestamp <= dateTo + 'T23:59:59';
    return matchSearch && matchAction && matchUser && matchFrom && matchTo;
  });

  const exportCSV = () => {
    const headers = ['Timestamp', 'User', 'Role', 'Action', 'Module', 'Target', 'Old Value', 'New Value', 'IP'];
    const rows = filtered.map(l => [
      new Date(l.timestamp).toLocaleString(), l.user, l.role, l.action,
      (l as any).module || '', l.target, l.old_value || '', l.new_value || '', l.ip,
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `audit-log-${new Date().toISOString().split('T')[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success('Audit log exported to CSV');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Audit Logs</h1>
          <p className="text-muted-foreground text-sm">Immutable record of all system actions — who did what, when</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 border border-border rounded text-sm text-muted-foreground hover:text-foreground transition-colors">
          ↓ Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Events', value: auditLog.length, color: '#C5A84A' },
          { label: "Today's Actions", value: auditLog.filter(l => l.timestamp.startsWith(new Date().toISOString().split('T')[0])).length, color: '#4A8FD4' },
          { label: 'Active Users', value: new Set(auditLog.map(l => l.user)).size, color: '#52B788' },
          { label: 'Action Types', value: new Set(auditLog.map(l => l.action)).size, color: '#A855F7' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
            <p className="text-muted-foreground text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search actions, users, targets..."
            className="w-full bg-card border border-border rounded text-sm px-3 py-2 pl-8 text-foreground focus:outline-none" />
        </div>
        <select value={actionFilter} onChange={e => setActionFilter(e.target.value)}
          className="bg-card border border-border rounded text-xs px-2 py-2 text-foreground focus:outline-none">
          <option value="all">All Actions</option>
          {allActions.map(a => <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
        </select>
        <select value={userFilter} onChange={e => setUserFilter(e.target.value)}
          className="bg-card border border-border rounded text-xs px-2 py-2 text-foreground focus:outline-none">
          <option value="all">All Users</option>
          {allUsers.map(u => <option key={u} value={u}>{u}</option>)}
        </select>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" />
        <span className="text-muted-foreground text-xs">–</span>
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" />
        {(search || actionFilter !== 'all' || userFilter !== 'all' || dateFrom || dateTo) && (
          <button onClick={() => { setSearch(''); setActionFilter('all'); setUserFilter('all'); setDateFrom(''); setDateTo(''); }} className="text-xs text-primary hover:underline">Clear</button>
        )}
      </div>

      {/* Log table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/30">
            <tr className="text-muted-foreground text-xs uppercase tracking-wider">
              <th className="text-left px-4 py-3">Action</th>
              <th className="text-left px-4 py-3">Target</th>
              <th className="text-left px-4 py-3 hidden sm:table-cell">User</th>
              <th className="text-left px-4 py-3 hidden md:table-cell">IP</th>
              <th className="text-left px-4 py-3">Timestamp</th>
              <th className="text-left px-4 py-3 hidden lg:table-cell">Change</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 100).map(log => (
              <tr key={log.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-0.5 rounded" style={{ color: ACTION_COLORS[log.action] || '#6B7280', backgroundColor: `${ACTION_COLORS[log.action] || '#6B7280'}15`, fontFamily: "'JetBrains Mono', monospace" }}>
                    {log.action.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="px-4 py-3"><p className="text-foreground text-xs max-w-xs truncate">{log.target}</p></td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[9px]">{log.user[0]}</div>
                    <div>
                      <p className="text-foreground text-xs">{log.user}</p>
                      <p className="text-muted-foreground text-[10px] capitalize">{log.role?.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span className="text-muted-foreground text-xs flex items-center gap-1" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    <Monitor size={10} /> {log.ip}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-muted-foreground text-xs flex items-center gap-1" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    <Clock size={10} /> {new Date(log.timestamp).toLocaleString()}
                  </span>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <div className="text-[10px] space-y-0.5">
                    {log.old_value && <p className="text-red-400 line-through opacity-60 truncate max-w-24">{log.old_value}</p>}
                    {log.new_value && <p className="text-emerald-500 truncate max-w-24">{log.new_value}</p>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-4 py-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>Showing {Math.min(filtered.length, 100)} of {filtered.length} events</span>
          <div className="flex items-center gap-1.5">
            <Shield size={11} className="text-primary" />
            <span>Immutable audit trail — tamper-proof</span>
          </div>
        </div>
      </div>
    </div>
  );
}
