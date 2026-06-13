import { useState } from 'react';
import {
  LayoutDashboard, ConciergeBell, CreditCard, Utensils, ChefHat, Wine,
  BedDouble, Dumbbell, Users, Trophy, Shirt, ShoppingCart, MapPin,
  Package, DollarSign, BarChart3, UserCog, Settings, ClipboardList,
  ChevronLeft, ChevronRight, LogOut, Building2, Mail, Bell, Globe, Wrench,
  User2, ShoppingBag, Calendar, PackageSearch, Star, Megaphone, Clock
} from 'lucide-react';
import { useApp, Page } from '../../context/AppContext';
import { useDB } from '../../context/DatabaseContext';

const ALL_NAV = [
  { page: 'overview' as Page, icon: LayoutDashboard, label: 'dash.overview', section: 'Main' },
  { page: 'reception' as Page, icon: ConciergeBell, label: 'dash.reception', section: 'Operations' },
  { page: 'cashier' as Page, icon: CreditCard, label: 'dash.cashier', section: 'Operations' },
  { page: 'restaurant' as Page, icon: Utensils, label: 'dash.restaurant', section: 'Food & Beverage' },
  { page: 'kitchen' as Page, icon: ChefHat, label: 'dash.kitchen', section: 'Food & Beverage' },
  { page: 'bar' as Page, icon: Wine, label: 'dash.bar', section: 'Food & Beverage' },
  { page: 'rooms' as Page, icon: BedDouble, label: 'dash.rooms', section: 'Rooms' },
  { page: 'recreation' as Page, icon: Dumbbell, label: 'dash.recreation', section: 'Facilities' },
  { page: 'conference' as Page, icon: Users, label: 'dash.conference', section: 'Facilities' },
  { page: 'stadium' as Page, icon: Trophy, label: 'dash.stadium', section: 'Facilities' },
  { page: 'laundry' as Page, icon: Shirt, label: 'dash.laundry', section: 'Services' },
  { page: 'supermarket' as Page, icon: ShoppingCart, label: 'dash.supermarket', section: 'Services' },
  { page: 'tours' as Page, icon: MapPin, label: 'dash.tours', section: 'Services' },
  { page: 'inventory' as Page, icon: Package, label: 'dash.inventory', section: 'Management' },
  { page: 'accounting' as Page, icon: DollarSign, label: 'dash.accounting', section: 'Management' },
  { page: 'reports' as Page, icon: BarChart3, label: 'dash.reports', section: 'Management' },
  { page: 'users' as Page, icon: UserCog, label: 'dash.users', section: 'Admin' },
  { page: 'messages' as Page, icon: Mail, label: 'Messages', section: 'Admin', rawLabel: 'Messages' },
  { page: 'notifications' as Page, icon: Bell, label: 'Notifications', section: 'Admin', rawLabel: 'Notifications' },
  { page: 'website_mgmt' as Page, icon: Globe, label: 'Website', section: 'Admin', rawLabel: 'Website' },
  { page: 'setup' as Page, icon: Wrench, label: 'System Setup', section: 'Admin', rawLabel: 'System Setup' },
  { page: 'settings' as Page, icon: Settings, label: 'dash.settings', section: 'Admin' },
  { page: 'audit' as Page, icon: ClipboardList, label: 'dash.audit', section: 'Admin' },
  { page: 'maintenance' as Page, icon: Wrench, label: 'Maintenance', section: 'Operations', rawLabel: 'Maintenance' },
  { page: 'guest_crm' as Page, icon: User2, label: 'Guest CRM', section: 'Operations', rawLabel: 'Guest CRM' },
  { page: 'lost_found' as Page, icon: PackageSearch, label: 'Lost & Found', section: 'Operations', rawLabel: 'Lost & Found' },
  { page: 'procurement' as Page, icon: ShoppingBag, label: 'Procurement', section: 'Management', rawLabel: 'Procurement' },
  { page: 'corporate' as Page, icon: Building2, label: 'Corporate Accounts', section: 'Management', rawLabel: 'Corporate Accounts' },
  { page: 'shifts' as Page, icon: Clock, label: 'Shift Scheduling', section: 'Admin', rawLabel: 'Shifts' },
  { page: 'guest_feedback' as Page, icon: Star, label: 'Guest Feedback', section: 'Admin', rawLabel: 'Feedback' },
  { page: 'staff_board' as Page, icon: Megaphone, label: 'Staff Board', section: 'Admin', rawLabel: 'Staff Board' },
];

