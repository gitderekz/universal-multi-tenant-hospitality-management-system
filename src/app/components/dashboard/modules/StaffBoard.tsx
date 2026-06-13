import { useState } from 'react';
import { Megaphone, Plus, Pin, Trash2, X, Send } from 'lucide-react';
import { useDB, type StaffAnnouncement } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

const PRIORITY_COLORS: Record<StaffAnnouncement['priority'], string> = {
  low: '#6B7280', normal: '#4A8FD4', urgent: '#EF4444',
};

export function StaffBoard() {
  const { user } = useApp();
  const { staffAnnouncements, setStaffAnnouncements, departments, addAuditEntry } = useDB();
  const [showNew, setShowNew] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<'all' | StaffAnnouncement['priority']>('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [newAnn, setNewAnn] = useState({ title: '', body: '', priority: 'normal' as StaffAnnouncement['priority'], target_departments: [] as string[], pinned: false });

  const allDepts = departments.map(d => d.name);

  const filtered = staffAnnouncements.filter(a => {
    const matchPriority = priorityFilter === 'all' || a.priority === priorityFilter;
    const matchDept = deptFilter === 'all' || a.target_departments.includes(deptFilter) || a.target_departments.length === 0;
    return matchPriority && matchDept;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    const ann: StaffAnnouncement = {
      id: `sa-${Date.now()}`, ...newAnn,
      author: user?.name || '', author_id: user?.id || '',
      created_at: new Date().toISOString(),
    };
    setStaffAnnouncements(prev => [ann, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'ANNOUNCEMENT_POSTED', module: 'StaffBoard', target: newAnn.title, new_value: `Priority: ${newAnn.priority} · Departments: ${newAnn.target_departments.join(', ') || 'All'}` });
    toast.success('Announcement posted');
    setShowNew(false);
    setNewAnn({ title: '', body: '', priority: 'normal', target_departments: [], pinned: false });
  };

  const togglePin = (id: string) => {
    setStaffAnnouncements(prev => prev.map(a => a.id === id ? { ...a, pinned: !a.pinned } : a));
    toast.success('Pin toggled');
  };

  const deleteAnn = (id: string) => {
    setStaffAnnouncements(prev => prev.filter(a => a.id !== id));
    toast.success('Announcement removed');
    setDeleteId(null);
  };

  const toggleDept = (dept: string) => {
    setNewAnn(p => ({ ...p, target_departments: p.target_departments.includes(dept) ? p.target_departments.filter(d => d !== dept) : [...p.target_departments, dept] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Staff Communication Board</h1>
          <p className="text-muted-foreground text-sm">Internal announcements, shift handover notes, and team updates</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Post Announcement
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {(['urgent', 'normal', 'low'] as const).map(p => (
          <div key={p} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: PRIORITY_COLORS[p], fontFamily: "'JetBrains Mono', monospace" }}>{staffAnnouncements.filter(a => a.priority === p).length}</p>
            <p className="text-muted-foreground text-xs capitalize">{p}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="flex gap-0 border border-border rounded overflow-hidden">
          {(['all', 'urgent', 'normal', 'low'] as const).map(f => (
            <button key={f} onClick={() => setPriorityFilter(f)}
              className={`px-3 py-1.5 text-xs capitalize transition-colors ${priorityFilter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
              {f}
            </button>
          ))}
        </div>
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} className="bg-card border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none">
          <option value="all">All Departments</option>
          {allDepts.map(d => <option key={d}>{d}</option>)}
        </select>
      </div>

      {/* Announcements */}
      <div className="space-y-3">
        {sorted.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            <Megaphone size={32} className="mx-auto mb-2 opacity-30" />
            No announcements
          </div>
        )}
        {sorted.map(ann => (
          <div key={ann.id} className={`bg-card border rounded-lg p-4 space-y-2 ${ann.pinned ? 'border-primary/40 bg-primary/5' : 'border-border'} ${ann.priority === 'urgent' ? 'border-l-4 border-l-red-500' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  {ann.pinned && <Pin size={12} className="text-primary" />}
                  <span className="text-foreground text-sm">{ann.title}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: PRIORITY_COLORS[ann.priority], backgroundColor: `${PRIORITY_COLORS[ann.priority]}20` }}>{ann.priority}</span>
                  {ann.target_departments.length > 0 && (
                    <div className="flex gap-1 flex-wrap">
                      {ann.target_departments.slice(0, 3).map(d => <span key={d} className="text-[10px] text-muted-foreground border border-border px-1.5 py-0.5 rounded">{d}</span>)}
                      {ann.target_departments.length > 3 && <span className="text-[10px] text-muted-foreground">+{ann.target_departments.length - 3}</span>}
                    </div>
                  )}
                </div>
                <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap">{ann.body}</p>
                <div className="flex gap-3 text-xs text-muted-foreground mt-2">
                  <span>— {ann.author}</span>
                  <span>{new Date(ann.created_at).toLocaleString()}</span>
                </div>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button onClick={() => togglePin(ann.id)} className={`w-7 h-7 border rounded flex items-center justify-center transition-colors ${ann.pinned ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:text-primary'}`}>
                  <Pin size={11} />
                </button>
                <button onClick={() => setDeleteId(ann.id)} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><Trash2 size={11} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New announcement modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Post Announcement</h2>
            <form onSubmit={handlePost} className="space-y-3">
              <div><label className="text-xs text-muted-foreground block mb-1">Title *</label><input required value={newAnn.title} onChange={e => setNewAnn(p => ({ ...p, title: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Announcement title" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Message *</label><textarea required rows={5} value={newAnn.body} onChange={e => setNewAnn(p => ({ ...p, body: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none" placeholder="Announcement body..." /></div>
              <div>
                <label className="text-xs text-muted-foreground block mb-2">Priority</label>
                <div className="flex gap-2">
                  {(['low', 'normal', 'urgent'] as const).map(p => (
                    <button key={p} type="button" onClick={() => setNewAnn(x => ({ ...x, priority: p }))}
                      className={`flex-1 py-2 border rounded text-xs capitalize transition-colors ${newAnn.priority === p ? 'text-white' : 'border-border text-muted-foreground'}`}
                      style={newAnn.priority === p ? { backgroundColor: PRIORITY_COLORS[p], borderColor: PRIORITY_COLORS[p] } : {}}>{p}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-2">Target Departments (leave empty for all)</label>
                <div className="grid grid-cols-3 gap-1.5 max-h-36 overflow-y-auto">
                  {allDepts.map(dept => (
                    <button key={dept} type="button" onClick={() => toggleDept(dept)}
                      className={`py-1 border rounded text-xs transition-colors ${newAnn.target_departments.includes(dept) ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>{dept}</button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={newAnn.pinned} onChange={e => setNewAnn(p => ({ ...p, pinned: e.target.checked }))} className="w-4 h-4" />
                <span className="text-xs text-muted-foreground">Pin this announcement</span>
              </label>
              <div className="flex gap-2"><button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90 flex items-center justify-center gap-1"><Send size={14} />Post</button></div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Remove this announcement?" onConfirm={() => deleteAnn(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
