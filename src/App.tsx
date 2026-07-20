import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import LedgerView from './components/LedgerView';
import ReportsView from './components/ReportsView';
import AddPartyModal from './components/AddPartyModal';
import AddCompanyModal from './components/AddCompanyModal';
import ShortcutsHelpModal from './components/ShortcutsHelpModal';
import Toast from './components/Toast';
import PartyStatementsView from './components/PartyStatementsView';
import UserManagementView from './components/UserManagementView';
import LoginView from './components/LoginView';

import { 
  SearchView, 
  BackupView, 
  SettingsView, 
  AboutView 
} from './components/OtherViews';
import { Party, LedgerEntry, AppSettings, ToastMessage, Company, User } from './types';
import { INITIAL_PARTIES, INITIAL_ENTRIES } from './data/initialData';

const STORAGE_KEYS = {
  PARTIES: 'party_ledger_parties',
  ENTRIES: 'party_ledger_entries',
  COMPANIES: 'party_ledger_companies',
  USERS: 'party_ledger_users',
  SETTINGS: 'party_ledger_settings',
  CURRENT_USER: 'party_ledger_current_user',
  ACTIVE_COMPANY: 'party_ledger_active_company'
};

const DEFAULT_SETTINGS: AppSettings = {
  adminName: 'Admin',
  currencySymbol: '₹',
  companyName: 'Party Ledger Pro',
  theme: 'light'
};

