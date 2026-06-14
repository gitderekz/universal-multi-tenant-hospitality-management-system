import { AppProvider, useApp } from './context/AppContext';
import { DatabaseProvider } from './context/DatabaseContext';
import { WelcomeApp } from './components/welcome/WelcomeApp';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { DashboardApp } from './components/dashboard/DashboardApp';
import { ClientBookingPage } from './components/welcome/ClientBookingPage';
import { Toaster } from './components/ui/sonner';

function Router() {
  const { currentPage, user } = useApp();

  if (currentPage === 'login') return <LoginPage />;
  if (currentPage === 'register') return <RegisterPage />;
  if (currentPage === 'client_booking') return <ClientBookingPage />;

  if (user && currentPage !== 'welcome') {
    return <DashboardApp />;
  }

  return <WelcomeApp />;
}

export default function App() {
  return (
    <DatabaseProvider>
      <AppProvider>
        <div className="size-full" style={{ fontFamily: "'Inter', sans-serif" }}>
          <Router />
          <Toaster position="top-right" richColors />
        </div>
      </AppProvider>
    </DatabaseProvider>
  );
}
