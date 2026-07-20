import React, { useState, useRef } from 'react';
import { 
  Search, 
  Database, 
  Download, 
  Upload, 
  Settings as SettingsIcon, 
  Info, 
  Trash2, 
  RefreshCw, 
  Filter, 
  Check, 
  FileText,
  AlertTriangle,
  Github,
  Sun,
  Moon
} from 'lucide-react';
import { Party, LedgerEntry, AppSettings } from '../types';
import ConfirmationModal from './ConfirmationModal';
// @ts-ignore
import pabloAvatar from '../assets/images/pablo_avatar_1784503751608.jpg';

// ==========================================
// 1. SEARCH VIEW
// ==========================================
interface SearchViewProps {
  parties: Party[];
  entries: LedgerEntry[];
  onEditEntry: (entry: LedgerEntry) => void;
}

export function SearchView({ parties, entries, onEditEntry }: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [partyFilter, setPartyFilter] = useState('All');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Diya' | 'Liya'>('All');

  const filtered = entries.filter(e => {
    const matchesSearch = 
      e.partyName.toLowerCase().includes(query.toLowerCase()) ||
      e.remark.toLowerCase().includes(query.toLowerCase());

    const matchesParty = partyFilter === 'All' || e.partyId === partyFilter;
    const matchesType = typeFilter === 'All' || e.type === typeFilter;

    const amt = e.amount;
    const min = minAmount ? parseFloat(minAmount) : -Infinity;
    const max = maxAmount ? parseFloat(maxAmount) : Infinity;
    const matchesAmount = amt >= min && amt <= max;

    return matchesSearch && matchesParty && matchesType && matchesAmount;
  });

  const handleResetSearch = () => {
    setQuery('');
    setPartyFilter('All');
    setMinAmount('');
    setMaxAmount('');
    setTypeFilter('All');
  };

  return (
    <div className="p-6 space-y-6 flex-1 overflow-y-auto bg-slate-50 min-h-screen" id="search-view">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Advanced Search</h2>
        <p className="text-sm text-slate-500">Query and filter ledger entries across all parameters instantly.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Search & Filter Inputs Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider flex items-center">
            <Filter className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
            <span>Search Parameters</span>
          </h3>

          {/* Search text */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Keyword</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search party or remark..."
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 pl-9 pr-3 py-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Party list */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Party</label>
            <select
              value={partyFilter}
              onChange={e => setPartyFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="All">All Parties</option>
              {parties.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Type */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Type</label>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="All">All Transactions</option>
              <option value="Diya">Diya (Credit)</option>
              <option value="Liya">Liya (Debit)</option>
            </select>
          </div>

          {/* Amount range */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Min (₹)</label>
              <input
                type="number"
                value={minAmount}
                onChange={e => setMinAmount(e.target.value)}
                placeholder="0"
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 p-2 text-xs rounded-lg outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Max (₹)</label>
              <input
                type="number"
                value={maxAmount}
                onChange={e => setMaxAmount(e.target.value)}
                placeholder="No max"
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 p-2 text-xs rounded-lg outline-none font-mono"
              />
            </div>
          </div>

          <button
            onClick={handleResetSearch}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-lg transition-all"
          >
            Reset Filters
          </button>
        </div>

        {/* Search Results list */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-3 flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h3 className="font-bold text-slate-800 text-sm">Query matches ({filtered.length})</h3>
            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">Dynamic results</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3" id="search-results-output">
            {filtered.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 py-16 space-y-2">
                <Search className="w-8 h-8 stroke-[1.2]" />
                <p className="text-xs">No entries match your search criteria.</p>
              </div>
            ) : (
              filtered.map(e => (
                <div key={e.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between hover:border-slate-200 transition-all gap-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-800 text-xs">{e.partyName}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                        e.type === 'Diya' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
                      }`}>
                        {e.type}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">{e.remark}</div>
                    <div className="text-[10px] text-slate-400 mt-2 font-mono">
                      {new Date(e.date).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200/50">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Amount</span>
                      <span className="text-sm font-extrabold text-slate-700 font-mono">
                        ₹ {e.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <button
                      onClick={() => onEditEntry(e)}
                      className="bg-blue-50 border border-blue-100 hover:bg-blue-100 text-blue-600 font-semibold text-xs px-3 py-1.5 rounded-lg transition-all"
                    >
                      Go to Edit
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 2. BACKUP & RESTORE VIEW
// ==========================================
interface BackupViewProps {
  parties: Party[];
  entries: LedgerEntry[];
  onRestoreData: (restoredParties: Party[], restoredEntries: LedgerEntry[]) => void;
  onClearAllData: () => void;
  showToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export function BackupView({ parties, entries, onRestoreData, onClearAllData, showToast }: BackupViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Fully functional backup download
  const handleDownloadBackup = () => {
    const backupObj = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      parties,
      entries
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    
    const formattedDate = new Date().toISOString().slice(0, 10);
    downloadAnchor.setAttribute("download", `party_ledger_backup_${formattedDate}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
    
    showToast('Database backup file downloaded!', 'success');
  };

  // Validate and parse backup file upload
  const processBackupFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json && Array.isArray(json.parties) && Array.isArray(json.entries)) {
          // Success! Restore.
          onRestoreData(json.parties, json.entries);
          showToast(`Successfully restored ${json.parties.length} parties and ${json.entries.length} entries!`, 'success');
        } else {
          showToast('Invalid backup file structure: missing parties or entries', 'error');
        }
      } catch (e) {
        showToast('Error reading file. Please upload a valid JSON backup', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processBackupFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processBackupFile(e.dataTransfer.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="p-6 space-y-6 flex-1 overflow-y-auto bg-slate-50 min-h-screen" id="backup-view">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Backup & Restore</h2>
        <p className="text-sm text-slate-500">Safeguard your financial ledger. Export backups or restore historical books instantly.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Backup export block */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h3 className="font-extrabold text-slate-800 text-base flex items-center space-x-2">
              <Download className="w-5 h-5 text-emerald-500" />
              <span>Export Offline Backup</span>
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Download your complete ledger book database file as a `.json` archive. You can store this safely on your desktop, drive, or phone to recover your data anytime.
            </p>
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100 text-xs space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Ledger Parties:</span>
                <span className="font-bold text-slate-700">{parties.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Entries:</span>
                <span className="font-bold text-slate-700">{entries.length}</span>
              </div>
            </div>
          </div>
          <button
            onClick={handleDownloadBackup}
            className="w-full flex items-center justify-center space-x-2 py-3 bg-[#10b981] hover:bg-emerald-600 active:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-all shadow-md shadow-emerald-100 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Backup (.json)</span>
          </button>
        </div>

        {/* Restore import block */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h3 className="font-extrabold text-slate-800 text-base flex items-center space-x-2">
              <Upload className="w-5 h-5 text-blue-500" />
              <span>Restore From Backup</span>
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Upload a previously downloaded `.json` ledger backup file to restore your entire profile, parties, and entries list.
            </p>
          </div>

          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={triggerFileSelect}
            className={`flex-1 border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2 ${
              dragActive 
                ? 'border-blue-500 bg-blue-50/50' 
                : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            <Upload className="w-7 h-7 text-slate-400" />
            <span className="text-xs font-bold text-slate-600">Drag & Drop backup file here</span>
            <span className="text-[10px] text-slate-400 font-mono">or click to browse from system</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-rose-50/50 p-6 rounded-xl border border-rose-100 shadow-sm md:col-span-2 space-y-3">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-rose-500 mt-0.5" />
            <div>
              <h4 className="font-bold text-rose-800 text-sm">Danger Zone</h4>
              <p className="text-xs text-rose-600">
                Resetting the ledger database deletes all registered parties, transactions, configurations, and settings from local browser storage. This cannot be undone.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 pt-1.5">
            <button
              onClick={() => {
                setShowClearConfirm(true);
              }}
              className="flex items-center justify-center space-x-1 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Erase Database & Factory Reset</span>
            </button>
          </div>
        </div>

      </div>

      <ConfirmationModal
        isOpen={showClearConfirm}
        title="Erase Database & Factory Reset"
        message="WARNING: This will permanently delete ALL parties, companies, and transactions. Are you absolutely sure? This action cannot be undone."
        confirmText="Yes, Erase Everything"
        cancelText="Cancel"
        onConfirm={() => {
          onClearAllData();
          setShowClearConfirm(false);
        }}
        onCancel={() => setShowClearConfirm(false)}
        variant="danger"
      />
    </div>
  );
}

// ==========================================
// 3. SETTINGS VIEW
// ==========================================
interface SettingsViewProps {
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
  showToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export function SettingsView({ settings, onSaveSettings, showToast }: SettingsViewProps) {
  const [adminName, setAdminName] = useState(settings.adminName);
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);
  const [companyName, setCompanyName] = useState(settings.companyName);
  const [theme, setTheme] = useState<'light' | 'dark'>(settings.theme || 'light');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminName.trim()) {
      showToast('Admin name is required', 'error');
      return;
    }
    onSaveSettings({
      adminName: adminName.trim(),
      currencySymbol,
      companyName: companyName.trim(),
      theme
    });
    showToast('Settings saved successfully!', 'success');
  };

  return (
    <div className="p-6 space-y-6 flex-1 overflow-y-auto bg-slate-50 min-h-screen" id="settings-view">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">App Settings</h2>
        <p className="text-sm text-slate-500">Configure personalization and ledger variables.</p>
      </div>

      <div className="max-w-2xl bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Admin Profile name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Owner Name</label>
              <input
                type="text"
                value={adminName}
                onChange={e => setAdminName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>

            {/* Company / Shop Name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company / Shop Name</label>
              <input
                type="text"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>

            {/* Currency Symbol */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Currency Indicator</label>
              <select
                value={currencySymbol}
                onChange={e => setCurrencySymbol(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                <option value="₹">Rupee (₹) - INR</option>
                <option value="$">Dollar ($) - USD</option>
                <option value="€">Euro (€) - EUR</option>
                <option value="£">Pound (£) - GBP</option>
                <option value="AED">Dirham (AED)</option>
              </select>
            </div>

            {/* Theme Toggle (Light/Dark) */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Application Theme</label>
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex items-center justify-center space-x-1.5 py-2 px-3 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    theme === 'light'
                      ? 'bg-white border border-slate-200 text-slate-800 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Light Mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex items-center justify-center space-x-1.5 py-2 px-3 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-[#1e293b] border border-slate-700 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Moon className="w-4 h-4 text-indigo-400" />
                  <span>Dark Mode</span>
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#10b981] hover:bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 4. ABOUT VIEW
// ==========================================
export function AboutView() {
  return (
    <div className="p-6 space-y-6 flex-1 overflow-y-auto bg-slate-50 min-h-screen" id="about-view">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">About Party Ledger Pro</h2>
        <p className="text-sm text-slate-500">The premier digital khata ledger application for offline-first personal bookkeeping.</p>
      </div>

      <div className="max-w-3xl bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center text-white text-3xl font-black shadow-lg">
              ₹
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="text-lg font-black text-slate-800">Party Ledger Pro</h3>
              <p className="text-xs text-slate-400">Version 1.0.0 (Stable Production Build)</p>
              <p className="text-xs text-slate-500 font-medium">Developed for personal and commercial bookkeeping.</p>
            </div>
          </div>

          {/* Creator Profile Section with Round Avatar & Name requested by the user */}
          <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200/60 shadow-sm shrink-0">
            <div className="relative">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-emerald-500 shadow-md">
                <img 
                  src={pabloAvatar} 
                  alt="Pablo" 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full animate-pulse" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Creator</div>
              <div className="text-xs font-black text-slate-800 uppercase tracking-wide">PABLO</div>
              <div className="text-[10px] text-slate-500">Created by Pablo</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-extrabold text-sm text-slate-800">What is a Party Ledger?</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            In South Asian business vocabulary, a **Ledger Book (Khata)** maintains running transactions under two main heads:
          </p>
          <ul className="list-disc pl-5 text-xs text-slate-600 space-y-2 leading-relaxed">
            <li>
              <strong>Diya (Credit / We Gave):</strong> Denotes cash, payment, or assets lent to a party. This represents money we are entitled to receive (Receivables / Assets).
            </li>
            <li>
              <strong>Liya (Debit / We Took):</strong> Denotes money, loans, or services taken from a party. This represents money we are obligated to pay back (Payables / Liabilities).
            </li>
          </ul>

          <h4 className="font-extrabold text-sm text-slate-800 pt-2">Technical Features</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="font-bold block text-slate-800 mb-1">Local Sandbox Storage</span>
              Saved inside secure browser local storage. Never uploads data to unrequested servers.
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="font-bold block text-slate-800 mb-1">Accounting Mathematics</span>
              Cumulative running balance automatically recalculates chronologically.
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="font-bold block text-slate-800 mb-1">Interactive SVG Charts</span>
              Renders instant Credit vs Debit bars without heavy library bloating.
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="font-bold block text-slate-800 mb-1">Flexible Backup Protocols</span>
              Easily export as CSV/Excel summaries or download complete JSON backup files.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
