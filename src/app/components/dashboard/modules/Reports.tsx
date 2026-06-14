import { useState } from 'react';
import { Download, TrendingUp, Calendar } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { toast } from 'sonner';

const COLORS = ['#C5A84A', '#4A8FD4', '#52B788', '#A855F7', '#EF4444', '#F59E0B'];

export function Reports() {
  const { user } = useApp();
  const { monthlyRevenue, rooms, bookings, orders, recreationSessions, transactions, addAuditEntry } = useDB();

  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-06-11');
  const [reportType, setReportType] = useState('revenue');

  const REPORT_TYPES = [
    { key: 'revenue', label: 'Revenue' },
    { key: 'occupancy', label: 'Occupancy' },
    { key: 'restaurant', label: 'Restaurant' },
    { key: 'recreation', label: 'Recreation' },
    { key: 'summary', label: 'Full Summary' },
  ];

  const occupancyData = monthlyRevenue.map((m, i) => ({
    month: m.month,
    rate: 65 + i * 4 + Math.floor(Math.random() * 5),
  }));

  const restaurantData = [
    { day: 'Mon', food: 420, drinks: 180 }, { day: 'Tue', food: 380, drinks: 150 },
    { day: 'Wed', food: 510, drinks: 220 }, { day: 'Thu', food: 490, drinks: 200 },
    { day: 'Fri', food: 650, drinks: 310 }, { day: 'Sat', food: 780, drinks: 380 },
    { day: 'Sun', food: 620, drinks: 290 },
  ];

  const recData = [
    { name: 'Gym', value: recreationSessions.filter(s => s.type === 'gym').length || 35 },
    { name: 'Swimming', value: recreationSessions.filter(s => s.type === 'swimming').length || 25 },
    { name: 'Massage', value: recreationSessions.filter(s => s.type === 'massage').length || 20 },
    { name: 'Arcade', value: recreationSessions.filter(s => s.type === 'arcade').length || 12 },
    { name: 'Playground', value: recreationSessions.filter(s => s.type === 'playground').length || 8 },
  ];

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const occupancyRate = Math.round((rooms.filter(r => r.status === 'occupied').length / Math.max(1, rooms.length)) * 100);

  const kpiSummary = [
    { label: 'Total Revenue (YTD)', value: `$${totalIncome.toLocaleString()}`, change: '+18%', up: true },
    { label: 'Total Expenses (YTD)', value: `$${totalExpense.toLocaleString()}`, change: '+12%', up: false },
    { label: 'Net Profit', value: `$${(totalIncome - totalExpense).toLocaleString()}`, change: '+31%', up: true },
    { label: 'Current Occupancy', value: `${occupancyRate}%`, change: '+7%', up: true },
    { label: 'Active Bookings', value: bookings.filter(b => b.status === 'checked_in').length, change: '+2', up: true },
    { label: 'Total Orders', value: orders.length, change: '+22%', up: true },
  ];

  const exportCSV = (dataType: string) => {
    let csvData = '';
    if (dataType === 'revenue') {
      const headers = ['Month', 'Rooms', 'Restaurant', 'Bar', 'Conference', 'Recreation', 'Other'];
      const rows = monthlyRevenue.map(m => [m.month, m.rooms, m.restaurant, m.bar, m.conference, m.recreation, m.other]);
      csvData = [headers, ...rows].map(r => r.join(',')).join('\n');
    } else if (dataType === 'transactions') {
      const headers = ['Date', 'Description', 'Type', 'Amount', 'Method'];
      const rows = transactions.map(t => [t.created_at, t.description, t.type, t.amount, t.payment_method]);
      csvData = [headers, ...rows].map(r => r.join(',')).join('\n');
    }
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `report-${dataType}-${new Date().toISOString().split('T')[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'REPORT_EXPORTED', module: 'Reports', target: `${dataType} CSV export` });
    toast.success('Report exported to CSV');
  };

  const printReport = () => {
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'REPORT_GENERATED', module: 'Reports', target: `${reportType} report — ${dateFrom} to ${dateTo}` });
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Reports & Analytics</h1>
          <p className="text-muted-foreground text-sm">Business intelligence across all departments</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportCSV('revenue')} className="flex items-center gap-1 px-3 py-2 border border-border rounded text-xs text-muted-foreground hover:text-foreground">↓ CSV</button>
          <button onClick={printReport} className="flex items-center gap-1 px-3 py-2 border border-border rounded text-xs text-muted-foreground hover:text-foreground">🖨 Print</button>
          <button onClick={() => exportCSV('transactions')} className="flex items-center gap-1 px-3 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">↓ Transactions CSV</button>
        </div>
      </div>

      {/* Date filter */}
      <div className="flex flex-wrap items-center gap-3 bg-card border border-border rounded-lg p-3">
        <Calendar size={14} className="text-muted-foreground" />
        <span className="text-xs text-muted-foreground">Date Range:</span>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="bg-background border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" />
        <span className="text-xs text-muted-foreground">to</span>
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="bg-background border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none" />
        <div className="flex gap-1 ml-auto flex-wrap">
          {['Today', 'This Week', 'This Month', 'This Year'].map(q => (
            <button key={q} className="px-2 py-1 border border-border rounded text-xs text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors">{q}</button>
          ))}
        </div>
      </div>

      {/* Report tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {REPORT_TYPES.map(rt => (
          <button key={rt.key} onClick={() => setReportType(rt.key)}
            className={`flex-shrink-0 px-4 py-2 border rounded text-xs transition-colors ${reportType === rt.key ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
            {rt.label}
          </button>
        ))}
      </div>

      {reportType === 'revenue' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-foreground text-sm mb-4">Monthly Revenue Trend</h3>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthlyRevenue}>
                <defs>
                  {['rooms', 'restaurant', 'bar', 'conference', 'recreation'].map((key, i) => (
                    <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS[i]} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={COLORS[i]} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 11 }} formatter={(v: number) => `$${v.toLocaleString()}`} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {['rooms', 'restaurant', 'bar', 'conference', 'recreation'].map((key, i) => (
                  <Area key={key} type="monotone" dataKey={key} stroke={COLORS[i]} fill={`url(#grad-${key})`} strokeWidth={2} name={key.charAt(0).toUpperCase() + key.slice(1)} />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {reportType === 'occupancy' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-foreground text-sm mb-4">Occupancy Rate by Month</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={occupancyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={v => `${v}%`} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 11 }} formatter={(v: number) => [`${v}%`, 'Occupancy']} />
                <Bar dataKey="rate" fill="#C5A84A" radius={[4, 4, 0, 0]} name="Occupancy %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Current Occupancy', value: `${occupancyRate}%` },
              { label: 'Total Rooms', value: rooms.length },
              { label: 'Occupied', value: rooms.filter(r => r.status === 'occupied').length },
              { label: 'Vacant', value: rooms.filter(r => r.status === 'vacant').length },
            ].map(s => (
              <div key={s.label} className="bg-card border border-border rounded-lg p-4 text-center">
                <p className="text-primary text-xl" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
                <p className="text-muted-foreground text-xs">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {reportType === 'restaurant' && (
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="text-foreground text-sm mb-4">Restaurant & Bar Sales — This Week</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={restaurantData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 11 }} formatter={(v: number) => `$${v}`} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="food" fill={COLORS[0]} name="Food" radius={[2, 2, 0, 0]} />
              <Bar dataKey="drinks" fill={COLORS[1]} name="Drinks" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {reportType === 'recreation' && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-foreground text-sm mb-4">Sessions by Facility</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={recData} cx="50%" cy="50%" outerRadius={80} paddingAngle={3} dataKey="value">
                  {recData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1 mt-2">
              {recData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-1.5 text-xs">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-muted-foreground">{d.name} ({d.value})</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4 space-y-3">
            <h3 className="text-foreground text-sm">Recreation KPIs</h3>
            {[
              { label: 'Total Sessions', value: recreationSessions.length },
              { label: 'Active Now', value: recreationSessions.filter(s => s.status === 'active').length },
              { label: 'Revenue', value: `$${recreationSessions.reduce((s, r) => s + r.amount, 0).toFixed(2)}` },
            ].map(k => (
              <div key={k.label} className="flex items-center justify-between text-xs border-b border-border pb-2">
                <span className="text-muted-foreground">{k.label}</span>
                <span className="text-foreground" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{k.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {reportType === 'summary' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {kpiSummary.map(kpi => (
            <div key={kpi.label} className="bg-card border border-border rounded-lg p-4">
              <p className="text-muted-foreground text-xs mb-2">{kpi.label}</p>
              <p className="text-foreground text-xl" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{kpi.value}</p>
              <p className={`text-xs mt-1 flex items-center gap-1 ${kpi.up ? 'text-emerald-500' : 'text-red-400'}`}>
                <TrendingUp size={10} /> {kpi.change} vs last period
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