export function Sidebar() {
  const { currentPage, navigate, t, user, logout, allowedModules, sidebarOpen, setSidebarOpen } = useApp();
  const { messages, sysNotifications } = useDB();

  const unreadMessages = messages.filter(m => !m.read).length;
  const unreadNotifs = sysNotifications.filter(n => !n.read_by.includes(user?.id || '')).length;

  // Extend allowed modules for admin pages
  const extendedModules = [...allowedModules, 'messages', 'notifications', 'website_mgmt', 'setup'];
  const visibleNav = ALL_NAV.filter(n => extendedModules.includes(n.page));
  const sections = [...new Set(visibleNav.map(n => n.section))];

  const getBadge = (page: Page) => {
    if (page === 'messages') return unreadMessages;
    if (page === 'notifications') return unreadNotifs;
    return 0;
  };

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`fixed lg:relative z-30 h-full flex flex-col bg-[#060C14] border-r border-[#C5A84A]/10 transition-all duration-300 ${sidebarOpen ? 'w-60' : 'w-16'} flex-shrink-0`}
        style={{ minHeight: '100vh' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-[#C5A84A]/10 flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-[#C5A84A] flex items-center justify-center flex-shrink-0">
            <span className="text-[#060C14] font-bold text-xs" style={{ fontFamily: "'Playfair Display', serif" }}>GL</span>
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <p className="text-[#E8E0CC] text-sm tracking-wide truncate" style={{ fontFamily: "'Playfair Display', serif" }}>Grand Luxe</p>
              <p className="text-[#6B6555] text-xs truncate">Management System</p>
            </div>
          )}
        </div>

        {/* Hotel selector */}
        {sidebarOpen && (
          <div className="px-3 py-2 border-b border-[#C5A84A]/10">
            <div className="flex items-center gap-2 px-2 py-2 bg-[#0F1923] rounded text-xs cursor-pointer hover:bg-[#1A2744] transition-colors">
              <Building2 size={12} className="text-[#C5A84A] flex-shrink-0" />
              <span className="text-[#A8A090] truncate">Hotel — Dar es Salaam</span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 scrollbar-hide">
          {sections.map(section => {
            const sectionItems = visibleNav.filter(n => n.section === section);
            return (
              <div key={section} className="mb-1">
                {sidebarOpen && (
                  <p className="text-[#3A3530] text-[10px] uppercase tracking-[0.2em] px-4 py-1.5">{section}</p>
                )}
                {sectionItems.map(item => {
                  const active = currentPage === item.page;
                  const badge = getBadge(item.page);
                  const label = (item as any).rawLabel || t(item.label as any);
                  return (
                    <button
                      key={item.page}
                      onClick={() => { navigate(item.page); setSidebarOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 transition-all duration-150 group relative ${
                        active ? 'bg-[#C5A84A]/15 text-[#C5A84A] border-r-2 border-[#C5A84A]' : 'text-[#A8A090] hover:bg-[#0F1923] hover:text-[#E8E0CC]'
                      } ${!sidebarOpen ? 'justify-center' : ''}`}
                    >
                      <item.icon size={16} className="flex-shrink-0" />
                      {sidebarOpen && (
                        <span className="text-xs tracking-wide truncate flex-1 text-left">{label}</span>
                      )}
                      {badge > 0 && sidebarOpen && (
                        <span className="ml-auto w-5 h-5 bg-destructive text-destructive-foreground rounded-full text-[9px] flex items-center justify-center flex-shrink-0">
                          {badge > 9 ? '9+' : badge}
                        </span>
                      )}
                      {badge > 0 && !sidebarOpen && (
                        <span className="absolute top-1 right-1 w-3 h-3 bg-destructive rounded-full" />
                      )}
                      {!sidebarOpen && (
                        <div className="absolute left-full ml-2 px-2 py-1 bg-[#0F1923] border border-[#C5A84A]/20 rounded text-xs text-[#E8E0CC] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                          {label}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="border-t border-[#C5A84A]/10 p-3 flex-shrink-0">
          {sidebarOpen ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#1A2744] flex items-center justify-center text-[#C5A84A] text-xs flex-shrink-0">
                {user?.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[#E8E0CC] text-xs truncate">{user?.name}</p>
                <p className="text-[#6B6555] text-[10px] capitalize truncate">{user?.role.replace(/_/g, ' ')}</p>
              </div>
              <button onClick={logout} className="text-[#6B6555] hover:text-red-400 transition-colors" title="Logout">
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button onClick={logout} className="w-full flex justify-center text-[#6B6555] hover:text-red-400 transition-colors py-1">
              <LogOut size={16} />
            </button>
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-20 w-6 h-6 bg-[#0F1923] border border-[#C5A84A]/20 rounded-full flex items-center justify-center text-[#A8A090] hover:text-[#C5A84A] transition-colors hidden lg:flex z-50"
        >
          {sidebarOpen ? <ChevronLeft size={12} /> : <ChevronRight size={12} />}
        </button>
      </aside>
    </>
  );
}
