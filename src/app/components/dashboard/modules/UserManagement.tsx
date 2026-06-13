import { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Shield, CheckCircle, X } from 'lucide-react';
import { DEMO_USERS, type User as UserType, type UserRole } from '../../../data/mockData';
import { useDB } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';

const ROLE_COLORS: Record<string, string> = {
  super_admin: '#EF4444', system_developer: '#A855F7', owner: '#C5A84A',
  manager: '#4A8FD4', receptionist: '#52B788', cashier: '#06B6D4',
  accountant: '#F59E0B', stock_manager: '#84CC16', waiter: '#FB923C',
  cook: '#EF4444', bartender: '#A855F7', cleaner: '#6B7280',
  security: '#EF4444', dj: '#A855F7', gym_trainer: '#52B788', masseuse: '#F59E0B',
  swimming_guide: '#4A8FD4', tour_guide: '#52B788', supermarket_seller: '#C5A84A',
  room_service: '#4A8FD4', client: '#6B7280', laundry_staff: '#4A8FD4',
};

const ALL_ROLES: UserRole[] = ['manager', 'receptionist', 'cashier', 'accountant', 'stock_manager', 'waiter', 'cook', 'bartender', 'cleaner', 'laundry_staff', 'security', 'dj', 'gym_trainer', 'masseuse', 'swimming_guide', 'tour_guide', 'supermarket_seller', 'room_service', 'client'];

