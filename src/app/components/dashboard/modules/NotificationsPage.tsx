import { useState } from 'react';
import { Bell, Plus, Send, Trash2, Eye, Filter } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';
import { type UserRole } from '../../../data/mockData';

const ROLE_OPTIONS: UserRole[] = ['super_admin', 'owner', 'manager', 'receptionist', 'cashier', 'accountant', 'stock_manager', 'waiter', 'cook', 'bartender', 'cleaner', 'security', 'room_service', 'tour_guide', 'supermarket_seller', 'gym_trainer', 'client'];
const TYPE_COLORS = { info: '#4A8FD4', success: '#52B788', warning: '#F59E0B', error: '#EF4444' };

export function NotificationsPage() {
  const { user } = useApp();
  const { sysNotifications, setSysNotifications, addAuditEntry } = useDB();

  const [showNew, setShowNew] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'info' | 'success' | 'warning' | 'error'>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newNotif, setNewNotif] = useState({
    title: '',
    message: '',
    type: 'info' as 'info' | 'success' | 'warning' | 'error',
    target: 'all' as 'all' | 'specific_role',
    targetRoles: [] as UserRole[],
  });

  const myNotifs = sysNotifications.filter(n => filterType === 'all' || n.type === filterType);
  const unreadCount = (n: typeof sysNotifications[0]) => sysNotifications.filter(nn => !nn.read_by.includes(user?.id || '')).length;

  const publishNotification = (e: React.FormEvent) => {
    e.preventDefault();
    const notif = {
      id: `sn-pub-${Date.now()}`,
      title: newNotif.title,
      message: newNotif.message,
      type: newNotif.type,
      target_roles: newNotif.target === 'all' ? 'all' as const : newNotif.targetRoles,
      created_by: user?.name || 'Admin',
      created_at: new Date().toISOString(),
      read_by: [],
    };
    setSysNotifications(prev => [notif, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'NOTIFICATION_PUBLISHED', module: 'Notifications', target: newNotif.title, new_value: `Target: ${newNotif.target === 'all' ? 'all users' : newNotif.targetRoles.join(', ')}` });
    toast.success('Notification published');
    setShowNew(false);
    setNewNotif({ title: '', message: '', type: 'info', target: 'all', targetRoles: [] });
  };

  const deleteNotif = (id: string) => {
    setSysNotifications(prev => prev.filter(n => n.id !== id));
    toast.success('Notification deleted');
    setDeleteId(null);
  };

  const toggleRole = (role: UserRole) => {
    setNewNotif(p => ({
      ...p,
      targetRoles: p.targetRoles.includes(role) ? p.targetRoles.filter(r => r !== role) : [...p.targetRoles, role],
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Notifications</h1>
          <p className="text-muted-foreground text-sm">Publish and manage system-wide notifications for all roles</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> Publish Notification
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total', value: sysNotifications.length, color: '#C5A84A' },
          { label: 'Info', value: sysNotifications.filter(n => n.type === 'info').length, color: '#4A8FD4' },
          { label: 'Warnings', value: sysNotifications.filter(n => n.type === 'warning').length, color: '#F59E0B' },
          { label: 'Success', value: sysNotifications.filter(n => n.type === 'success').length, color: '#52B788' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
            <p className="text-muted-foreground text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-1 flex-wrap">
        {(['all', 'info', 'success', 'warning', 'error'] as const).map(f => (
          <button key={f} onClick={() => setFilterType(f)}
            className={`px-3 py-1.5 border rounded text-xs capitalize transition-colors ${filterType === f ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Notifications list */}
      <div className="space-y-2">
        {myNotifs.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            <Bell size={32} className="mx-auto mb-2 opacity-30" />
            No notifications
          </div>
        )}
        {myNotifs.map(n => (
          <div key={n.id} className="bg-card border border-border rounded-lg p-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-3 h-3 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: TYPE_COLORS[n.type] }} />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-foreground text-sm">{n.title}</p>
                  <span className="text-xs px-1.5 py-0.5 rounded capitalize" style={{ color: TYPE_COLORS[n.type], backgroundColor: `${TYPE_COLORS[n.type]}15` }}>{n.type}</span>
                </div>
                <p className="text-muted-foreground text-xs mt-0.5">{n.message}</p>
                <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                  <span>By: {n.created_by}</span>
                  <span>{new Date(n.created_at).toLocaleString()}</span>
                  <span className="flex items-center gap-1">
                    <Eye size={9} /> {n.read_by.length} read
                  </span>
                  <span>Target: {n.target_roles === 'all' ? 'Everyone' : (n.target_roles as UserRole[]).map(r => r.replace(/_/g, ' ')).join(', ')}</span>
                </div>
              </div>
            </div>
            <button onClick={() => setDeleteId(n.id)} className="text-muted-foreground hover:text-red-400 transition-colors flex-shrink-0">
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Publish notification modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Publish Notification</h2>
            <form onSubmit={publishNotification} className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Title</label>
                <input required value={newNotif.title} onChange={e => setNewNotif(p => ({ ...p, title: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Notification title" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Message</label>
                <textarea required rows={3} value={newNotif.message} onChange={e => setNewNotif(p => ({ ...p, message: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none" placeholder="Notification message..." />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-2">Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['info', 'success', 'warning', 'error'] as const).map(t => (
                    <button key={t} type="button" onClick={() => setNewNotif(p => ({ ...p, type: t }))}
                      className={`py-2 border rounded text-xs capitalize transition-colors ${newNotif.type === t ? 'text-white' : 'border-border text-muted-foreground hover:border-opacity-50'}`}
                      style={newNotif.type === t ? { backgroundColor: TYPE_COLORS[t], borderColor: TYPE_COLORS[t] } : {}}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-2">Target Audience</label>
                <div className="flex gap-2 mb-3">
                  {(['all', 'specific_role'] as const).map(t => (
                    <button key={t} type="button" onClick={() => setNewNotif(p => ({ ...p, target: t }))}
                      className={`flex-1 py-2 border rounded text-xs transition-colors ${newNotif.target === t ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                      {t === 'all' ? 'All Users' : 'Specific Roles'}
                    </button>
                  ))}
                </div>
                {newNotif.target === 'specific_role' && (
                  <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto">
                    {ROLE_OPTIONS.map(role => (
                      <button key={role} type="button" onClick={() => toggleRole(role)}
                        className={`py-1.5 border rounded text-[10px] capitalize transition-colors text-left px-2 ${newNotif.targetRoles.includes(role) ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                        {role.replace(/_/g, ' ')}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90 flex items-center justify-center gap-1">
                  <Send size={14} /> Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Delete this notification permanently?" onConfirm={() => deleteNotif(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
