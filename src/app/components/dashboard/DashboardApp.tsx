import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { Overview } from './Overview';
import { Reception } from './modules/Reception';
import { Cashier } from './modules/Cashier';
import { Restaurant } from './modules/Restaurant';
import { Kitchen } from './modules/Kitchen';
import { Bar } from './modules/Bar';
import { RoomService } from './modules/RoomService';
import { Recreation } from './modules/Recreation';
import { Conference } from './modules/Conference';
import { Stadium } from './modules/Stadium';
import { Laundry } from './modules/Laundry';
import { Supermarket } from './modules/Supermarket';
import { TourManagement } from './modules/TourManagement';
import { Inventory } from './modules/Inventory';
import { Accounting } from './modules/Accounting';
import { Reports } from './modules/Reports';
import { UserManagement } from './modules/UserManagement';
import { SettingsModule } from './modules/Settings';
import { AuditLogs } from './modules/AuditLogs';
import { Messages } from './modules/Messages';
import { NotificationsPage } from './modules/NotificationsPage';
import { WebsiteManagement } from './modules/WebsiteManagement';
import { SystemSetup } from './modules/SystemSetup';
import { Maintenance } from './modules/Maintenance';
import { GuestCRM } from './modules/GuestCRM';
import { Procurement } from './modules/Procurement';
import { LostFound } from './modules/LostFound';
import { ShiftScheduling } from './modules/ShiftScheduling';
import { GuestFeedback } from './modules/GuestFeedback';
import { StaffBoard } from './modules/StaffBoard';
import { CorporateAccounts } from './modules/CorporateAccounts';
import { useApp } from '../../context/AppContext';

const MODULE_MAP: Record<string, React.ComponentType> = {
  overview: Overview,
  reception: Reception,
  cashier: Cashier,
  restaurant: Restaurant,
  kitchen: Kitchen,
  bar: Bar,
  rooms: RoomService,
  recreation: Recreation,
  conference: Conference,
  stadium: Stadium,
  laundry: Laundry,
  supermarket: Supermarket,
  tours: TourManagement,
  inventory: Inventory,
  accounting: Accounting,
  reports: Reports,
  users: UserManagement,
  settings: SettingsModule,
  audit: AuditLogs,
  messages: Messages,
  notifications: NotificationsPage,
  website_mgmt: WebsiteManagement,
  setup: SystemSetup,
  maintenance: Maintenance,
  guest_crm: GuestCRM,
  procurement: Procurement,
  lost_found: LostFound,
  shifts: ShiftScheduling,
  guest_feedback: GuestFeedback,
  staff_board: StaffBoard,
  corporate: CorporateAccounts,
};

export function DashboardApp() {
  const { currentPage, allowedModules } = useApp();

  const ModuleComponent = MODULE_MAP[currentPage] ?? Overview;
  const adminPages = ['messages', 'notifications', 'website_mgmt', 'setup', 'maintenance', 'guest_crm', 'procurement', 'lost_found', 'shifts', 'guest_feedback', 'staff_board', 'corporate'];
  const allowed = allowedModules.includes(currentPage) || currentPage === 'overview' || adminPages.includes(currentPage);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-background">
          {allowed ? (
            <ModuleComponent />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-6xl mb-4">🔒</div>
                <h2 className="text-xl text-foreground mb-2">Access Restricted</h2>
                <p className="text-muted-foreground text-sm">You don't have permission to access this module.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
