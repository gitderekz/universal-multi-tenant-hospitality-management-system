import { useState } from 'react';
import { Wrench, Plus, AlertTriangle, CheckCircle, Clock, X } from 'lucide-react';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { SearchableSelect } from '../../ui/SearchableSelect';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

type Priority = 'low' | 'medium' | 'high' | 'critical';
type MStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';

interface MaintenanceRequest {
  id: string; title: string; description: string; location: string; category: string;
  priority: Priority; status: MStatus; reported_by: string; assigned_to: string;
  created_at: string; resolved_at?: string; estimated_cost?: number;
}

const PRIORITY_COLORS: Record<Priority, string> = { low: '#52B788', medium: '#F59E0B', high: '#EF4444', critical: '#A855F7' };
const STATUS_COLORS: Record<MStatus, string> = { open: '#F59E0B', in_progress: '#4A8FD4', completed: '#52B788', cancelled: '#6B7280' };

const SAMPLE_REQUESTS: MaintenanceRequest[] = [
  { id: 'mr1', title: 'AC Not Cooling', description: 'Room 101 air conditioner not reaching target temperature', location: 'Room 101', category: 'HVAC', priority: 'high', status: 'in_progress', reported_by: 'John Smith (Guest)', assigned_to: 'Maintenance Team', created_at: '2026-06-10T09:00:00', estimated_cost: 150 },
  { id: 'mr2', title: 'Leaking Faucet', description: 'Bathroom faucet in Room 302 dripping continuously', location: 'Room 302', category: 'Plumbing', priority: 'medium', status: 'open', reported_by: 'Dr. Nkrumah (Guest)', assigned_to: '', created_at: '2026-06-11T08:30:00', estimated_cost: 50 },
  { id: 'mr3', title: 'Restaurant Light Flickering', description: 'Ceiling lights in main dining area flickering intermittently', location: 'Restaurant', category: 'Electrical', priority: 'medium', status: 'open', reported_by: 'Grace Odinga', assigned_to: '', created_at: '2026-06-11T10:00:00' },
  { id: 'mr4', title: 'Gym Treadmill #3 Broken', description: 'Treadmill belt slipping and making loud noise', location: 'Gym', category: 'Equipment', priority: 'high', status: 'in_progress', reported_by: 'Trainer Mike', assigned_to: 'Equipment Technician', created_at: '2026-06-09T14:00:00', estimated_cost: 300 },
  { id: 'mr5', title: 'Pool Pump Maintenance', description: 'Scheduled annual maintenance for pool filtration pump', location: 'Swimming Pool', category: 'Preventive', priority: 'low', status: 'completed', reported_by: 'System Scheduler', assigned_to: 'Pool Technician', created_at: '2026-06-08T07:00:00', resolved_at: '2026-06-08T12:00:00', estimated_cost: 200 },
];

const CATEGORIES = ['HVAC', 'Plumbing', 'Electrical', 'Equipment', 'Structural', 'Preventive', 'Pest Control', 'Elevator', 'Other'];
const STAFF = ['Maintenance Team', 'Equipment Technician', 'Pool Technician', 'Electrician', 'Plumber', 'HVAC Specialist'];

