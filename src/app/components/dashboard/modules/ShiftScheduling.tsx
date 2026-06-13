import { useState } from 'react';
import { Calendar, Clock, Plus, LogIn, LogOut, X, CheckCircle, AlertTriangle } from 'lucide-react';
import { useDB, type Shift } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { DEMO_USERS } from '../../../data/mockData';
import { toast } from 'sonner';

const STATUS_COLORS: Record<Shift['status'], string> = {
  scheduled: '#4A8FD4', clocked_in: '#52B788', clocked_out: '#6B7280', absent: '#EF4444',
};

export function ShiftScheduling() {
  const { user } = useApp();
  const { shifts, setShifts, departments, addAuditEntry } = useDB();
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | Shift['status']>('all');
  const [showNew, setShowNew] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newShift, setNewShift] = useState({ user_id: '', user_name: '', role: '', department: '', date: new Date().toISOString().split('T')[0], start_time: '08:00', end_time: '16:00', notes: '' });

  const allDepts = Array.from(new Set(shifts.map(s => s.department)));
  const filtered = shifts.filter(s => {
    const matchDate = !dateFilter || s.date === dateFilter;
    const matchDept = deptFilter === 'all' || s.department === deptFilter;
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchDate && matchDept && matchStatus;
  });

  const clockIn = (id: string) => {
    const shift = shifts.find(s => s.id === id);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setShifts(prev => prev.map(s => s.id === id ? { ...s, status: 'clocked_in' as const, clock_in_time: now } : s));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'SHIFT_CLOCK_IN', module: 'ShiftScheduling', target: `${shift?.user_name} — ${shift?.department}`, new_value: now });
    toast.success(`${shift?.user_name} clocked in at ${now}`);
  };

  const clockOut = (id: string) => {
    const shift = shifts.find(s => s.id === id);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setShifts(prev => prev.map(s => s.id === id ? { ...s, status: 'clocked_out' as const, clock_out_time: now } : s));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'SHIFT_CLOCK_OUT', module: 'ShiftScheduling', target: `${shift?.user_name} — ${shift?.department}`, new_value: now });
    toast.success(`${shift?.user_name} clocked out at ${now}`);
  };

  const markAbsent = (id: string) => {
    const shift = shifts.find(s => s.id === id);
    setShifts(prev => prev.map(s => s.id === id ? { ...s, status: 'absent' as const } : s));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'SHIFT_MARKED_ABSENT', module: 'ShiftScheduling', target: `${shift?.user_name} — ${shift?.date}` });
    toast.info('Marked as absent');
  };

  const handleAddShift = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedUser = DEMO_USERS.find(u => u.id === newShift.user_id);
    const shift: Shift = {
      id: `sh-${Date.now()}`,
      user_id: newShift.user_id,
      user_name: selectedUser?.name || newShift.user_name,
      role: selectedUser?.role || newShift.role,
      department: newShift.department,
      date: newShift.date,
      start_time: newShift.start_time,
      end_time: newShift.end_time,
      status: 'scheduled',
      notes: newShift.notes,
    };
    setShifts(prev => [shift, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'SHIFT_SCHEDULED', module: 'ShiftScheduling', target: `${shift.user_name} — ${shift.date}`, new_value: `${shift.start_time}–${shift.end_time} · ${shift.department}` });
    toast.success(`Shift scheduled for ${shift.user_name}`);
    setShowNew(false);
    setNewShift({ user_id: '', user_name: '', role: '', department: '', date: new Date().toISOString().split('T')[0], start_time: '08:00', end_time: '16:00', notes: '' });
  };

  const calculateHours = (s: Shift) => {
    if (!s.clock_in_time || !s.clock_out_time) return null;
    const [inH, inM] = s.clock_in_time.split(':').map(Number);
    const [outH, outM] = s.clock_out_time.split(':').map(Number);
    const hours = ((outH * 60 + outM) - (inH * 60 + inM)) / 60;
    return hours.toFixed(1);
  };

  const stats = {
    scheduled: shifts.filter(s => s.date === dateFilter && s.status === 'scheduled').length,
    clocked_in: shifts.filter(s => s.date === dateFilter && s.status === 'clocked_in').length,
    clocked_out: shifts.filter(s => s.date === dateFilter && s.status === 'clocked_out').length,
    absent: shifts.filter(s => s.date === dateFilter && s.status === 'absent').length,
  };

  const deptOptions = departments.map(d => d.name);
  const userOptions = DEMO_USERS.filter(u => u.role !== 'client' && u.status === 'active');

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Shift Scheduling</h1>
          <p className="text-muted-foreground text-sm">Schedule employee shifts and track clock-in/out</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Schedule Shift
        </button>
      </div>

      {/* Date stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Scheduled', value: stats.scheduled, color: '#4A8FD4' },
          { label: 'Clocked In', value: stats.clocked_in, color: '#52B788' },
          { label: 'Clocked Out', value: stats.clocked_out, color: '#6B7280' },
          { label: 'Absent', value: stats.absent, color: '#EF4444' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
            <p className="text-muted-foreground text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-muted-foreground" />
          <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="bg-card border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
        </div>
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-2 text-foreground focus:outline-none">
          <option value="all">All Departments</option>
          {allDepts.map(d => <option key={d}>{d}</option>)}
        </select>
        <div className="flex gap-0 border border-border rounded overflow-hidden">
          {(['all', 'scheduled', 'clocked_in', 'clocked_out', 'absent'] as const).map(f => (
            <button key={f} onClick={() => setStatusFilter(f)}
              className={`px-3 py-2 text-xs capitalize transition-colors ${statusFilter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Shifts list */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            <Calendar size={32} className="mx-auto mb-2 opacity-30" />
            No shifts for this date/filter
          </div>
        )}
        {filtered.map(shift => {
          const hours = calculateHours(shift);
          return (
            <div key={shift.id} className="bg-card border border-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs flex-shrink-0">{shift.user_name[0]}</div>
                  <span className="text-foreground text-sm">{shift.user_name}</span>
                  <span className="text-muted-foreground text-xs capitalize">{shift.role.replace(/_/g, ' ')}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: STATUS_COLORS[shift.status], backgroundColor: `${STATUS_COLORS[shift.status]}20` }}>{shift.status.replace('_', ' ')}</span>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <span>🏢 {shift.department}</span>
                  <span className="flex items-center gap-1"><Clock size={10} /> {shift.start_time} – {shift.end_time}</span>
                  {shift.clock_in_time && <span className="text-emerald-500">In: {shift.clock_in_time}</span>}
                  {shift.clock_out_time && <span className="text-muted-foreground">Out: {shift.clock_out_time}</span>}
                  {hours && <span className="text-primary">{hours}h worked</span>}
                  {shift.notes && <span className="italic">Note: {shift.notes}</span>}
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                {shift.status === 'scheduled' && (
                  <>
                    <button onClick={() => clockIn(shift.id)} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700">
                      <LogIn size={12} /> Clock In
                    </button>
                    <button onClick={() => markAbsent(shift.id)} className="px-3 py-1.5 border border-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/10">Absent</button>
                  </>
                )}
                {shift.status === 'clocked_in' && (
                  <button onClick={() => clockOut(shift.id)} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
                    <LogOut size={12} /> Clock Out
                  </button>
                )}
                <button onClick={() => setDeleteId(shift.id)} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><X size={12} /></button>
              </div>
            </div>
          );
        })}
      </div>

      {/* New shift modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Schedule Shift</h2>
            <form onSubmit={handleAddShift} className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Staff Member *</label>
                <select required value={newShift.user_id} onChange={e => { const u = userOptions.find(x => x.id === e.target.value); setNewShift(p => ({ ...p, user_id: e.target.value, user_name: u?.name || '', role: u?.role || '' })); }}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  <option value="">-- Select staff --</option>
                  {userOptions.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role.replace(/_/g, ' ')})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Department</label>
                <select value={newShift.department} onChange={e => setNewShift(p => ({ ...p, department: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  <option value="">-- Select department --</option>
                  {deptOptions.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Date</label>
                <input type="date" required value={newShift.date} onChange={e => setNewShift(p => ({ ...p, date: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground block mb-1">Start Time</label><input type="time" required value={newShift.start_time} onChange={e => setNewShift(p => ({ ...p, start_time: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
                <div><label className="text-xs text-muted-foreground block mb-1">End Time</label><input type="time" required value={newShift.end_time} onChange={e => setNewShift(p => ({ ...p, end_time: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              </div>
              <div><label className="text-xs text-muted-foreground block mb-1">Notes (optional)</label><input value={newShift.notes} onChange={e => setNewShift(p => ({ ...p, notes: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div className="flex gap-2"><button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Schedule</button></div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Remove this shift record?" onConfirm={() => { setShifts(prev => prev.filter(s => s.id !== deleteId)); setDeleteId(null); toast.success('Shift removed'); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