const DEFAULT_COMPANIES: Company[] = [
  {
    id: 'c_default',
    name: 'Party Ledger Pro',
    phone: '9876543210',
    address: 'Main Chowk Market, Gwalior',
    createdAt: new Date().toISOString()
  },
  {
    id: 'c_shree_ram',
    name: 'Shree Ram Enterprises',
    phone: '9988776655',
    address: 'Ayodhya Commercial Complex',
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_USERS: User[] = [
  {
    id: 'u_admin',
    username: 'admin',
    password: 'admin',
    role: 'Admin',
    name: 'PABLO',
    createdAt: new Date().toISOString()
  },
  {
    id: 'u_staff',
    username: 'staff',
    password: 'staff',
    role: 'Staff',
    name: 'Staff Operator',
    createdAt: new Date().toISOString()
  }
];

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Core Data States
  const [parties, setParties] = useState<Party[]>([]);
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Active Session States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeCompanyId, setActiveCompanyId] = useState<string>('c_default');

  // UI States
  const [isAddPartyModalOpen, setIsAddPartyModalOpen] = useState(false);
  const [isAddCompanyModalOpen, setIsAddCompanyModalOpen] = useState(false);
  const [selectedPartyIdFilter, setSelectedPartyIdFilter] = useState<string | undefined>(undefined);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);

  // 1. Initial State Hydration & Graceful Backward Compatibility Migration
  useEffect(() => {
    // Purge old mock data from user's local storage so they start with a clean ledger
    const hasPurgedOldMock = localStorage.getItem('party_ledger_mock_purged_v3');
    if (!hasPurgedOldMock) {
      localStorage.removeItem(STORAGE_KEYS.PARTIES);
      localStorage.removeItem(STORAGE_KEYS.ENTRIES);
      localStorage.setItem('party_ledger_mock_purged_v3', 'true');
    }

    // A. Hydrate Users
    const savedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
    let currentUsersList = DEFAULT_USERS;
    if (savedUsers) {
      currentUsersList = JSON.parse(savedUsers).map((u: User) => u.username === 'admin' ? { ...u, name: 'PABLO' } : u);
      setUsers(currentUsersList);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(currentUsersList));
    } else {
      setUsers(DEFAULT_USERS);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    }

    // B. Hydrate Active User Session
    const savedSession = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (savedSession) {
      const parsedSession = JSON.parse(savedSession);
      if (parsedSession.username === 'admin') {
        parsedSession.name = 'PABLO';
      }
      setCurrentUser(parsedSession);
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(parsedSession));
    }

    // C. Hydrate Companies
    const savedCompanies = localStorage.getItem(STORAGE_KEYS.COMPANIES);
    if (savedCompanies) {
      setCompanies(JSON.parse(savedCompanies));
    } else {
      setCompanies(DEFAULT_COMPANIES);
      localStorage.setItem(STORAGE_KEYS.COMPANIES, JSON.stringify(DEFAULT_COMPANIES));
    }

    // D. Hydrate Active Company Selector
    const savedActiveCompany = localStorage.getItem(STORAGE_KEYS.ACTIVE_COMPANY);
    if (savedActiveCompany) {
      setActiveCompanyId(savedActiveCompany);
    } else {
      setActiveCompanyId('c_default');
      localStorage.setItem(STORAGE_KEYS.ACTIVE_COMPANY, 'c_default');
    }

    // E. Hydrate Settings
    const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    } else {
      setSettings(DEFAULT_SETTINGS);
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }

    // F. Hydrate Parties (Migrate to default company if companyId is missing)
    const savedParties = localStorage.getItem(STORAGE_KEYS.PARTIES);
    let loadedParties: Party[] = [];
    if (savedParties) {
      loadedParties = JSON.parse(savedParties);
    } else {
      loadedParties = INITIAL_PARTIES;
    }
    // Enforce companyId backward compatibility
    const migratedParties = loadedParties.map(p => ({
      ...p,
      companyId: p.companyId || 'c_default'
    }));
    setParties(migratedParties);
    localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(migratedParties));

    // G. Hydrate Ledger Entries (Migrate to default company if companyId is missing)
    const savedEntries = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    let loadedEntries: LedgerEntry[] = [];
    if (savedEntries) {
      loadedEntries = JSON.parse(savedEntries);
    } else {
      loadedEntries = INITIAL_ENTRIES;
    }
    // Enforce companyId backward compatibility
    const migratedEntries = loadedEntries.map(e => ({
      ...e,
      companyId: e.companyId || 'c_default'
    }));
    setEntries(migratedEntries);
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(migratedEntries));
  }, []);

  // Theme Synchronizer Effect
  useEffect(() => {
    const isDark = settings?.theme === 'dark';
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.backgroundColor = '#070d20';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.backgroundColor = '#f8fafc';
    }
  }, [settings?.theme]);

  // 2. Toast Management
  const showToast = (text: string, type: 'success' | 'error' | 'info') => {
    const newToast: ToastMessage = {
      id: Math.random().toString(36).substring(2, 9),
      text,
      type
    };
    setToasts((prev) => [...prev, newToast]);
  };

  const handleCloseToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // 3. User Authentication Mutator Functions
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    setActiveTab('dashboard');
    showToast('Signed out successfully.', 'info');
  };

  // Inactivity timeout effect (Auto logout after 30 minutes of inactivity)
  useEffect(() => {
    if (!currentUser) return;

    let timeoutId: NodeJS.Timeout;

    const handleInactivityLogout = () => {
      setCurrentUser(null);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      setActiveTab('dashboard');
      showToast('Security Alert: You have been logged out automatically due to 30 minutes of inactivity.', 'info');
    };

    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(handleInactivityLogout, 30 * 60 * 1000); // 30 minutes
    };

    // DOM activity events
    const activityEvents = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click'
    ];

    // Add listeners
    activityEvents.forEach((event) => {
      window.addEventListener(event, resetTimer);
    });

    // Start countdown
    resetTimer();

    // Cleanup on unmount or user change
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [currentUser]);

  // Keyboard Shortcuts Effect
  useEffect(() => {
    if (!currentUser) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if user is typing in form inputs
      const activeEl = document.activeElement;
      const isTyping = activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        activeEl.tagName === 'SELECT' || 
        activeEl.getAttribute('contenteditable') === 'true'
      );

      // 1. Esc Key always closes modals
      if (e.key === 'Escape') {
        setIsAddPartyModalOpen(false);
        setIsAddCompanyModalOpen(false);
        setIsShortcutsModalOpen(false);
        return;
      }

      // 2. Alt + Tab Navigation Shortcuts
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        let tabToSwitch: string | null = null;
        switch (e.key) {
          case '1':
            tabToSwitch = 'dashboard';
            break;
          case '2':
            tabToSwitch = 'ledger';
            break;
          case '3':
            tabToSwitch = 'party_statements';
            break;
          case '4':
            tabToSwitch = 'reports';
            break;
          case '5':
            tabToSwitch = 'backup';
            break;
          case '6':
            if (currentUser.role === 'Admin') tabToSwitch = 'users';
            break;
          case '7':
            tabToSwitch = 'settings';
            break;
        }

        if (tabToSwitch) {
          e.preventDefault();
          setActiveTab(tabToSwitch);
          setSelectedPartyIdFilter(undefined);
          showToast(`Switched to ${tabToSwitch.toUpperCase()}`, 'info');
          return;
        }

        // Action shortcuts using Alt
        const upperKey = e.key.toUpperCase();
        if (upperKey === 'N' || upperKey === 'P') {
          e.preventDefault();
          setIsAddPartyModalOpen((prev) => !prev);
          return;
        }
        if (upperKey === 'C') {
          e.preventDefault();
          setIsAddCompanyModalOpen((prev) => !prev);
          return;
        }
        if (upperKey === 'K') {
          e.preventDefault();
          setIsShortcutsModalOpen((prev) => !prev);
          return;
        }
        if (upperKey === 'L') {
          e.preventDefault();
          handleLogout();
          return;
        }
      }

      // 3. Optional non-modifier shortcuts like '?' or 'Ctrl+/'
      // Only active if the user is NOT typing inside a text form
      if (!isTyping) {
        if (e.key === '?' || (e.ctrlKey && e.key === '/')) {
          e.preventDefault();
          setIsShortcutsModalOpen((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentUser, handleLogout]);

  const handleAddUser = (newUserData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...newUserData,
      id: 'u_' + Date.now(),
      createdAt: new Date().toISOString()
    };
    const updated = [...users, newUser];
    setUsers(updated);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
  };

  const handleDeleteUser = (id: string) => {
    const updated = users.filter((u) => u.id !== id);
    setUsers(updated);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
  };

  const handleUpdateUserPassword = (id: string, newPass: string) => {
    const updated = users.map((u) => {
      if (u.id === id) {
        return { ...u, password: newPass };
      }
      return u;
    });
    setUsers(updated);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));

    // If we updated our own password, keep session in sync
    if (currentUser && currentUser.id === id) {
      const updatedMe = { ...currentUser, password: newPass };
      setCurrentUser(updatedMe);
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedMe));
    }
  };

  // 4. Multi-Company Mutator Functions
  const handleSelectCompany = (companyId: string) => {
    setActiveCompanyId(companyId);
    localStorage.setItem(STORAGE_KEYS.ACTIVE_COMPANY, companyId);
    showToast(`Switched khata book.`, 'success');
  };

  const handleAddCompany = (newCompanyData: Omit<Company, 'id' | 'createdAt'>) => {
    const newCo: Company = {
      ...newCompanyData,
      id: 'c_' + Date.now(),
      createdAt: new Date().toISOString()
    };
    const updated = [...companies, newCo];
    setCompanies(updated);
    localStorage.setItem(STORAGE_KEYS.COMPANIES, JSON.stringify(updated));

    // Auto-switch to the newly created company
    setActiveCompanyId(newCo.id);
    localStorage.setItem(STORAGE_KEYS.ACTIVE_COMPANY, newCo.id);
  };

  // 5. Ledger / Party Mutator Functions (automatically assign to activeCompanyId!)
  const handleAddParty = (newPartyData: Omit<Party, 'id' | 'createdAt' | 'companyId'>) => {
    const newParty: Party = {
      ...newPartyData,
      companyId: activeCompanyId, // Scope to currently active company book!
      id: 'p_' + Date.now(),
      createdAt: new Date().toISOString()
    };
    const updated = [...parties, newParty];
    setParties(updated);
    localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(updated));
  };

  const handleDeleteParty = (partyId: string) => {
    const updatedParties = parties.filter((p) => p.id !== partyId);
    setParties(updatedParties);
    localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(updatedParties));

    // Also delete all ledger entries of this party to keep data clean
    const updatedEntries = entries.filter((e) => e.partyId !== partyId);
    setEntries(updatedEntries);
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(updatedEntries));
  };

  const handleAddEntry = (newEntryData: Omit<LedgerEntry, 'id' | 'createdAt' | 'companyId'> | Omit<LedgerEntry, 'id' | 'createdAt' | 'companyId'>[]) => {
    const dataArray = Array.isArray(newEntryData) ? newEntryData : [newEntryData];
    setEntries((prev) => {
      const newEntries = dataArray.map((data, index) => ({
        ...data,
        companyId: activeCompanyId, // Scope to currently active company book!
        id: 'e_' + (Date.now() + index),
        createdAt: new Date().toISOString()
      }));
      const updated = [...prev, ...newEntries];
      localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(updated));
      return updated;
    });
  };

  const handleUpdateEntry = (id: string, updatedFields: Partial<LedgerEntry>) => {
    const updated = entries.map((entry) => {
      if (entry.id === id) {
        return { ...entry, ...updatedFields };
      }
      return entry;
    });
    setEntries(updated);
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(updated));
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => {
      const entryToDelete = prev.find((e) => e.id === id);
      if (!entryToDelete) return prev;

      let updated = prev.filter((e) => e.id !== id);

      // Delete counterpart entry if it exists
      if (entryToDelete.counterpartyId) {
        const counterpart = prev.find(
          (e) =>
            e.partyId === entryToDelete.counterpartyId &&
            e.counterpartyId === entryToDelete.partyId &&
            e.amount === entryToDelete.amount &&
            e.date === entryToDelete.date &&
            e.type !== entryToDelete.type
        );
        if (counterpart) {
          updated = updated.filter((e) => e.id !== counterpart.id);
        }
      }

      localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(updated));
      return updated;
    });
  };

  const handleRestoreData = (restoredParties: Party[], restoredEntries: LedgerEntry[]) => {
    // Merge restored data keeping companyIds intact, or scope them appropriately
    setParties(restoredParties);
    setEntries(restoredEntries);
    localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(restoredParties));
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(restoredEntries));
  };

  const handleClearAllData = () => {
    // Only resets current active company data, keeping other companies secure!
    const restParties = parties.filter(p => p.companyId !== activeCompanyId);
    const restEntries = entries.filter(e => e.companyId !== activeCompanyId);
    
    setParties(restParties);
    setEntries(restEntries);
    localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(restParties));
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(restEntries));
    showToast('Database reset for current active company.', 'success');
  };

  const handleSaveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(newSettings));
    
    // Also update company name of the active company for consistent visuals
    const updatedCos = companies.map(c => {
      if (c.id === activeCompanyId) {
        return { ...c, name: newSettings.companyName };
      }
      return c;
    });
    setCompanies(updatedCos);
    localStorage.setItem(STORAGE_KEYS.COMPANIES, JSON.stringify(updatedCos));
  };

  // 6. Dynamic Scoped Calculations (Filter to Active Company!)
  const scopedParties = parties.filter(p => p.companyId === activeCompanyId);
  const scopedEntries = entries.filter(e => e.companyId === activeCompanyId);

  const calculatePartyBalance = (partyId: string) => {
    const party = scopedParties.find((p) => p.id === partyId);
    if (!party) return 0;

    let bal = 0;
    if (party.openingBalanceType === 'Diya') bal += party.openingBalance;
    if (party.openingBalanceType === 'Liya') bal -= party.openingBalance;

    const partyEntries = scopedEntries.filter((e) => e.partyId === partyId);
    partyEntries.forEach((e) => {
      if (e.type === 'Diya') bal += e.amount;
      if (e.type === 'Liya') bal -= e.amount;
    });
    return bal;
  };

  // Total balance sum across scoped parties
  const totalBalance = scopedParties.reduce((acc, p) => acc + calculatePartyBalance(p.id), 0);

  // Daily statistics
  const getTodayStartEnd = () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return { start, end };
  };

  const todayEntries = scopedEntries.filter((e) => {
    const { start, end } = getTodayStartEnd();
    const entryTime = new Date(e.date).getTime();
    return entryTime >= start.getTime() && entryTime <= end.getTime();
  });

  const totalDiyaToday = todayEntries
    .filter((e) => e.type === 'Diya')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalLiyaToday = todayEntries
    .filter((e) => e.type === 'Liya')
    .reduce((sum, e) => sum + e.amount, 0);

  const todayEntriesCount = todayEntries.length;

  // View navigation helpers
  const handleViewAllEntries = () => {
    setSelectedPartyIdFilter('All');
    setActiveTab('ledger');
  };

  const handleViewAllParties = () => {
    setSelectedPartyIdFilter('All');
    setActiveTab('party_statements');
  };

  if (!currentUser) {
    return (
      <LoginView
        users={users}
        onLoginSuccess={handleLogin}
        showToast={showToast}
      />
    );
  }

  // 7. Dynamic Views Router
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            parties={scopedParties}
            entries={scopedEntries}
            totalBalance={totalBalance}
            totalDiyaToday={totalDiyaToday}
            totalLiyaToday={totalLiyaToday}
            todayEntriesCount={todayEntriesCount}
            onAddPartyClick={() => setIsAddPartyModalOpen(true)}
            onImportClick={() => setActiveTab('backup')}
            onExportClick={() => setActiveTab('party_statements')}
            onBackupClick={() => setActiveTab('backup')}
            onSettingsClick={() => setActiveTab('settings')}
            setViewAllEntries={handleViewAllEntries}
            setViewAllParties={handleViewAllParties}
          />
        );
      case 'party_statements': // New unified party statements view
        return (
          <PartyStatementsView
            parties={scopedParties}
            entries={scopedEntries}
            onAddEntry={handleAddEntry}
            onDeleteParty={handleDeleteParty}
            showToast={showToast}
          />
        );
      case 'ledger':
        return (
          <LedgerView
            parties={scopedParties}
            entries={scopedEntries}
            onAddEntry={handleAddEntry}
            onUpdateEntry={handleUpdateEntry}
            onDeleteEntry={handleDeleteEntry}
            onOpenAddPartyModal={() => setIsAddPartyModalOpen(true)}
            showToast={showToast}
            selectedPartyIdFilter={selectedPartyIdFilter}
            currentUser={currentUser}
          />
        );
      case 'reports':
        return (
          <ReportsView
            parties={scopedParties}
            entries={scopedEntries}
            showToast={showToast}
          />
        );
      case 'search':
        return (
          <SearchView
            parties={scopedParties}
            entries={scopedEntries}
            onEditEntry={(entry) => {
              handleViewAllEntries();
              setSelectedPartyIdFilter(entry.partyId);
            }}
          />
        );
      case 'backup':
        return (
          <BackupView
            parties={parties} // Full database for backup
            entries={entries} // Full database for backup
            onRestoreData={handleRestoreData}
            onClearAllData={handleClearAllData}
            showToast={showToast}
          />
        );
      case 'users':
        if (currentUser.role !== 'Admin') {
          return (
            <div className="flex-1 p-6 flex flex-col items-center justify-center bg-slate-50 min-h-[300px]">
              <div className="bg-rose-50 border border-rose-100 p-8 rounded-2xl max-w-md text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center text-rose-500 mx-auto">
                  <span className="text-2xl font-black">⚠</span>
                </div>
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-wide">Access Denied</h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Only administrators have permission to manage users.
                </p>
              </div>
            </div>
          );
        }
        return (
          <UserManagementView
            users={users}
            currentUser={currentUser}
            onAddUser={handleAddUser}
            onDeleteUser={handleDeleteUser}
            onUpdateUserPassword={handleUpdateUserPassword}
            showToast={showToast}
          />
        );
      case 'settings':
        return (
          <SettingsView
            settings={settings}
            onSaveSettings={handleSaveSettings}
            showToast={showToast}
          />
        );
      case 'about':
        return <AboutView />;
      default:
        return <div className="p-6 text-center text-slate-500">View not found</div>;
    }
  };

  return (
    <div className={`flex h-screen ${settings?.theme === 'dark' ? 'bg-[#070d20]' : 'bg-slate-100'} overflow-hidden font-sans`} id="app-root">
      {/* Sidebar Navigation Panel */}
      <div className="print:hidden h-full">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSelectedPartyIdFilter(undefined);
          }}
          parties={scopedParties}
          entries={scopedEntries}
          totalBalance={totalBalance}
          companies={companies}
          activeCompanyId={activeCompanyId}
          onSelectCompany={handleSelectCompany}
          onAddCompanyClick={() => setIsAddCompanyModalOpen(true)}
          currentUser={currentUser}
          onLogout={handleLogout}
          onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
        />
      </div>

      {/* Main Workspace Frame */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {renderActiveView()}
      </main>

      {/* Popups and Modals */}
      <AddPartyModal
        isOpen={isAddPartyModalOpen}
        onClose={() => setIsAddPartyModalOpen(false)}
        onAddParty={handleAddParty}
        parties={scopedParties}
        showToast={showToast}
      />

      <AddCompanyModal
        isOpen={isAddCompanyModalOpen}
        onClose={() => setIsAddCompanyModalOpen(false)}
        onAddCompany={handleAddCompany}
        showToast={showToast}
      />

      <ShortcutsHelpModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
        isDark={settings?.theme === 'dark'}
      />

      {/* App-wide Toast Notifications */}
      <Toast toasts={toasts} onCloseToast={handleCloseToast} />
    </div>
  );
}
