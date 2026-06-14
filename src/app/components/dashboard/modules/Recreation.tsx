import { useState, useEffect } from 'react';
import { Dumbbell, Waves, Gamepad2, Smile, Hand, Plus, Clock, CheckCircle, X } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { type RecreationSession } from '../../../data/mockData';
import { toast } from 'sonner';

const REC_TYPES = [
  { key: 'gym', label: 'Gym', icon: Dumbbell, color: '#C5A84A', price: 25 },
  { key: 'swimming', label: 'Swimming', icon: Waves, color: '#4A8FD4', price: 30 },
  { key: 'playground', label: 'Playground', icon: Smile, color: '#52B788', price: 15 },
  { key: 'arcade', label: 'Arcade', icon: Gamepad2, color: '#A855F7', price: 20 },
  { key: 'massage', label: 'Massage', icon: Hand, color: '#F59E0B', price: 80 },
] as const;

export function Recreation() {
  const { user } = useApp();
  const { recreationSessions: sessions, setRecreationSessions: setSessions, addAuditEntry } = useDB();
  const [showNew, setShowNew] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'expired'>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newSession, setNewSession] = useState({ type: 'gym' as RecreationSession['type'], guest_name: '', duration: 60, staff_name: '' });
  const [countdown, setCountdown] = useState<Record<string, number>>({});

  useEffect(() => {
    const id = setInterval(() => {
      setSessions(prev => prev.map(s => {
        if (s.status === 'active' && new Date(s.end_time) < new Date()) {
          toast.info(`Session expired: ${s.guest_name} (${s.type})`);
          return { ...s, status: 'expired' as const };
        }
        return s;
      }));
      setCountdown(() => {
        const next: Record<string, number> = {};
        sessions.filter(s => s.status === 'active').forEach(s => {
          next[s.id] = Math.max(0, Math.round((new Date(s.end_time).getTime() - Date.now()) / 60000));
        });
        return next;
      });
    }, 30000);
    return () => clearInterval(id);
  }, [sessions]);

  const handleNewSession = (e: React.FormEvent) => {
    e.preventDefault();
    const rtype = REC_TYPES.find(t => t.key === newSession.type)!;
    const start = new Date();
    const end = new Date(start.getTime() + newSession.duration * 60000);
    const session: RecreationSession = {
      id: `rec-${Date.now()}`, type: newSession.type as any,
      guest_name: newSession.guest_name, guest_id: `g-${Date.now()}`,
      staff_name: newSession.staff_name || undefined,
      start_time: start.toISOString(), end_time: end.toISOString(),
      duration_minutes: newSession.duration,
      amount: rtype.price * (newSession.duration / 60),
      status: 'active', payment_status: 'paid',
    };
    setSessions(prev => [session, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'RECREATION_STARTED', module: 'Recreation', target: `${rtype.label} — ${newSession.guest_name} (${newSession.duration}min)`, new_value: `$${session.amount.toFixed(2)}` });
    toast.success(`${rtype.label} session started for ${newSession.guest_name}`);
    setShowNew(false);
    setNewSession({ type: 'gym', guest_name: '', duration: 60, staff_name: '' });
  };

  const endSession = (id: string) => {
    const s = sessions.find(x => x.id === id);
    setSessions(prev => prev.map(x => x.id === id ? { ...x, status: 'expired' as const } : x));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'RECREATION_ENDED', module: 'Recreation', target: `${s?.type} — ${s?.guest_name}` });
    toast.info('Session ended early');
  };

  const deleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    setDeleteId(null);
    toast.success('Session record removed');
  };

  const filtered = sessions.filter(s => filter === 'all' || s.status === filter);
  const byType = (type: string) => sessions.filter(s => s.type === type && s.status === 'active').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Recreation</h1>
          <p className="text-muted-foreground text-sm">Monitor and manage all recreational facility sessions</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> New Session
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {REC_TYPES.map(rt => (
          <div key={rt.key} className="bg-card border border-border rounded-lg p-3 text-center">
            <rt.icon size={20} className="mx-auto mb-2" style={{ color: rt.color }} />
            <p className="text-foreground text-lg" style={{ color: rt.color, fontFamily: "'JetBrains Mono', monospace" }}>{byType(rt.key)}</p>
            <p className="text-muted-foreground text-xs">{rt.label}</p>
            <p className="text-muted-foreground text-[10px]">${rt.price}/hr</p>
          </div>
        ))}
      </div>

      <div className="flex gap-0 border border-border rounded overflow-hidden w-fit">
        {(['all', 'active', 'expired'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 text-xs capitalize transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
            {f} ({f === 'all' ? sessions.length : sessions.filter(s => s.status === f).length})
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(session => {
          const rtype = REC_TYPES.find(t => t.key === session.type)!;
          const remaining = countdown[session.id] ?? Math.max(0, Math.round((new Date(session.end_time).getTime() - Date.now()) / 60000));
          return (
            <div key={session.id} className={`bg-card border rounded-lg p-4 space-y-3 ${session.status === 'active' ? 'border-primary/30' : 'border-border'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <rtype.icon size={16} style={{ color: rtype.color }} />
                  <span className="text-foreground text-sm">{rtype.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${session.status === 'active' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-gray-500/20 text-gray-400'}`}>{session.status}</span>
                  <button onClick={() => setDeleteId(session.id)} className="text-muted-foreground hover:text-red-400 transition-colors"><X size={12} /></button>
                </div>
              </div>
              <div className="space-y-1 text-xs">
                <p className="text-foreground">👤 {session.guest_name}</p>
                {session.staff_name && <p className="text-muted-foreground">Staff: {session.staff_name}</p>}
                <p className="text-muted-foreground flex items-center gap-1"><Clock size={10} /> {new Date(session.start_time).toLocaleTimeString()} → {new Date(session.end_time).toLocaleTimeString()}</p>
                <p className="text-muted-foreground">Duration: {session.duration_minutes} min</p>
                <p className="text-primary">${session.amount.toFixed(2)}</p>
              </div>
              {session.status === 'active' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Time remaining</span>
                    <span className={`${remaining <= 10 ? 'text-red-400' : 'text-emerald-500'}`} style={{ fontFamily: "'JetBrains Mono', monospace" }}>{remaining}m</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div className="h-1.5 rounded-full transition-all" style={{ width: `${Math.min(100, (remaining / session.duration_minutes) * 100)}%`, backgroundColor: remaining <= 10 ? '#EF4444' : rtype.color }} />
                  </div>
                  <button onClick={() => endSession(session.id)} className="w-full py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground flex items-center justify-center gap-1">
                    <X size={12} /> End Session Early
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>New Recreation Session</h2>
            <form onSubmit={handleNewSession} className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-2">Facility Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {REC_TYPES.map(rt => (
                    <button key={rt.key} type="button" onClick={() => setNewSession(p => ({ ...p, type: rt.key as any }))}
                      className={`p-2 border rounded text-xs flex flex-col items-center gap-1 transition-colors ${newSession.type === rt.key ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
                      <rt.icon size={16} style={{ color: newSession.type === rt.key ? '#C5A84A' : undefined }} />
                      {rt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Guest Name</label>
                <input required value={newSession.guest_name} onChange={e => setNewSession(p => ({ ...p, guest_name: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="John Smith" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Duration</label>
                <select value={newSession.duration} onChange={e => setNewSession(p => ({ ...p, duration: +e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  {[30, 60, 90, 120, 180, 240, 480, 1440].map(d => <option key={d} value={d}>{d >= 1440 ? '1 day' : d >= 60 ? `${d/60}h` : `${d}m`}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Assigned Staff (optional)</label>
                <input value={newSession.staff_name} onChange={e => setNewSession(p => ({ ...p, staff_name: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Staff name" />
              </div>
              <div className="bg-primary/10 border border-primary/20 rounded p-3 text-xs text-primary">
                Amount: ${(REC_TYPES.find(t => t.key === newSession.type)!.price * newSession.duration / 60).toFixed(2)}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Start Session</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Remove this recreation session record?" onConfirm={() => deleteSession(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
