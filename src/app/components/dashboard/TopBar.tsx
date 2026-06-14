import { useState, useEffect, useRef } from 'react';
import { Menu, Bell, Sun, Moon, Globe, Search, ChevronDown, X, User, LogOut, Settings, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useDB } from '../../context/DatabaseContext';
import { LANGUAGES } from '../../data/translations';

export function TopBar() {
  const { user, theme, toggleTheme, t, navigate, sidebarOpen, setSidebarOpen, language, setLanguage, logout } = useApp();
  const { sysNotifications, setSysNotifications } = useDB();

  const [notifOpen, setNotifOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const currentLang = LANGUAGES.find(l => l.code === language);

  // Filter notifications for current user's role
  const myNotifs = sysNotifications.filter(n => {
    if (n.target_roles === 'all') return true;
    if (!user) return false;
    // super_admin, owner, manager see all
    if (['super_admin', 'owner', 'manager'].includes(user.role)) return true;
    return n.target_roles.includes(user.role as any);
  }).slice(0, 20);

  const myUnread = myNotifs.filter(n => !n.read_by.includes(user?.id || '')).length;

  const markAllRead = () => {
    if (!user) return;
    setSysNotifications(prev => prev.map(n => ({
      ...n,
      read_by: n.read_by.includes(user.id) ? n.read_by : [...n.read_by, user.id],
    })));
  };

  const handleOpenNotif = () => {
    setNotifOpen(o => !o);
    setLangOpen(false);
    setProfileOpen(false);
    if (!notifOpen && myUnread > 0) {
      // Mark as read when opening
      setTimeout(markAllRead, 1000);
    }
  };

  const notifTypeColor: Record<string, string> = {
    info: '#4A8FD4', success: '#52B788', warning: '#F59E0B', error: '#EF4444',
  };

  // Quick search pages
  const PAGES = [
    { label: 'Overview', page: 'overview' }, { label: 'Reception', page: 'reception' },
    { label: 'Restaurant', page: 'restaurant' }, { label: 'Kitchen', page: 'kitchen' },
    { label: 'Bar', page: 'bar' }, { label: 'Room Service', page: 'rooms' },
    { label: 'Recreation', page: 'recreation' }, { label: 'Conference', page: 'conference' },
    { label: 'Stadium', page: 'stadium' }, { label: 'Laundry', page: 'laundry' },
    { label: 'Supermarket', page: 'supermarket' }, { label: 'Tours', page: 'tours' },
    { label: 'Inventory', page: 'inventory' }, { label: 'Accounting', page: 'accounting' },
    { label: 'Reports', page: 'reports' }, { label: 'Users', page: 'users' },
    { label: 'Settings', page: 'settings' }, { label: 'Audit Logs', page: 'audit' },
    { label: 'Messages', page: 'messages' }, { label: 'Notifications', page: 'notifications' },
    { label: 'System Setup', page: 'setup' }, { label: 'Website Management', page: 'website_mgmt' },
    { label: 'Cashier', page: 'cashier' },
  ];

  const searchResults = searchQuery.length > 0
    ? PAGES.filter(p => p.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  return (
    <header className="h-16 border-b border-border bg-card flex items-center px-4 gap-3 flex-shrink-0 sticky top-0 z-10">
      {/* Sidebar toggle */}
      <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-muted-foreground hover:text-foreground transition-colors">
        <Menu size={18} />
      </button>

      {/* Breadcrumb */}
      <div className="flex-1 hidden sm:block min-w-0">
        <p className="text-xs text-muted-foreground">Nguzo Camp / {user?.role?.replace(/_/g, ' ')}</p>
        <p className="text-sm text-foreground capitalize truncate">
          {t('dash.overview')} — {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </p>
      </div>

      {/* Search */}
      <div className="relative" ref={undefined}>
        {searchOpen ? (
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                autoFocus
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search pages..."
                className="w-48 bg-muted text-foreground text-sm px-3 py-1.5 pl-7 rounded border border-border focus:outline-none focus:border-primary/50"
                onKeyDown={e => {
                  if (e.key === 'Escape') { setSearchOpen(false); setSearchQuery(''); }
                  if (e.key === 'Enter' && searchResults.length > 0) {
                    navigate(searchResults[0].page as any);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }
                }}
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 top-full mt-1 bg-card border border-border rounded-lg shadow-xl w-48 overflow-hidden z-50">
                  {searchResults.map(r => (
                    <button key={r.page} onClick={() => { navigate(r.page as any); setSearchOpen(false); setSearchQuery(''); }}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors">
                      {r.label} <ChevronRight size={10} className="text-muted-foreground" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button onClick={() => { setSearchOpen(false); setSearchQuery(''); }} className="text-muted-foreground hover:text-foreground">
              <X size={16} />
            </button>
          </div>
        ) : (
          <button onClick={() => setSearchOpen(true)} className="text-muted-foreground hover:text-foreground transition-colors">
            <Search size={18} />
          </button>
        )}
      </div>

      {/* Language */}
      <div ref={langRef} className="relative">
        <button onClick={() => { setLangOpen(o => !o); setNotifOpen(false); setProfileOpen(false); }}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors text-xs">
          <Globe size={16} />
          <span className="hidden sm:block">{currentLang?.flag}</span>
          <ChevronDown size={12} className={`transition-transform ${langOpen ? 'rotate-180' : ''}`} />
        </button>
        {langOpen && (
          <div className="absolute right-0 top-10 bg-card border border-border rounded-lg shadow-xl overflow-hidden w-36 z-50">
            {LANGUAGES.map(lang => (
              <button key={lang.code} onClick={() => { setLanguage(lang.code); setLangOpen(false); }}
                className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs hover:bg-muted transition-colors ${language === lang.code ? 'text-primary' : 'text-muted-foreground'}`}>
                <span>{lang.flag}</span><span>{lang.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Theme toggle */}
      <button onClick={toggleTheme} className="text-muted-foreground hover:text-foreground transition-colors">
        {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
      </button>

      {/* Notifications */}
      <div ref={notifRef} className="relative">
        <button onClick={handleOpenNotif} className="relative text-muted-foreground hover:text-foreground transition-colors">
          <Bell size={18} />
          {myUnread > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground rounded-full text-[9px] flex items-center justify-center">
              {myUnread > 9 ? '9+' : myUnread}
            </span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-10 w-80 bg-card border border-border rounded-lg shadow-xl z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <span className="text-sm text-foreground">Notifications</span>
              <div className="flex items-center gap-2">
                <button onClick={markAllRead} className="text-xs text-primary hover:underline">Mark all read</button>
                <button onClick={() => setNotifOpen(false)} className="text-muted-foreground hover:text-foreground"><X size={14} /></button>
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {myNotifs.length === 0 ? (
                <p className="text-muted-foreground text-xs text-center py-8">No notifications</p>
              ) : myNotifs.map(n => {
                const isUnread = !n.read_by.includes(user?.id || '');
                return (
                  <div key={n.id} className={`px-4 py-3 border-b border-border hover:bg-muted transition-colors ${isUnread ? 'bg-primary/5 border-l-2 border-l-primary' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: notifTypeColor[n.type] }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-foreground">{n.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{new Date(n.created_at).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="px-4 py-2 border-t border-border">
              <button onClick={() => { navigate('notifications' as any); setNotifOpen(false); }} className="text-xs text-primary hover:underline w-full text-center">
                View all notifications →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User profile */}
      <div ref={profileRef} className="relative">
        <button onClick={() => { setProfileOpen(o => !o); setNotifOpen(false); setLangOpen(false); }}
          className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-xs flex-shrink-0">
            {user?.name[0]}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs text-foreground">{user?.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role.replace(/_/g, ' ')}</p>
          </div>
          <ChevronDown size={12} className={`text-muted-foreground transition-transform hidden md:block ${profileOpen ? 'rotate-180' : ''}`} />
        </button>

        {profileOpen && (
          <div className="absolute right-0 top-10 w-52 bg-card border border-border rounded-lg shadow-xl z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <p className="text-foreground text-xs">{user?.name}</p>
              <p className="text-muted-foreground text-xs">{user?.email}</p>
              <span className="text-xs text-primary capitalize mt-0.5 block">{user?.role.replace(/_/g, ' ')}</span>
            </div>
            <div>
              {[
                { icon: User, label: 'My Profile', action: () => {} },
                { icon: Settings, label: 'Settings', action: () => { navigate('settings' as any); setProfileOpen(false); } },
              ].map(item => (
                <button key={item.label} onClick={item.action}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                  <item.icon size={14} /> {item.label}
                </button>
              ))}
              <div className="border-t border-border">
                <button onClick={() => { logout(); setProfileOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-red-400 hover:bg-red-500/10 transition-colors">
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