export function Maintenance() {
  const { user } = useApp();
  const { rooms, addAuditEntry } = useDB();
  const [requests, setRequests] = useState<MaintenanceRequest[]>(SAMPLE_REQUESTS);
  const [showNew, setShowNew] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | MStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newReq, setNewReq] = useState({ title: '', description: '', location: '', category: 'Plumbing', priority: 'medium' as Priority, assigned_to: '', estimated_cost: 0 });

  const roomOptions = rooms.map(r => ({ value: `Room ${r.number}`, label: `Room ${r.number}`, sublabel: r.type }));
  const locationOptions = [
    ...roomOptions,
    ...['Restaurant', 'Bar', 'Kitchen', 'Swimming Pool', 'Gym', 'Lobby', 'Conference Hall', 'Stadium', 'Laundry', 'Supermarket', 'Parking'].map(l => ({ value: l, label: l }))
  ];

  const filtered = requests.filter(r => {
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchPriority = priorityFilter === 'all' || r.priority === priorityFilter;
    return matchStatus && matchPriority;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const req: MaintenanceRequest = {
      id: `mr-${Date.now()}`, ...newReq,
      status: 'open', reported_by: user?.name || 'Staff',
      created_at: new Date().toISOString(),
      estimated_cost: newReq.estimated_cost || undefined,
    };
    setRequests(prev => [req, ...prev]);
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'MAINTENANCE_REQUEST_CREATED', module: 'Maintenance', target: `${newReq.title} — ${newReq.location}`, new_value: `Priority: ${newReq.priority}` });
    toast.success('Maintenance request submitted');
    setShowNew(false);
    setNewReq({ title: '', description: '', location: '', category: 'Plumbing', priority: 'medium', assigned_to: '', estimated_cost: 0 });
  };

  const updateStatus = (id: string, status: MStatus) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status, resolved_at: status === 'completed' ? new Date().toISOString() : undefined } : r));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'MAINTENANCE_STATUS_UPDATED', module: 'Maintenance', target: requests.find(r => r.id === id)?.title || '', new_value: status });
    toast.success(`Status updated to ${status}`);
  };

  const assignStaff = (id: string, staff: string) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, assigned_to: staff, status: 'in_progress' } : r));
    toast.success(`Assigned to ${staff}`);
  };

  const openCount = requests.filter(r => r.status === 'open').length;
  const inProgressCount = requests.filter(r => r.status === 'in_progress').length;
  const criticalCount = requests.filter(r => r.priority === 'critical' || r.priority === 'high').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>Maintenance</h1>
          <p className="text-muted-foreground text-sm">Track and manage all maintenance requests and repairs</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
          <Plus size={14} /> New Request
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Open', value: openCount, color: '#F59E0B', icon: AlertTriangle },
          { label: 'In Progress', value: inProgressCount, color: '#4A8FD4', icon: Clock },
          { label: 'High/Critical', value: criticalCount, color: '#EF4444', icon: AlertTriangle },
          { label: 'Completed', value: requests.filter(r => r.status === 'completed').length, color: '#52B788', icon: CheckCircle },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 flex items-center gap-3">
            <s.icon size={18} style={{ color: s.color }} className="flex-shrink-0" />
            <div>
              <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
              <p className="text-muted-foreground text-xs">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="flex gap-0 border border-border rounded overflow-hidden">
          {(['all', 'open', 'in_progress', 'completed', 'cancelled'] as const).map(s => (
            <button key={s} onClick={() => setStatusFilter(s as any)}
              className={`px-3 py-1.5 text-xs capitalize transition-colors ${statusFilter === s ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}>
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>
        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value as any)}
          className="bg-card border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none capitalize">
          {['all', 'low', 'medium', 'high', 'critical'].map(p => <option key={p} value={p} className="capitalize">{p === 'all' ? 'All Priorities' : p}</option>)}
        </select>
      </div>

      {/* Request cards */}
      <div className="space-y-3">
        {filtered.map(req => (
          <div key={req.id} className={`bg-card border rounded-lg p-4 ${req.priority === 'critical' ? 'border-purple-500/40' : req.priority === 'high' ? 'border-red-500/30' : 'border-border'}`}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-foreground text-sm">{req.title}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: PRIORITY_COLORS[req.priority], backgroundColor: `${PRIORITY_COLORS[req.priority]}20` }}>{req.priority}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: STATUS_COLORS[req.status], backgroundColor: `${STATUS_COLORS[req.status]}20` }}>{req.status.replace('_', ' ')}</span>
                  <span className="text-xs text-muted-foreground border border-border px-1.5 py-0.5 rounded">{req.category}</span>
                </div>
                <p className="text-muted-foreground text-xs">{req.description}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span>📍 {req.location}</span>
                  <span>👤 {req.reported_by}</span>
                  {req.assigned_to && <span>🔧 {req.assigned_to}</span>}
                  {req.estimated_cost && <span className="text-primary">Est: ${req.estimated_cost}</span>}
                  <span>🕐 {new Date(req.created_at).toLocaleString()}</span>
                  {req.resolved_at && <span className="text-emerald-500">✓ Resolved: {new Date(req.resolved_at).toLocaleString()}</span>}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                {req.status === 'open' && (
                  <>
                    <select onChange={e => e.target.value && assignStaff(req.id, e.target.value)} defaultValue=""
                      className="bg-background border border-border rounded text-xs px-2 py-1.5 text-foreground focus:outline-none">
                      <option value="">Assign staff...</option>
                      {STAFF.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={() => updateStatus(req.id, 'in_progress')} className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs hover:bg-blue-700">Start Work</button>
                  </>
                )}
                {req.status === 'in_progress' && (
                  <button onClick={() => updateStatus(req.id, 'completed')} className="px-3 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700 flex items-center gap-1">
                    <CheckCircle size={12} /> Mark Complete
                  </button>
                )}
                {(req.status === 'open' || req.status === 'in_progress') && (
                  <button onClick={() => updateStatus(req.id, 'cancelled')} className="px-3 py-1.5 border border-border rounded text-xs text-muted-foreground hover:text-foreground">Cancel</button>
                )}
                <button onClick={() => setDeleteId(req.id)} className="px-3 py-1.5 border border-red-500/20 rounded text-xs text-red-400 hover:bg-red-500/10">Delete</button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            <Wrench size={32} className="mx-auto mb-2 opacity-30" />
            No maintenance requests in this filter
          </div>
        )}
      </div>

      {/* New request modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>New Maintenance Request</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Issue Title *</label>
                <input required value={newReq.title} onChange={e => setNewReq(p => ({ ...p, title: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="e.g. AC Not Working" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Description</label>
                <textarea rows={3} value={newReq.description} onChange={e => setNewReq(p => ({ ...p, description: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none resize-none" placeholder="Describe the problem in detail..." />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Location *</label>
                <SearchableSelect options={locationOptions} value={newReq.location} onChange={v => setNewReq(p => ({ ...p, location: v }))} placeholder="Select or type location..." required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Category</label>
                  <select value={newReq.category} onChange={e => setNewReq(p => ({ ...p, category: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Priority</label>
                  <select value={newReq.priority} onChange={e => setNewReq(p => ({ ...p, priority: e.target.value as Priority }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                    {['low', 'medium', 'high', 'critical'].map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Assign To (optional)</label>
                  <select value={newReq.assigned_to} onChange={e => setNewReq(p => ({ ...p, assigned_to: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                    <option value="">-- Not assigned --</option>
                    {STAFF.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Estimated Cost ($)</label>
                  <input type="number" value={newReq.estimated_cost || ''} onChange={e => setNewReq(p => ({ ...p, estimated_cost: +e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="0.00" />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message="Delete this maintenance request permanently?" onConfirm={() => { setRequests(prev => prev.filter(r => r.id !== deleteId)); setDeleteId(null); toast.success('Request deleted'); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
