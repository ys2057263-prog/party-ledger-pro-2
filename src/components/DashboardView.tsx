import React, { useState } from 'react';
import { 
  TrendingUp, 
  Users, 
  FileText, 
  ArrowUpRight, 
  ArrowDownRight,
  Plus,
  FileDown,
  FileUp,
  Settings,
  Database,
  Calendar,
  Search,
  X
} from 'lucide-react';
import { Party, LedgerEntry } from '../types';

interface DashboardViewProps {
  parties: Party[];
  entries: LedgerEntry[];
  totalBalance: number;
  totalDiyaToday: number;
  totalLiyaToday: number;
  todayEntriesCount: number;
  onAddPartyClick: () => void;
  onImportClick: () => void;
  onExportClick: () => void;
  onBackupClick: () => void;
  onSettingsClick: () => void;
  setViewAllEntries: () => void;
  setViewAllParties: () => void;
}

export default function DashboardView({
  parties,
  entries,
  totalBalance,
  totalDiyaToday,
  totalLiyaToday,
  todayEntriesCount,
  onAddPartyClick,
  onImportClick,
  onExportClick,
  onBackupClick,
  onSettingsClick,
  setViewAllEntries,
  setViewAllParties,
}: DashboardViewProps) {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Calculate party balances
  const getPartyBalance = (partyId: string) => {
    const party = parties.find(p => p.id === partyId);
    if (!party) return 0;
    
    let bal = 0;
    if (party.openingBalanceType === 'Diya') bal += party.openingBalance;
    if (party.openingBalanceType === 'Liya') bal -= party.openingBalance;
    
    const partyEntries = entries.filter(e => e.partyId === partyId);
    partyEntries.forEach(e => {
      if (e.type === 'Diya') bal += e.amount;
      if (e.type === 'Liya') bal -= e.amount;
    });
    return bal;
  };

  // Filter entries and parties by the search query in real-time
  const filteredEntries = entries.filter(e => 
    e.partyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (e.remark && e.remark.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredParties = parties.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get recent 5 entries from the filtered list
  const recentEntries = [...filteredEntries]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Get top 5 parties from the filtered list sorted by absolute balance
  const topParties = filteredParties
    .map(p => ({
      ...p,
      balance: getPartyBalance(p.id)
    }))
    .sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance))
    .slice(0, 5);

  // Generate dynamic chart data for last 7 active days of transaction
  // Find unique last 7 dates that have transactions, or default to last 7 days
  const getChartData = () => {
    const dataMap: { [key: string]: { dateStr: string; diya: number; liya: number } } = {};
    
    // Initialize last 7 calendar days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayLabel = d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
      const key = d.toDateString();
      dataMap[key] = { dateStr: dayLabel, diya: 0, liya: 0 };
    }

    // Accumulate entries
    entries.forEach(e => {
      const entryDate = new Date(e.date);
      const key = entryDate.toDateString();
      if (dataMap[key]) {
        if (e.type === 'Diya') {
          dataMap[key].diya += e.amount;
        } else {
          dataMap[key].liya += e.amount;
        }
      }
    });

    return Object.values(dataMap);
  };

  const chartData = getChartData();
  const maxAmount = Math.max(
    ...chartData.map(d => Math.max(d.diya, d.liya, 50000))
  );

  // Format date helper for display
  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const strTime = `${day}-${month}-${year} ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
    return strTime;
  };

  return (
    <div className="space-y-6 flex-1 overflow-y-auto p-6 bg-slate-50 min-h-screen" id="dashboard-view">
      {/* Top Header Row with Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="dashboard-header">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight font-sans">Dashboard</h2>
          <p className="text-sm text-slate-500">Welcome back, Admin. Here is your ledger overview.</p>
        </div>
        
        {/* Header Actions Buttons - Highly Styled and Fully Functional */}
        <div className="flex flex-wrap items-center gap-2" id="header-actions">
          <button 
            onClick={onAddPartyClick}
            className="flex items-center space-x-1.5 px-3 py-2 bg-[#10b981] hover:bg-emerald-600 active:bg-emerald-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-all"
            id="btn-add-party"
          >
            <Plus className="w-4 h-4" />
            <span>Add Party</span>
          </button>
          
          <button 
            onClick={onImportClick}
            className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg shadow-sm transition-all"
            id="btn-import-data"
          >
            <FileUp className="w-4 h-4 text-slate-500" />
            <span>Import</span>
          </button>

          <button 
            onClick={onExportClick}
            className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg shadow-sm transition-all"
            id="btn-export-data"
          >
            <FileDown className="w-4 h-4 text-slate-500" />
            <span>Export</span>
          </button>

          <button 
            onClick={onBackupClick}
            className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg shadow-sm transition-all"
            id="btn-backup-data"
          >
            <Database className="w-4 h-4 text-slate-500" />
            <span>Backup</span>
          </button>

          <button 
            onClick={onSettingsClick}
            className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg shadow-sm transition-all"
            id="btn-settings"
          >
            <Settings className="w-4 h-4 text-slate-500" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4" id="kpi-row">
        {/* Card 1: Total Balance */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between" id="kpi-total-balance">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-[#10b981] uppercase tracking-wider">Total Balance</span>
              <span className="p-1.5 bg-emerald-50 rounded-lg text-[#10b981]">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>
            <div className="text-xl font-extrabold text-slate-800 mt-2 font-mono">
              ₹ {totalBalance.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[10px] text-slate-400 block mb-1">All Parties Net</span>
            {/* Sparkline */}
            <svg className="w-full h-8" viewBox="0 0 100 20" preserveAspectRatio="none">
              <path d="M0 15 Q25 5, 50 12 T100 8" fill="none" stroke="#10b981" strokeWidth="2" />
            </svg>
          </div>
        </div>

        {/* Card 2: Total Parties */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between" id="kpi-total-parties">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Total Parties</span>
              <span className="p-1.5 bg-blue-50 rounded-lg text-blue-600">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <div className="text-xl font-extrabold text-slate-800 mt-2 font-mono">
              {parties.length}
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[10px] text-slate-400 block mb-1">Active Accounts</span>
            {/* Sparkline */}
            <svg className="w-full h-8" viewBox="0 0 100 20" preserveAspectRatio="none">
              <path d="M0 18 Q20 18, 40 10 T80 5 T100 12" fill="none" stroke="#2563eb" strokeWidth="2" />
            </svg>
          </div>
        </div>

        {/* Card 3: Today's Entries */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between" id="kpi-today-entries">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-violet-600 uppercase tracking-wider">Today's Entries</span>
              <span className="p-1.5 bg-violet-50 rounded-lg text-violet-600">
                <FileText className="w-4 h-4" />
              </span>
            </div>
            <div className="text-xl font-extrabold text-slate-800 mt-2 font-mono">
              {todayEntriesCount}
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[10px] text-slate-400 block mb-1">
              {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
            {/* Sparkline */}
            <svg className="w-full h-8" viewBox="0 0 100 20" preserveAspectRatio="none">
              <path d="M0 10 L20 18 L40 5 L60 15 L80 8 L100 12" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Card 4: Total Diya Today */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between" id="kpi-total-diya">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-[#10b981] uppercase tracking-wider">Total Diya (We Gave)</span>
              <span className="p-1 bg-emerald-50 rounded-lg text-[#10b981]">
                <ArrowUpRight className="w-5 h-5" />
              </span>
            </div>
            <div className="text-xl font-extrabold text-slate-800 mt-2 font-mono">
              ₹ {totalDiyaToday.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2">
            <span className="text-[10px] text-slate-400">Today's Credit</span>
            <span className="text-[10px] font-bold text-emerald-500 flex items-center">
              ▲ Outflow
            </span>
          </div>
        </div>

        {/* Card 5: Total Liya Today */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between" id="kpi-total-liya">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">Total Liya (We Took)</span>
              <span className="p-1 bg-rose-50 rounded-lg text-rose-500">
                <ArrowDownRight className="w-5 h-5" />
              </span>
            </div>
            <div className="text-xl font-extrabold text-slate-800 mt-2 font-mono">
              ₹ {totalLiyaToday.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2">
            <span className="text-[10px] text-slate-400">Today's Debit</span>
            <span className="text-[10px] font-bold text-rose-500 flex items-center">
              ▼ Inflow
            </span>
          </div>
        </div>
      </div>

      {/* Quick Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4" id="dashboard-search-container">
        <div className="flex-1 max-w-lg relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            id="dashboard-search"
            type="text"
            className="block w-full pl-10 pr-10 py-2 border border-slate-200 rounded-lg text-xs bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans text-slate-800"
            placeholder="Search parties by name, or entries by party name / narration..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 active:text-slate-800"
              title="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {searchQuery && (
          <div className="flex items-center space-x-2.5 text-xs text-slate-600">
            <span className="font-medium">
              Found <strong className="text-slate-800 font-bold">{filteredParties.length}</strong> {filteredParties.length === 1 ? 'party' : 'parties'} and <strong className="text-slate-800 font-bold">{filteredEntries.length}</strong> {filteredEntries.length === 1 ? 'entry' : 'entries'}
            </span>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => setSearchQuery('')}
              className="text-[#10b981] hover:text-emerald-600 hover:underline font-bold transition-all"
            >
              Clear Filter
            </button>
          </div>
        )}
      </div>

      {/* Middle Row with Dynamic Visuals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-middle-row">
        
        {/* Left column: Recent Entries */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-4 flex flex-col h-[380px]" id="recent-entries-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800 text-sm tracking-tight">Recent Entries</h3>
            <span className="text-[11px] font-bold text-slate-400 uppercase font-mono">Real-time</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1" id="recent-entries-list">
            {recentEntries.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2 py-8">
                <FileText className="w-8 h-8 stroke-[1.5]" />
                <p className="text-xs">No entries recorded yet.</p>
              </div>
            ) : (
              recentEntries.map((e) => (
                <div key={e.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between hover:border-slate-200 transition-all">
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-800 text-xs truncate max-w-[150px]">{e.partyName}</div>
                    <div className="text-[10px] text-slate-400 flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {formatDateTime(e.date)}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      e.type === 'Diya' 
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                        : 'bg-rose-50 text-rose-600 border border-rose-100'
                    }`}>
                      {e.type}
                    </span>
                    <div className="text-xs font-bold text-slate-700 mt-1 font-mono">
                      ₹{e.amount.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <button 
            onClick={setViewAllEntries}
            className="w-full mt-4 py-2 border-t border-slate-100 text-center text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-all"
            id="link-view-all-entries"
          >
            View All Entries →
          </button>
        </div>

        {/* Middle column: Top Parties (By Balance) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-4 flex flex-col h-[380px]" id="top-parties-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800 text-sm tracking-tight">Top Parties <span className="text-xs text-slate-400 font-normal">(By Balance)</span></h3>
            <span className="text-[11px] font-bold text-slate-400 uppercase font-mono">Volume</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1" id="top-parties-list">
            {topParties.map((p, index) => (
              <div key={p.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between hover:border-slate-200 transition-all">
                <div className="flex items-center space-x-2.5">
                  <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                    {index + 1}
                  </div>
                  <div className="space-y-0.5">
                    <div className="font-semibold text-slate-800 text-xs truncate max-w-[130px]">{p.name}</div>
                    {p.phone && p.phone !== 'No Mobile' && (
                      <div className="text-[9px] text-slate-400 font-mono">{p.phone}</div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-bold font-mono ${p.balance >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                    ₹{Math.abs(p.balance).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[9px] text-slate-400">
                    {p.balance >= 0 ? 'To Get (Diya)' : 'To Give (Liya)'}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={setViewAllParties}
            className="w-full mt-4 py-2 border-t border-slate-100 text-center text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-all"
            id="link-view-all-parties"
          >
            View All Parties →
          </button>
        </div>

        {/* Right column: Dynamic Grouped Bar Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-4 flex flex-col h-[380px]" id="chart-card">
          <div className="mb-4">
            <h3 className="font-bold text-slate-800 text-sm tracking-tight">Credit vs Debit <span className="text-xs text-slate-400 font-normal">(Last 7 Days)</span></h3>
            {/* Chart Legend */}
            <div className="flex items-center space-x-3 mt-2 text-[10px] font-semibold text-slate-600">
              <span className="flex items-center"><span className="w-2.5 h-2.5 bg-emerald-500 rounded mr-1"></span>Diya (Credit)</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 bg-rose-500 rounded mr-1"></span>Liya (Debit)</span>
            </div>
          </div>

          {/* Interactive Custom SVG Chart */}
          <div className="flex-1 relative flex items-end justify-between pb-6 pt-4 h-full" id="svg-chart-container">
            {/* Y Axis Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between text-[8px] font-mono text-slate-400 pointer-events-none pb-6">
              <div className="border-b border-slate-100 w-full text-right pr-1">₹{(maxAmount).toLocaleString('en-IN')}</div>
              <div className="border-b border-slate-100 w-full text-right pr-1">₹{(maxAmount / 2).toLocaleString('en-IN')}</div>
              <div className="border-b border-slate-100 w-full text-right pr-1">₹0</div>
            </div>

            {/* Bars container */}
            <div className="flex-1 flex items-end justify-around h-full z-10 pl-6">
              {chartData.map((d, index) => {
                const diyaHeight = maxAmount > 0 ? (d.diya / maxAmount) * 100 : 0;
                const liyaHeight = maxAmount > 0 ? (d.liya / maxAmount) * 100 : 0;

                return (
                  <div key={index} className="flex flex-col items-center space-y-2 w-1/8 relative">
                    {/* Hover tooltip */}
                    {hoveredBar === index && (
                      <div className="absolute -top-16 bg-slate-800 text-white text-[9px] p-2 rounded shadow-md z-20 pointer-events-none w-28 text-center border border-slate-700">
                        <div className="font-bold border-b border-slate-700 pb-0.5 mb-1 text-slate-300">{d.dateStr}</div>
                        <div className="text-emerald-400 font-semibold font-mono">Diya: ₹{d.diya.toLocaleString('en-IN')}</div>
                        <div className="text-rose-400 font-semibold font-mono">Liya: ₹{d.liya.toLocaleString('en-IN')}</div>
                      </div>
                    )}

                    {/* Side-by-side grouped bars */}
                    <div 
                      className="flex items-end space-x-1 h-36"
                      onMouseEnter={() => setHoveredBar(index)}
                      onMouseLeave={() => setHoveredBar(null)}
                    >
                      {/* Diya bar */}
                      <div 
                        style={{ height: `${Math.max(diyaHeight, 3)}%` }} 
                        className="w-3.5 bg-emerald-500 rounded-t-sm hover:opacity-85 transition-all duration-300 shadow-sm"
                      ></div>
                      {/* Liya bar */}
                      <div 
                        style={{ height: `${Math.max(liyaHeight, 3)}%` }} 
                        className="w-3.5 bg-rose-500 rounded-t-sm hover:opacity-85 transition-all duration-300 shadow-sm"
                      ></div>
                    </div>

                    {/* Date label */}
                    <span className="text-[9px] text-slate-500 font-mono font-bold leading-none transform -rotate-12 mt-1 block">
                      {d.dateStr}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
