import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { DEMO_USERS, User, ROLE_MODULES } from '../data/mockData';
import { Language, translate } from '../data/translations';

export type Page =
  | 'welcome' | 'login' | 'register' | 'client_booking'
  | 'overview' | 'reception' | 'cashier' | 'restaurant' | 'kitchen' | 'bar'
  | 'rooms' | 'recreation' | 'conference' | 'stadium' | 'laundry'
  | 'supermarket' | 'tours' | 'inventory' | 'accounting' | 'reports'
  | 'users' | 'settings' | 'audit' | 'client_dashboard'
  | 'messages' | 'notifications' | 'website_mgmt' | 'setup'
  | 'maintenance' | 'guest_crm' | 'procurement'
  | 'lost_found' | 'shifts' | 'guest_feedback' | 'staff_board' | 'corporate';

interface AppContextValue {
  user: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  currentPage: Page;
  navigate: (page: Page) => void;
  unreadCount: number;
  setUnreadCount: (n: number) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  allowedModules: string[];
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [language, setLanguage] = useState<Language>('en');
  const [currentPage, setCurrentPage] = useState<Page>('welcome');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const savedTheme = localStorage.getItem('nguzolodge_theme') as 'light' | 'dark' | null;
    if (savedTheme) setTheme(savedTheme);
    const savedLang = localStorage.getItem('nguzolodge_lang') as Language | null;
    if (savedLang) setLanguage(savedLang);
    const savedUser = localStorage.getItem('nguzolodge_user');
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser) as User;
        setUser(u);
        setCurrentPage(u.role === 'client' ? 'client_dashboard' : 'overview');
      } catch {}
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('nguzolodge_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('nguzolodge_lang', language);
  }, [language]);

  // Session timeout: 60 minutes of inactivity auto-logout
  const sessionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const SESSION_TIMEOUT_MS = 60 * 60 * 1000; // 60 minutes

  const resetSessionTimer = useCallback(() => {
    if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
    sessionTimerRef.current = setTimeout(() => {
      // Auto-logout on inactivity
      setUser(null);
      localStorage.removeItem('nguzolodge_user');
      setCurrentPage('login');
    }, SESSION_TIMEOUT_MS);
  }, []);

  useEffect(() => {
    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
    const handler = () => { if (user) resetSessionTimer(); };
    events.forEach(e => window.addEventListener(e, handler, { passive: true }));
    if (user) resetSessionTimer();
    return () => {
      events.forEach(e => window.removeEventListener(e, handler));
      if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
    };
  }, [user, resetSessionTimer]);

  const login = useCallback((email: string, password: string): boolean => {
    const found = DEMO_USERS.find(u => u.email === email && u.password === password);
    if (found) {
      setUser(found);
      localStorage.setItem('nguzolodge_user', JSON.stringify(found));
      setCurrentPage(found.role === 'client' ? 'client_dashboard' : 'overview');
      resetSessionTimer();
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('nguzolodge_user');
    setCurrentPage('welcome');
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(t => t === 'light' ? 'dark' : 'light');
  }, []);

  const t = useCallback((key: string): string => translate(key, language), [language]);

  const navigate = useCallback((page: Page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  }, []);

  const allowedModules = user ? (ROLE_MODULES[user.role] || ['overview']) : [];

  return (
    <AppContext.Provider value={{
      user, login, logout,
      theme, toggleTheme,
      language, setLanguage, t,
      currentPage, navigate,
      unreadCount, setUnreadCount,
      sidebarOpen, setSidebarOpen,
      allowedModules,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