export function UserManagement() {
  const { user } = useApp();
  const { addAuditEntry } = useDB();
  const [users, setUsers] = useState<UserType[]>(DEMO_USERS);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showNew, setShowNew] = useState(false);
  const [editUser, setEditUser] = useState<UserType | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'waiter' as UserRole, phone: '' });

  const allRoles = Array.from(new Set(users.map(u => u.role)));
  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()) || u.phone.includes(search);
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const matchStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (editUser) {
      setUsers(prev => prev.map(u => u.id === editUser.id ? { ...u, ...newUser } : u));
      addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'USER_UPDATED', module: 'UserManagement', target: newUser.name, new_value: newUser.role });
      toast.success(`User ${newUser.name} updated`);
      setEditUser(null);
    } else {
      const newU: UserType = {
        id: `u-${Date.now()}`, ...newUser,
        hotel_id: 'hotel-1', branch_id: 'branch-1',
        status: 'active', created_at: new Date().toISOString().split('T')[0],
      };
      setUsers(prev => [newU, ...prev]);
      addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'USER_CREATED', module: 'UserManagement', target: newUser.name, new_value: newUser.role });
      toast.success(`User ${newUser.name} created`);
    }
    setShowNew(false);
    setNewUser({ name: '', email: '', password: '', role: 'waiter', phone: '' });
  };

  const toggleStatus = (id: string) => {
    const u = users.find(x => x.id === id);
    setUsers(prev => prev.map(x => x.id === id ? { ...x, status: x.status === 'active' ? 'inactive' as const : 'active' as const } : x));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'USER_STATUS_TOGGLED', module: 'UserManagement', target: u?.name || '', new_value: u?.status === 'active' ? 'inactive' : 'active' });
    toast.success('User status updated');
  };

  const deleteUser = (id: string) => {
    const u = users.find(x => x.id === id);
    setUsers(prev => prev.filter(x => x.id !== id));
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action: 'USER_DELETED', module: 'UserManagement', target: u?.name || '' });
    toast.success('User removed');
    setDeleteId(null);
  };

  const openEdit = (u: UserType) => {
    setEditUser(u);
    setNewUser({ name: u.name, email: u.email, password: '', role: u.role, phone: u.phone });
    setShowNew(true);
  };

  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Role', 'Phone', 'Status', 'Created'];
    const rows = users.map(u => [u.name, u.email, u.role, u.phone, u.status, u.created_at]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `users-${new Date().toISOString().split('T')[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success('Users exported to CSV');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>User Management</h1>
          <p className="text-muted-foreground text-sm">Manage staff accounts, roles, and permissions</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="px-3 py-2 border border-border rounded text-xs text-muted-foreground hover:text-foreground">↓ CSV</button>
          <button onClick={() => { setShowNew(true); setEditUser(null); setNewUser({ name: '', email: '', password: '', role: 'waiter', phone: '' }); }}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">
            <Plus size={14} /> Add User
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Staff', value: users.length, color: '#C5A84A' },
          { label: 'Active', value: users.filter(u => u.status === 'active').length, color: '#52B788' },
          { label: 'Inactive', value: users.filter(u => u.status === 'inactive').length, color: '#EF4444' },
          { label: 'Roles', value: new Set(users.map(u => u.role)).size, color: '#4A8FD4' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-lg p-3 text-center">
            <p className="text-xl" style={{ color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</p>
            <p className="text-muted-foreground text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* RBAC matrix */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Shield size={14} className="text-primary" />
          <h3 className="text-foreground text-sm">RBAC — Role Permission Matrix</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="text-xs min-w-max">
            <thead>
              <tr>
                <th className="text-left pr-4 py-1.5 text-muted-foreground">Module</th>
                {['super_admin', 'owner', 'manager', 'receptionist', 'cashier', 'accountant', 'waiter', 'cook', 'bartender'].map(r => (
                  <th key={r} className="px-2 py-1.5 text-center text-muted-foreground capitalize" style={{ color: ROLE_COLORS[r] }}>{r.replace('_', ' ')}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {['Reception', 'Cashier', 'Restaurant', 'Kitchen', 'Bar', 'Rooms', 'Recreation', 'Conference', 'Accounting', 'Reports', 'Users', 'Settings'].map(mod => (
                <tr key={mod} className="border-t border-border">
                  <td className="text-foreground pr-4 py-1.5">{mod}</td>
                  {['super_admin', 'owner', 'manager', 'receptionist', 'cashier', 'accountant', 'waiter', 'cook', 'bartender'].map(r => {
                    const hasAccess = ['super_admin', 'owner'].includes(r) ||
                      (r === 'manager') ||
                      (r === 'receptionist' && ['Reception', 'Rooms'].includes(mod)) ||
                      (r === 'cashier' && ['Cashier'].includes(mod)) ||
                      (r === 'accountant' && ['Accounting', 'Reports'].includes(mod)) ||
                      (r === 'waiter' && ['Restaurant'].includes(mod)) ||
                      (r === 'cook' && ['Kitchen'].includes(mod)) ||
                      (r === 'bartender' && ['Bar'].includes(mod));
                    return (
                      <td key={r} className="px-2 py-1.5 text-center">
                        {hasAccess ? <CheckCircle size={12} className="mx-auto text-emerald-500" /> : <X size={12} className="mx-auto text-muted/30 opacity-30" />}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email or phone..."
            className="w-full bg-card border border-border rounded text-sm px-3 py-2 pl-8 text-foreground focus:outline-none" />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
          className="bg-card border border-border rounded text-xs px-2 py-2 text-foreground focus:outline-none capitalize">
          <option value="all">All Roles</option>
          {allRoles.map(r => <option key={r} value={r} className="capitalize">{r.replace(/_/g, ' ')}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="bg-card border border-border rounded text-xs px-2 py-2 text-foreground focus:outline-none">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Users table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-border">
            <tr className="text-muted-foreground text-xs uppercase tracking-wider">
              <th className="text-left px-4 py-3">User</th>
              <th className="text-left px-4 py-3">Role</th>
              <th className="text-left px-4 py-3 hidden sm:table-cell">Phone</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3 hidden md:table-cell">Since</th>
              <th className="text-left px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs flex-shrink-0">{u.name[0]}</div>
                    <div>
                      <p className="text-foreground text-xs">{u.name}</p>
                      <p className="text-muted-foreground text-[10px]">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ color: ROLE_COLORS[u.role] || '#6B7280', backgroundColor: `${ROLE_COLORS[u.role] || '#6B7280'}20` }}>
                    {u.role.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">{u.phone}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleStatus(u.id)} className={`text-xs px-2 py-0.5 rounded-full cursor-pointer hover:opacity-80 ${u.status === 'active' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-gray-500/20 text-gray-400'}`}>
                    {u.status}
                  </button>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">{u.created_at}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(u)} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"><Edit2 size={11} /></button>
                    <button onClick={() => setDeleteId(u.id)} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400 transition-colors"><Trash2 size={11} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-4 py-2 border-t border-border text-xs text-muted-foreground">Showing {filtered.length} of {users.length} users</div>
      </div>

      {/* New/Edit user modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h2 className="text-foreground mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>{editUser ? 'Edit User' : 'Add New User'}</h2>
            <form onSubmit={handleCreateUser} className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Full Name</label>
                <input required value={newUser.name} onChange={e => setNewUser(p => ({ ...p, name: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="John Smith" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Email</label>
                <input type="email" required value={newUser.email} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Phone</label>
                <input value={newUser.phone} onChange={e => setNewUser(p => ({ ...p, phone: e.target.value }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Role</label>
                <select required value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value as UserRole }))}
                  className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">
                  {ALL_ROLES.map(r => <option key={r} value={r} className="capitalize">{r.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              {!editUser && (
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Temporary Password</label>
                  <input type="password" required value={newUser.password} onChange={e => setNewUser(p => ({ ...p, password: e.target.value }))}
                    className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Min. 8 characters" minLength={8} />
                </div>
              )}
              <div className="flex gap-2">
                <button type="button" onClick={() => { setShowNew(false); setEditUser(null); }} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">{editUser ? 'Save Changes' : 'Create User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteId !== null} message={`Delete user "${users.find(u => u.id === deleteId)?.name}"? This cannot be undone.`} onConfirm={() => deleteUser(deleteId!)} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
