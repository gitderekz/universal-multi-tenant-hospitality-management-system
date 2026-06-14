import { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X, BedDouble, Table2, Tag, Package, Truck, Building2, Shield, CheckCircle } from 'lucide-react';
import { useDB, type ItemCategory, type Unit, type Supplier, type Department, type RoleDefinition } from '../../../context/DatabaseContext';
import { useApp } from '../../../context/AppContext';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { toast } from 'sonner';
import type { Room, Table } from '../../../data/mockData';

type SetupTab = 'rooms' | 'tables' | 'categories' | 'units' | 'suppliers' | 'departments' | 'roles';

export function SystemSetup() {
  const { user } = useApp();
  const { rooms, setRooms, tables, setTables, categories, setCategories, units, setUnits, suppliers, setSuppliers, departments, setDepartments, roleDefinitions, setRoleDefinitions, addAuditEntry } = useDB();

  const [activeTab, setActiveTab] = useState<SetupTab>('rooms');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; type: SetupTab } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Room form
  const [roomForm, setRoomForm] = useState<Partial<Room>>({});
  const [showRoomForm, setShowRoomForm] = useState(false);

  // Table form
  const [tableForm, setTableForm] = useState<Partial<Table>>({});
  const [showTableForm, setShowTableForm] = useState(false);

  // Category form
  const [catForm, setCatForm] = useState({ name: '', description: '', color: '#52B788' });
  const [showCatForm, setShowCatForm] = useState(false);

  // Unit form
  const [unitForm, setUnitForm] = useState({ name: '', abbreviation: '' });
  const [showUnitForm, setShowUnitForm] = useState(false);

  // Role form
  const [roleForm, setRoleForm] = useState({ name: '', label: '', description: '', color: '#4A8FD4', permissions: [] as string[] });
  const [showRoleForm, setShowRoleForm] = useState(false);

  // Supplier form
  const [supForm, setSupForm] = useState({ name: '', email: '', phone: '', address: '', category: '' });
  const [showSupForm, setShowSupForm] = useState(false);

  // Department form
  const [deptForm, setDeptForm] = useState({ name: '', head: '', description: '' });
  const [showDeptForm, setShowDeptForm] = useState(false);

  const audit = (action: string, target: string) => {
    addAuditEntry({ user: user?.name || '', user_id: user?.id || '', role: user?.role || '', action, module: 'SystemSetup', target });
  };

  const deleteItem = () => {
    if (!deleteTarget) return;
    const { id, type } = deleteTarget;
    switch (type) {
      case 'rooms': setRooms(prev => prev.filter(r => r.id !== id)); audit('ROOM_DELETED', `Room ID: ${id}`); break;
      case 'tables': setTables(prev => prev.filter(t => t.id !== id)); audit('TABLE_DELETED', `Table ID: ${id}`); break;
      case 'categories': setCategories(prev => prev.filter(c => c.id !== id)); audit('CATEGORY_DELETED', `Category ID: ${id}`); break;
      case 'units': setUnits(prev => prev.filter(u => u.id !== id)); audit('UNIT_DELETED', `Unit ID: ${id}`); break;
      case 'suppliers': setSuppliers(prev => prev.filter(s => s.id !== id)); audit('SUPPLIER_DELETED', `Supplier ID: ${id}`); break;
      case 'departments': setDepartments(prev => prev.filter(d => d.id !== id)); audit('DEPT_DELETED', `Dept ID: ${id}`); break;
      case 'roles': setRoleDefinitions(prev => prev.filter(r => r.id !== id)); audit('ROLE_DELETED', `Role ID: ${id}`); break;
    }
    toast.success('Record deleted');
    setDeleteTarget(null);
  };

  const addRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setRoleDefinitions(prev => prev.map(r => r.id === editingId ? { ...r, ...roleForm } : r));
      audit('ROLE_UPDATED', roleForm.name);
    } else {
      setRoleDefinitions(prev => [...prev, { id: `role-${Date.now()}`, ...roleForm }]);
      audit('ROLE_CREATED', roleForm.name);
    }
    toast.success('Role saved');
    setRoleForm({ name: '', label: '', description: '', color: '#4A8FD4', permissions: [] });
    setShowRoleForm(false); setEditingId(null);
  };

  const addRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const room: Room = {
      id: `r-${Date.now()}`, number: roomForm.number!, type: roomForm.type as any || 'standard',
      floor: roomForm.floor || 1, status: 'vacant', price: roomForm.price || 0,
      capacity: roomForm.capacity || 2, amenities: [], description: roomForm.description || '',
    };
    if (editingId) {
      setRooms(prev => prev.map(r => r.id === editingId ? { ...r, ...roomForm } : r));
      audit('ROOM_UPDATED', `Room ${roomForm.number}`);
    } else {
      setRooms(prev => [...prev, room]);
      audit('ROOM_CREATED', `Room ${roomForm.number}`);
    }
    toast.success(`Room ${editingId ? 'updated' : 'added'}`);
    setRoomForm({}); setShowRoomForm(false); setEditingId(null);
  };

  const addTable = (e: React.FormEvent) => {
    e.preventDefault();
    const table: Table = { id: `t-${Date.now()}`, number: tableForm.number!, capacity: tableForm.capacity || 4, status: 'available', section: tableForm.section as any || 'indoor' };
    if (editingId) {
      setTables(prev => prev.map(t => t.id === editingId ? { ...t, ...tableForm } : t));
      audit('TABLE_UPDATED', `Table ${tableForm.number}`);
    } else {
      setTables(prev => [...prev, table]);
      audit('TABLE_CREATED', `Table ${tableForm.number}`);
    }
    toast.success(`Table ${editingId ? 'updated' : 'added'}`);
    setTableForm({}); setShowTableForm(false); setEditingId(null);
  };

  const addCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cat: ItemCategory = { id: `cat-${Date.now()}`, ...catForm };
    if (editingId) {
      setCategories(prev => prev.map(c => c.id === editingId ? { ...c, ...catForm } : c));
    } else {
      setCategories(prev => [...prev, cat]);
    }
    audit(`CATEGORY_${editingId ? 'UPDATED' : 'CREATED'}`, catForm.name);
    toast.success('Category saved'); setCatForm({ name: '', description: '', color: '#52B788' }); setShowCatForm(false); setEditingId(null);
  };

  const addUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setUnits(prev => prev.map(u => u.id === editingId ? { ...u, ...unitForm } : u));
    } else {
      setUnits(prev => [...prev, { id: `u-${Date.now()}`, ...unitForm }]);
    }
    audit(`UNIT_${editingId ? 'UPDATED' : 'CREATED'}`, unitForm.name);
    toast.success('Unit saved'); setUnitForm({ name: '', abbreviation: '' }); setShowUnitForm(false); setEditingId(null);
  };

  const addSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setSuppliers(prev => prev.map(s => s.id === editingId ? { ...s, ...supForm } : s));
    } else {
      setSuppliers(prev => [...prev, { id: `s-${Date.now()}`, ...supForm }]);
    }
    audit(`SUPPLIER_${editingId ? 'UPDATED' : 'CREATED'}`, supForm.name);
    toast.success('Supplier saved'); setSupForm({ name: '', email: '', phone: '', address: '', category: '' }); setShowSupForm(false); setEditingId(null);
  };

  const addDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setDepartments(prev => prev.map(d => d.id === editingId ? { ...d, ...deptForm } : d));
    } else {
      setDepartments(prev => [...prev, { id: `d-${Date.now()}`, ...deptForm }]);
    }
    audit(`DEPT_${editingId ? 'UPDATED' : 'CREATED'}`, deptForm.name);
    toast.success('Department saved'); setDeptForm({ name: '', head: '', description: '' }); setShowDeptForm(false); setEditingId(null);
  };

  const TABS = [
    { key: 'rooms' as SetupTab, icon: BedDouble, label: 'Rooms', count: rooms.length },
    { key: 'tables' as SetupTab, icon: Table2, label: 'Tables', count: tables.length },
    { key: 'categories' as SetupTab, icon: Tag, label: 'Item Categories', count: categories.length },
    { key: 'units' as SetupTab, icon: Package, label: 'Units', count: units.length },
    { key: 'suppliers' as SetupTab, icon: Truck, label: 'Suppliers', count: suppliers.length },
    { key: 'departments' as SetupTab, icon: Building2, label: 'Departments', count: departments.length },
    { key: 'roles' as SetupTab, icon: Shield, label: 'Roles & Permissions', count: roleDefinitions.length },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-foreground" style={{ fontFamily: "'Playfair Display', serif" }}>System Setup</h1>
        <p className="text-muted-foreground text-sm">Configure master data — rooms, tables, categories, units, suppliers, and departments</p>
      </div>

      <div className="bg-primary/10 border border-primary/20 rounded p-3 text-xs text-primary">
        ⚙️ This is your first-time setup area. Configure all master data before using the system modules. These records power all dropdowns and forms across the platform.
      </div>

      {/* Tab grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex flex-col items-center gap-1.5 p-3 border rounded transition-colors ${activeTab === t.key ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30 hover:text-foreground'}`}>
            <t.icon size={18} />
            <span className="text-[10px] text-center">{t.label}</span>
            <span className="text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{t.count}</span>
          </button>
        ))}
      </div>

      {/* ──── ROOMS ──── */}
      {activeTab === 'rooms' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button onClick={() => { setRoomForm({}); setEditingId(null); setShowRoomForm(true); }} className="flex items-center gap-1 px-3 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
              <Plus size={12} /> Add Room
            </button>
          </div>
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
                <tr><th className="text-left px-4 py-3">Room #</th><th className="text-left px-4 py-3">Type</th><th className="text-left px-4 py-3">Floor</th><th className="text-left px-4 py-3">Price</th><th className="text-left px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
              </thead>
              <tbody>
                {rooms.map(r => (
                  <tr key={r.id} className="border-b border-border hover:bg-muted/50">
                    <td className="px-4 py-3 text-xs text-foreground">Room {r.number}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground capitalize">{r.type}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{r.floor}</td>
                    <td className="px-4 py-3 text-xs text-primary">${r.price}/night</td>
                    <td className="px-4 py-3"><span className="text-xs text-muted-foreground capitalize">{r.status}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 justify-center">
                        <button onClick={() => { setRoomForm(r); setEditingId(r.id); setShowRoomForm(true); }} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-primary"><Edit2 size={11} /></button>
                        <button onClick={() => setDeleteTarget({ id: r.id, type: 'rooms' })} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><Trash2 size={11} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ──── TABLES ──── */}
      {activeTab === 'tables' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button onClick={() => { setTableForm({}); setEditingId(null); setShowTableForm(true); }} className="flex items-center gap-1 px-3 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
              <Plus size={12} /> Add Table
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {tables.map(t => (
              <div key={t.id} className="bg-card border border-border rounded p-4 flex items-center justify-between">
                <div>
                  <p className="text-foreground text-sm">Table {t.number}</p>
                  <p className="text-muted-foreground text-xs">{t.capacity} seats · {t.section}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${t.status === 'available' ? 'text-emerald-500' : 'text-yellow-500'}`}>{t.status}</span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setTableForm(t); setEditingId(t.id); setShowTableForm(true); }} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-primary"><Edit2 size={11} /></button>
                  <button onClick={() => setDeleteTarget({ id: t.id, type: 'tables' })} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><Trash2 size={11} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ──── CATEGORIES ──── */}
      {activeTab === 'categories' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button onClick={() => { setCatForm({ name: '', description: '', color: '#52B788' }); setEditingId(null); setShowCatForm(true); }} className="flex items-center gap-1 px-3 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
              <Plus size={12} /> Add Category
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map(c => (
              <div key={c.id} className="bg-card border border-border rounded p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="text-foreground text-sm">{c.name}</span>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setCatForm({ name: c.name, description: c.description, color: c.color }); setEditingId(c.id); setShowCatForm(true); }} className="w-6 h-6 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-primary"><Edit2 size={10} /></button>
                    <button onClick={() => setDeleteTarget({ id: c.id, type: 'categories' })} className="w-6 h-6 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><Trash2 size={10} /></button>
                  </div>
                </div>
                <p className="text-muted-foreground text-xs">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ──── UNITS ──── */}
      {activeTab === 'units' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button onClick={() => { setUnitForm({ name: '', abbreviation: '' }); setEditingId(null); setShowUnitForm(true); }} className="flex items-center gap-1 px-3 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
              <Plus size={12} /> Add Unit
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {units.map(u => (
              <div key={u.id} className="bg-card border border-border rounded p-3 flex items-center justify-between">
                <div>
                  <p className="text-foreground text-sm">{u.name}</p>
                  <p className="text-muted-foreground text-xs">{u.abbreviation}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setUnitForm({ name: u.name, abbreviation: u.abbreviation }); setEditingId(u.id); setShowUnitForm(true); }} className="w-6 h-6 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-primary"><Edit2 size={10} /></button>
                  <button onClick={() => setDeleteTarget({ id: u.id, type: 'units' })} className="w-6 h-6 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><Trash2 size={10} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ──── SUPPLIERS ──── */}
      {activeTab === 'suppliers' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button onClick={() => { setSupForm({ name: '', email: '', phone: '', address: '', category: '' }); setEditingId(null); setShowSupForm(true); }} className="flex items-center gap-1 px-3 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
              <Plus size={12} /> Add Supplier
            </button>
          </div>
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
                <tr><th className="text-left px-4 py-3">Name</th><th className="text-left px-4 py-3">Category</th><th className="text-left px-4 py-3 hidden sm:table-cell">Email</th><th className="text-left px-4 py-3 hidden md:table-cell">Phone</th><th className="px-4 py-3">Actions</th></tr>
              </thead>
              <tbody>
                {suppliers.map(s => (
                  <tr key={s.id} className="border-b border-border hover:bg-muted/50">
                    <td className="px-4 py-3 text-xs text-foreground">{s.name}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{s.category}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">{s.email}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">{s.phone}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 justify-center">
                        <button onClick={() => { setSupForm({ name: s.name, email: s.email, phone: s.phone, address: s.address, category: s.category }); setEditingId(s.id); setShowSupForm(true); }} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-primary"><Edit2 size={11} /></button>
                        <button onClick={() => setDeleteTarget({ id: s.id, type: 'suppliers' })} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><Trash2 size={11} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ──── DEPARTMENTS ──── */}
      {activeTab === 'departments' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button onClick={() => { setDeptForm({ name: '', head: '', description: '' }); setEditingId(null); setShowDeptForm(true); }} className="flex items-center gap-1 px-3 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
              <Plus size={12} /> Add Department
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {departments.map(d => (
              <div key={d.id} className="bg-card border border-border rounded p-4 flex items-start justify-between">
                <div>
                  <p className="text-foreground text-sm">{d.name}</p>
                  <p className="text-muted-foreground text-xs">Head: {d.head}</p>
                  <p className="text-muted-foreground text-xs">{d.description}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setDeptForm({ name: d.name, head: d.head, description: d.description }); setEditingId(d.id); setShowDeptForm(true); }} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-primary"><Edit2 size={11} /></button>
                  <button onClick={() => setDeleteTarget({ id: d.id, type: 'departments' })} className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><Trash2 size={11} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ──── ROLES ──── */}
      {activeTab === 'roles' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-xs">Manage system roles and their module access permissions. Changes take effect on next login.</p>
            <button onClick={() => { setRoleForm({ name: '', label: '', description: '', color: '#4A8FD4', permissions: [] }); setEditingId(null); setShowRoleForm(true); }} className="flex items-center gap-1 px-3 py-2 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
              <Plus size={12} /> Add Role
            </button>
          </div>
          <div className="space-y-2">
            {roleDefinitions.map(role => (
              <div key={role.id} className="bg-card border border-border rounded-lg p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: role.color }} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-foreground text-sm">{role.label}</p>
                        <span className="text-xs text-muted-foreground border border-border px-1.5 py-0.5 rounded" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{role.name}</span>
                      </div>
                      <p className="text-muted-foreground text-xs mt-0.5">{role.description}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {role.permissions.slice(0, 8).map(p => (
                          <span key={p} className="text-[10px] text-muted-foreground border border-border px-1.5 py-0.5 rounded">{p === '*' ? 'All Modules' : p}</span>
                        ))}
                        {role.permissions.length > 8 && <span className="text-[10px] text-muted-foreground">+{role.permissions.length - 8} more</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => { setRoleForm({ name: role.name, label: role.label, description: role.description, color: role.color, permissions: role.permissions }); setEditingId(role.id); setShowRoleForm(true); }}
                      className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-primary"><Edit2 size={11} /></button>
                    <button onClick={() => setDeleteTarget({ id: role.id, type: 'roles' })}
                      className="w-7 h-7 border border-border rounded flex items-center justify-center text-muted-foreground hover:text-red-400"><Trash2 size={11} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Modals ── */}
      {showRoleForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-foreground mb-4 text-sm">{editingId ? 'Edit Role' : 'Add Role'}</h3>
            <form onSubmit={addRole} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground block mb-1">Role Name (system key) *</label><input required value={roleForm.name} onChange={e => setRoleForm(p => ({ ...p, name: e.target.value.toLowerCase().replace(/\s+/g, '_') }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="e.g. restaurant_supervisor" /></div>
                <div><label className="text-xs text-muted-foreground block mb-1">Display Label *</label><input required value={roleForm.label} onChange={e => setRoleForm(p => ({ ...p, label: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Restaurant Supervisor" /></div>
              </div>
              <div><label className="text-xs text-muted-foreground block mb-1">Description</label><input value={roleForm.description} onChange={e => setRoleForm(p => ({ ...p, description: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div className="flex items-center gap-3"><label className="text-xs text-muted-foreground">Color</label><input type="color" value={roleForm.color} onChange={e => setRoleForm(p => ({ ...p, color: e.target.value }))} className="w-10 h-10 rounded border border-border cursor-pointer" /></div>
              <div>
                <label className="text-xs text-muted-foreground block mb-2">Module Access (select all that apply)</label>
                <div className="grid grid-cols-3 gap-1.5 max-h-40 overflow-y-auto">
                  {['overview','reception','cashier','restaurant','kitchen','bar','rooms','recreation','conference','stadium','laundry','supermarket','tours','inventory','accounting','reports','users','settings','audit','messages','notifications','website_mgmt','setup','maintenance','guest_crm','procurement'].map(mod => (
                    <button key={mod} type="button" onClick={() => setRoleForm(p => ({ ...p, permissions: p.permissions.includes(mod) ? p.permissions.filter(x => x !== mod) : [...p.permissions, mod] }))}
                      className={`py-1 border rounded text-[10px] capitalize transition-colors ${roleForm.permissions.includes(mod) ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {mod.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => setRoleForm(p => ({ ...p, permissions: ['*'] }))} className="mt-2 text-xs text-yellow-500 hover:underline">Grant Full Access (*)</button>
              </div>
              <div className="flex gap-2"><button type="button" onClick={() => { setShowRoleForm(false); setEditingId(null); }} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Save Role</button></div>
            </form>
          </div>
        </div>
      )}

      {showRoomForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h3 className="text-foreground mb-4 text-sm">{editingId ? 'Edit Room' : 'Add Room'}</h3>
            <form onSubmit={addRoom} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground block mb-1">Room Number *</label><input required value={roomForm.number || ''} onChange={e => setRoomForm(p => ({ ...p, number: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="101" /></div>
                <div><label className="text-xs text-muted-foreground block mb-1">Floor</label><input type="number" value={roomForm.floor || ''} onChange={e => setRoomForm(p => ({ ...p, floor: +e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground block mb-1">Type</label><select value={roomForm.type || 'standard'} onChange={e => setRoomForm(p => ({ ...p, type: e.target.value as any }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none">{['standard','deluxe','executive','vip','family','suite','presidential'].map(t => <option key={t} value={t} className="capitalize">{t}</option>)}</select></div>
                <div><label className="text-xs text-muted-foreground block mb-1">Capacity</label><input type="number" value={roomForm.capacity || ''} onChange={e => setRoomForm(p => ({ ...p, capacity: +e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              </div>
              <div><label className="text-xs text-muted-foreground block mb-1">Price per Night ($)</label><input type="number" value={roomForm.price || ''} onChange={e => setRoomForm(p => ({ ...p, price: +e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Description</label><input value={roomForm.description || ''} onChange={e => setRoomForm(p => ({ ...p, description: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div className="flex gap-2"><button type="button" onClick={() => { setShowRoomForm(false); setEditingId(null); }} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Save Room</button></div>
            </form>
          </div>
        </div>
      )}

      {showTableForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-sm p-6">
            <h3 className="text-foreground mb-4 text-sm">{editingId ? 'Edit Table' : 'Add Table'}</h3>
            <form onSubmit={addTable} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground block mb-1">Table Number *</label><input required value={tableForm.number || ''} onChange={e => setTableForm(p => ({ ...p, number: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
                <div><label className="text-xs text-muted-foreground block mb-1">Capacity</label><input type="number" value={tableForm.capacity || ''} onChange={e => setTableForm(p => ({ ...p, capacity: +e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              </div>
              <div><label className="text-xs text-muted-foreground block mb-1">Section</label><select value={tableForm.section || 'indoor'} onChange={e => setTableForm(p => ({ ...p, section: e.target.value as any }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none"><option value="indoor">Indoor</option><option value="outdoor">Outdoor</option><option value="vip">VIP</option></select></div>
              <div className="flex gap-2"><button type="button" onClick={() => { setShowTableForm(false); setEditingId(null); }} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Save</button></div>
            </form>
          </div>
        </div>
      )}

      {showCatForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-sm p-6">
            <h3 className="text-foreground mb-4 text-sm">{editingId ? 'Edit Category' : 'Add Category'}</h3>
            <form onSubmit={addCategory} className="space-y-3">
              <div><label className="text-xs text-muted-foreground block mb-1">Name *</label><input required value={catForm.name} onChange={e => setCatForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Description</label><input value={catForm.description} onChange={e => setCatForm(p => ({ ...p, description: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div className="flex items-center gap-3"><label className="text-xs text-muted-foreground">Color</label><input type="color" value={catForm.color} onChange={e => setCatForm(p => ({ ...p, color: e.target.value }))} className="w-10 h-10 rounded border border-border cursor-pointer" /></div>
              <div className="flex gap-2"><button type="button" onClick={() => { setShowCatForm(false); setEditingId(null); }} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Save</button></div>
            </form>
          </div>
        </div>
      )}

      {showUnitForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-sm p-6">
            <h3 className="text-foreground mb-4 text-sm">{editingId ? 'Edit Unit' : 'Add Unit'}</h3>
            <form onSubmit={addUnit} className="space-y-3">
              <div><label className="text-xs text-muted-foreground block mb-1">Unit Name *</label><input required value={unitForm.name} onChange={e => setUnitForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Kilogram" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Abbreviation *</label><input required value={unitForm.abbreviation} onChange={e => setUnitForm(p => ({ ...p, abbreviation: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="kg" /></div>
              <div className="flex gap-2"><button type="button" onClick={() => { setShowUnitForm(false); setEditingId(null); }} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Save</button></div>
            </form>
          </div>
        </div>
      )}

      {showSupForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6">
            <h3 className="text-foreground mb-4 text-sm">{editingId ? 'Edit Supplier' : 'Add Supplier'}</h3>
            <form onSubmit={addSupplier} className="space-y-3">
              <div><label className="text-xs text-muted-foreground block mb-1">Supplier Name *</label><input required value={supForm.name} onChange={e => setSupForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs text-muted-foreground block mb-1">Email</label><input type="email" value={supForm.email} onChange={e => setSupForm(p => ({ ...p, email: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
                <div><label className="text-xs text-muted-foreground block mb-1">Phone</label><input value={supForm.phone} onChange={e => setSupForm(p => ({ ...p, phone: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              </div>
              <div><label className="text-xs text-muted-foreground block mb-1">Category</label><input value={supForm.category} onChange={e => setSupForm(p => ({ ...p, category: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" placeholder="Food, Beverages, etc." /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Address</label><input value={supForm.address} onChange={e => setSupForm(p => ({ ...p, address: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div className="flex gap-2"><button type="button" onClick={() => { setShowSupForm(false); setEditingId(null); }} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Save</button></div>
            </form>
          </div>
        </div>
      )}

      {showDeptForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-sm p-6">
            <h3 className="text-foreground mb-4 text-sm">{editingId ? 'Edit Department' : 'Add Department'}</h3>
            <form onSubmit={addDept} className="space-y-3">
              <div><label className="text-xs text-muted-foreground block mb-1">Department Name *</label><input required value={deptForm.name} onChange={e => setDeptForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Department Head</label><input value={deptForm.head} onChange={e => setDeptForm(p => ({ ...p, head: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div><label className="text-xs text-muted-foreground block mb-1">Description</label><input value={deptForm.description} onChange={e => setDeptForm(p => ({ ...p, description: e.target.value }))} className="w-full bg-background border border-border rounded text-sm px-3 py-2 text-foreground focus:outline-none" /></div>
              <div className="flex gap-2"><button type="button" onClick={() => { setShowDeptForm(false); setEditingId(null); }} className="flex-1 py-2 border border-border rounded text-sm text-muted-foreground">Cancel</button><button type="submit" className="flex-1 py-2 bg-primary text-primary-foreground rounded text-sm hover:opacity-90">Save</button></div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={deleteTarget !== null} message="Delete this record permanently? This may affect related data in other modules." onConfirm={deleteItem} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
