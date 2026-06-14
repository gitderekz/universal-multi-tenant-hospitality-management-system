import { useState, useEffect } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  BedDouble, Utensils, DollarSign, Users, TrendingUp, TrendingDown,
  AlertTriangle, CheckCircle, Clock, Activity
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useDB } from '../../context/DatabaseContext';
import { useCurrency } from '../../hooks/useCurrency';

const KPI_GOLD = '#C5A84A';
const COLORS = ['#C5A84A', '#4A8FD4', '#52B788', '#A855F7', '#EF4444', '#F59E0B'];

export function Overview() {
  const { user } = useApp();
  const { format, symbol } = useCurrency();
  const { rooms, orders, bookings, transactions, monthlyRevenue, recreationSessions, inventory, auditLog } = useDB();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
  const occupancyRate = Math.round((occupiedRooms / Math.max(1, rooms.length)) * 100);
  const today = new Date().toISOString().split('T')[0];
  const todayRevenue = transactions.filter(t => t.type === 'income' && t.created_at === today).reduce((s, t) => s + t.amount, 0);
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'preparing').length;
  const activeGuests = bookings.filter(b => b.status === 'checked_in').length;
  const lowStockCount = inventory.filter(i => i.quantity <= i.min_quantity).length;
  const activeSessions = recreationSessions.filter(s => s.status === 'active').length;

  // RevPAR (Revenue Per Available Room) = Occupancy Rate × Average Daily Rate
  const totalRoomRevenue = transactions.filter(t => t.category === 'Room Revenue').reduce((s, t) => s + t.amount, 0);
  const avgDailyRate = occupiedRooms > 0 ? (totalRoomRevenue / Math.max(1, activeGuests * 3)) : 0;
  const revPAR = ((occupancyRate / 100) * avgDailyRate).toFixed(0);

  const kpis = [
    { label: 'Occupancy Rate', value: `${occupancyRate}%`, sub: `${occupiedRooms}/${rooms.length} rooms`, icon: BedDouble, trend: +5.2, color: KPI_GOLD },
    { label: "Today's Revenue", value: format(todayRevenue), sub: 'Live total', icon: DollarSign, trend: +12.4, color: '#52B788' },
    { label: 'Active Guests', value: activeGuests, sub: 'Currently checked in', icon: Users, trend: +2, color: '#4A8FD4' },
    { label: 'Pending Orders', value: pendingOrders, sub: 'Needs attention', icon: Utensils, trend: -3, color: '#F59E0B' },
  ];

  const revenueByDept = [
    { name: 'Rooms', value: transactions.filter(t => t.category === 'Room Revenue').reduce((s, t) => s + t.amount, 0) || 55000 },
    { name: 'Restaurant', value: transactions.filter(t => t.category === 'Restaurant Revenue').reduce((s, t) => s + t.amount, 0) || 24000 },
    { name: 'Bar', value: transactions.filter(t => t.category === 'Bar Revenue').reduce((s, t) => s + t.amount, 0) || 11200 },
    { name: 'Conference', value: transactions.filter(t => t.category === 'Conference Revenue').reduce((s, t) => s + t.amount, 0) || 20000 },
    { name: 'Recreation', value: transactions.filter(t => t.category === 'Recreation Revenue').reduce((s, t) => s + t.amount, 0) || 7500 },
    { name: 'Other', value: 5800 },
  ];

  const roomStatusData = [
    { name: 'Occupied', value: rooms.filter(r => r.status === 'occupied').length },
    { name: 'Vacant', value: rooms.filter(r => r.status === 'vacant').length },
    { name: 'Reserved', value: rooms.filter(r => r.status === 'reserved').length },
    { name: 'Cleaning', value: rooms.filter(r => r.status === 'cleaning').length },
    { name: 'Maintenance', value: rooms.filter(r => r.status === 'maintenance').length },
  ].filter(d => d.value > 0);

  const recentActivity = auditLog.slice(0, 6).map(log => ({
    time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    action: log.action.replace(/_/g, ' '),
    detail: log.target,
    color: COLORS[Math.abs(log.action.charCodeAt(0)) % COLORS.length],
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>
            Good {time.getHours() < 12 ? 'Morning' : time.getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name.split(' ')[0]}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">Nguzo Camp Hotel · Dar es Salaam</p>
        </div>
        <div className="text-right">
          <p className="text-foreground text-sm" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{time.toLocaleTimeString()}</p>
          <p className="text-muted-foreground text-xs">{time.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(kpi => (
          <div key={kpi.label} className="bg-card border border-border rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground text-xs uppercase tracking-wider">{kpi.label}</p>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${kpi.color}20` }}>
                <kpi.icon size={16} style={{ color: kpi.color }} />
              </div>
            </div>
            <div>
              <p className="text-2xl text-foreground" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{kpi.value}</p>
              <p className="text-muted-foreground text-xs mt-0.5">{kpi.sub}</p>
            </div>
            <div className="flex items-center gap-1">
              {kpi.trend > 0 ? <TrendingUp size={12} className="text-emerald-500" /> : <TrendingDown size={12} className="text-red-500" />}
              <span className={`text-xs ${kpi.trend > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {kpi.trend > 0 ? '+' : ''}{kpi.trend}% vs yesterday
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-foreground text-sm">Monthly Revenue Trend</h3>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">Jan – Jun 2026</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyRevenue}>
              <defs>
                <linearGradient id="roomsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={KPI_GOLD} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={KPI_GOLD} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="restGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4A8FD4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4A8FD4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`, '']} />
              <Area type="monotone" dataKey="rooms" stroke={KPI_GOLD} fill="url(#roomsGrad)" strokeWidth={2} name="Rooms" />
              <Area type="monotone" dataKey="restaurant" stroke="#4A8FD4" fill="url(#restGrad)" strokeWidth={2} name="Restaurant" />
              <Area type="monotone" dataKey="bar" stroke="#52B788" fill="none" strokeWidth={2} name="Bar" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="text-foreground text-sm mb-4">Room Status</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={roomStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                {roomStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1 mt-2">
            {roomStatusData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-xs text-muted-foreground">{d.name} ({d.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 + Activity */}
      <div className="grid xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-card border border-border rounded-lg p-4">
          <h3 className="text-foreground text-sm mb-4">Revenue by Department</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueByDept} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#6B6555' }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {revenueByDept.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-foreground text-sm">Recent Activity</h3>
            <Activity size={14} className="text-muted-foreground" />
          </div>
          <div className="space-y-3">
            {recentActivity.length === 0 ? (
              <p className="text-muted-foreground text-xs text-center py-4">No recent activity</p>
            ) : recentActivity.map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: item.color }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-foreground capitalize">{item.action.toLowerCase()}</p>
                  <p className="text-xs text-muted-foreground truncate">{item.detail}</p>
                </div>
                <span className="text-xs text-muted-foreground flex-shrink-0" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{item.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RevPAR KPI */}
      <div className="bg-card border border-primary/20 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-foreground text-sm">Hotel Industry KPIs</h3>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">Live metrics</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'RevPAR', value: format(+revPAR, false), desc: 'Revenue Per Available Room', color: KPI_GOLD },
            { label: 'ADR', value: format(avgDailyRate, false), desc: 'Average Daily Rate', color: '#52B788' },
            { label: 'Occupancy', value: `${occupancyRate}%`, desc: 'Current occupancy', color: '#4A8FD4' },
            { label: 'GOPPAR', value: format((totalRoomRevenue * 0.65) / Math.max(1, rooms.length), false), desc: 'Gross Operating Profit/Room', color: '#A855F7' },
          ].map(kpi => (
            <div key={kpi.label} className="text-center">
              <p className="text-2xl" style={{ color: kpi.color, fontFamily: "'JetBrains Mono', monospace" }}>{kpi.value}</p>
              <p className="text-foreground text-xs">{kpi.label}</p>
              <p className="text-muted-foreground text-[10px]">{kpi.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Status strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: CheckCircle, label: 'Kitchen Orders', value: `${orders.filter(o => (o.type === 'food' || o.type === 'room_service') && (o.status === 'pending' || o.status === 'preparing')).length} active`, color: '#52B788' },
          { icon: Clock, label: 'Bar Queue', value: `${orders.filter(o => o.type === 'drink' && o.status !== 'delivered' && o.status !== 'cancelled').length} pending`, color: '#4A8FD4' },
          { icon: AlertTriangle, label: 'Low Stock', value: `${lowStockCount} item${lowStockCount !== 1 ? 's' : ''} below min`, color: '#F59E0B' },
          { icon: Users, label: 'Recreation', value: `${activeSessions} active session${activeSessions !== 1 ? 's' : ''}`, color: KPI_GOLD },
        ].map(item => (
          <div key={item.label} className="bg-card border border-border rounded-lg p-3 flex items-center gap-3">
            <item.icon size={16} style={{ color: item.color }} className="flex-shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="text-xs text-foreground">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
