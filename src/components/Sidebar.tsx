import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  BarChart3, 
  Search, 
  Database, 
  Settings as SettingsIcon, 
  Info,
  CircleDot,
  LogOut,
  Building2,
  Plus,
  Users as UsersIcon,
  BookMarked,
  Keyboard
} from 'lucide-react';
import { Party, LedgerEntry, Company, User } from '../types';
// @ts-ignore
import pabloAvatar from '../assets/images/pablo_avatar_1784503751608.jpg';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  parties: Party[];
  entries: LedgerEntry[];
  totalBalance: number;
  companies: Company[];
  activeCompanyId: string;
  onSelectCompany: (id: string) => void;
  onAddCompanyClick: () => void;
  currentUser: User;
  onLogout: () => void;
  onOpenShortcuts: () => void;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  parties, 
  totalBalance,
  companies,
  activeCompanyId,
  onSelectCompany,
  onAddCompanyClick,
  currentUser,
  onLogout,
  onOpenShortcuts
}: SidebarProps) {
  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false);

  // Filter items based on user role
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'party_statements', name: 'Party Statements', icon: BookMarked }, // Core requested party-wise view
    { id: 'ledger', name: 'Ledger Entries', icon: BookOpen },
    { id: 'reports', name: 'Reports', icon: BarChart3 },
    { id: 'search', name: 'Advanced Search', icon: Search },
    { id: 'backup', name: 'Backup & Restore', icon: Database },
  ];

  // Only Admin has access to User Management
  if (currentUser.role === 'Admin') {
    menuItems.push({ id: 'users', name: 'User Management', icon: UsersIcon });
  }

  menuItems.push(
    { id: 'settings', name: 'Settings', icon: SettingsIcon },
    { id: 'about', name: 'About App', icon: Info }
  );

  const activeCompany = companies.find(c => c.id === activeCompanyId) || companies[0];

  return (
    <aside className="w-64 bg-[#0a122c] text-[#93c5fd] flex flex-col h-full border-r border-[#1e293b] select-none" id="app-sidebar">
      
      {/* Branding Logo & Company Switcher */}
      <div className="p-4 border-b border-[#1e2c56] space-y-3" id="sidebar-logo">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#10b981] flex items-center justify-center text-white font-black text-md shadow-md">
            ₹
          </div>
          <div>
            <h1 className="font-extrabold text-white text-xs tracking-wider uppercase leading-none">
              Party Ledger Pro
            </h1>
            <span className="text-[8px] text-emerald-400 font-mono tracking-widest font-black uppercase">DIGITAL KHATA</span>
          </div>
        </div>

        {/* Dynamic Company Dropdown */}
        <div className="relative pt-1">
          <button
            onClick={() => setShowCompanyDropdown(!showCompanyDropdown)}
            className="w-full flex items-center justify-between bg-[#111e43] border border-[#1e2c56] hover:bg-[#152554] text-white px-3 py-2 rounded-lg text-xs font-bold transition-all"
            id="company-switcher-btn"
          >
            <span className="flex items-center space-x-1.5 truncate max-w-[150px]">
              <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{activeCompany ? activeCompany.name : 'Select Company'}</span>
            </span>
            <span className="text-[10px] text-slate-400">▼</span>
          </button>

          {showCompanyDropdown && (
            <div className="absolute left-0 right-0 mt-1 bg-[#0f1b3d] border border-[#21346d] rounded-lg shadow-2xl z-30 overflow-hidden text-xs max-h-56 overflow-y-auto animate-fade-in">
              <div className="p-1.5 border-b border-[#1e2c56] text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                Switch Company
              </div>
              
              {companies.map(c => (
                <button
                  key={c.id}
                  onClick={() => {
                    onSelectCompany(c.id);
                    setShowCompanyDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 hover:bg-[#172b61] flex items-center justify-between ${
                    c.id === activeCompanyId ? 'bg-[#122452] text-[#10b981] font-bold' : 'text-slate-300'
                  }`}
                >
                  <span className="truncate pr-2">{c.name}</span>
                  {c.id === activeCompanyId && <span className="text-[9px] font-bold">✔</span>}
                </button>
              ))}

              <button
                onClick={() => {
                  onAddCompanyClick();
                  setShowCompanyDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 border-t border-[#1e2c56] bg-[#12234e] hover:bg-[#182e66] text-emerald-400 font-extrabold flex items-center space-x-1.5 transition-all"
                id="btn-create-company-dropdown"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Company</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Navigation Menu */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto" id="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                isActive
                  ? 'bg-[#10b981] text-white shadow-md shadow-emerald-950/30 font-bold'
                  : 'text-slate-300 hover:bg-[#111e43] hover:text-white'
              }`}
              id={`nav-item-${item.id}`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Dynamic Summary Cards */}
      <div className="p-3 mx-3 mb-2 rounded-xl bg-[#111e43]/60 border border-[#1e2c56] space-y-2.5" id="sidebar-stats">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Total Parties</div>
          <div className="text-lg font-extrabold text-white mt-0.5 font-sans" id="stat-total-parties">
            {parties.length}
          </div>
        </div>
        <div className="border-t border-[#1e2c56] pt-2">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Net Balance</div>
          <div className={`text-base font-extrabold mt-0.5 font-mono ${totalBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            ₹ {totalBalance.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Bottom Profile Section with Role and Logout */}
      <div className="p-3 border-t border-[#1e2c56] bg-[#070d20] flex items-center justify-between" id="sidebar-profile">
        <div className="flex items-center space-x-2.5 min-w-0">
          {currentUser.name.toUpperCase() === 'PABLO' ? (
            <div className="w-8 h-8 rounded-full overflow-hidden border border-emerald-500 shadow-inner shrink-0" id="sidebar-pablo-avatar">
              <img 
                src={pabloAvatar} 
                alt="Pablo" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
            </div>
          ) : (
            <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-white font-bold font-sans text-xs shadow-inner uppercase shrink-0 ${
              currentUser.role === 'Admin' ? 'bg-blue-600 border-blue-500' : 'bg-emerald-600 border-emerald-500'
            }`}>
              {currentUser.name.charAt(0)}
            </div>
          )}
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-white truncate leading-tight">{currentUser.name}</span>
            <span className="text-[9px] text-slate-400 flex items-center space-x-1 mt-0.5 font-mono font-semibold uppercase">
              <span className={`w-1.5 h-1.5 rounded-full inline-block ${
                currentUser.role === 'Admin' ? 'bg-blue-400 animate-pulse' : 'bg-emerald-400 animate-pulse'
              }`} />
              <span>{currentUser.role}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={onOpenShortcuts}
            className="p-1.5 bg-[#111e43] hover:bg-emerald-950/40 hover:text-emerald-400 text-slate-400 border border-[#1e2c56] hover:border-emerald-900 rounded-lg transition-all"
            title="Keyboard Shortcuts Legend (Alt + K)"
            id="btn-shortcuts"
          >
            <Keyboard className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onLogout}
            className="p-1.5 bg-[#111e43] hover:bg-rose-950/40 hover:text-rose-400 text-slate-400 border border-[#1e2c56] hover:border-rose-900 rounded-lg transition-all"
            title="Sign Out / Log Out"
            id="btn-logout"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
