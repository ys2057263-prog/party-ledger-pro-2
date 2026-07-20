import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  Printer, 
  User, 
  Phone, 
  MapPin, 
  Calendar,
  Layers,
  FileText,
  AlertCircle,
  Clock,
  Briefcase,
  Trash2
} from 'lucide-react';
import { Party, LedgerEntry } from '../types';
import ConfirmationModal from './ConfirmationModal';

interface PartyStatementsViewProps {
  parties: Party[];
  entries: LedgerEntry[];
  onAddEntry: (entry: Omit<LedgerEntry, 'id' | 'createdAt' | 'companyId'> | Omit<LedgerEntry, 'id' | 'createdAt' | 'companyId'>[]) => void;
  onDeleteParty?: (id: string) => void;
  showToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function PartyStatementsView({
  parties,
  entries,
  onAddEntry,
  onDeleteParty,
  showToast
}: PartyStatementsViewProps) {
  const [selectedPartyId, setSelectedPartyId] = useState<string>('');
  const [partySearch, setPartySearch] = useState<string>('');
  const [showDeletePartyConfirm, setShowDeletePartyConfirm] = useState<boolean>(false);
  
  // Quick entry form inside the statement view
  const [showQuickForm, setShowQuickForm] = useState<boolean>(false);
  const [quickAmount, setQuickAmount] = useState<string>('');
  const [quickType, setQuickType] = useState<'Diya' | 'Liya'>('Diya');
  const [quickRemark, setQuickRemark] = useState<string>('');
  const [quickDate, setQuickDate] = useState<string>('');

  // Set default timezone date-time
  useEffect(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localTimeStr = (new Date(now.getTime() - offset)).toISOString().slice(0, 16);
    setQuickDate(localTimeStr);
  }, []);

  // Compute balance for a given party
  const getPartyStats = (party: Party) => {
    let bal = 0;
    if (party.openingBalanceType === 'Diya') bal += party.openingBalance;
    if (party.openingBalanceType === 'Liya') bal -= party.openingBalance;

    const partyEntries = entries.filter((e) => e.partyId === party.id);
    let totalDiya = 0;
    let totalLiya = 0;

    partyEntries.forEach((e) => {
      if (e.type === 'Diya') {
        bal += e.amount;
        totalDiya += e.amount;
      } else if (e.type === 'Liya') {
        bal -= e.amount;
        totalLiya += e.amount;
      }
    });

    return {
      netBalance: bal,
      totalDiya,
      totalLiya,
      entriesCount: partyEntries.length
    };
  };

  // Filter parties based on search
  const filteredParties = parties.filter((p) =>
    p.name.toLowerCase().includes(partySearch.toLowerCase()) ||
    p.phone.includes(partySearch)
  );

  // Set default selected party if none selected
  useEffect(() => {
    if (parties.length > 0 && !selectedPartyId) {
      setSelectedPartyId(parties[0].id);
    }
  }, [parties, selectedPartyId]);

  const activeParty = parties.find((p) => p.id === selectedPartyId);
  const activePartyStats = activeParty ? getPartyStats(activeParty) : null;

  // Filter and sort entries for selected party chronologically (oldest first for running balance)
  const partyEntries = activeParty
    ? entries
        .filter((e) => e.partyId === activeParty.id)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    : [];

  // Compute running balances for the ledger
  const computedLedgerRows = () => {
    if (!activeParty) return [];
    
    let runningBal = 0;
    if (activeParty.openingBalanceType === 'Diya') runningBal += activeParty.openingBalance;
    if (activeParty.openingBalanceType === 'Liya') runningBal -= activeParty.openingBalance;

    return partyEntries.map((e) => {
      if (e.type === 'Diya') {
        runningBal += e.amount;
      } else {
        runningBal -= e.amount;
      }
      return {
        ...e,
        runningBalance: runningBal
      };
    });
  };

  const ledgerRows = computedLedgerRows();
  // Reverse chronological for table display (Newest on top)
  const displayLedgerRows = [...ledgerRows].reverse();

  const handleAddQuickEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeParty) return;

    const parsedAmount = parseFloat(quickAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      showToast('Please enter a valid amount', 'error');
      return;
    }

    onAddEntry({
      partyId: activeParty.id,
      partyName: activeParty.name,
      date: new Date(quickDate).toISOString(),
      type: quickType,
      amount: parsedAmount,
      remark: quickRemark.trim() || (quickType === 'Diya' ? 'Gave credit' : 'Took debit')
    });

    showToast('Entry recorded successfully!', 'success');
    setQuickAmount('');
    setQuickRemark('');
    setShowQuickForm(false);
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${day}-${month}-${year} ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-slate-50 min-h-screen" id="party-statements-view">
      
      {/* LEFT SIDEBAR: Party Selector List */}
      <div className="w-full lg:w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 print:hidden" id="statements-sidebar">
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div>
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Party Khata</h2>
            <p className="text-[11px] text-slate-400">Select a party to view entire consolidated statement.</p>
          </div>
          {/* Search Party */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search party by name..."
              value={partySearch}
              onChange={(e) => setPartySearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 pl-9 pr-3 py-2 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>

        {/* Parties list */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100" id="statements-parties-list">
          {filteredParties.length === 0 ? (
            <div className="p-8 text-center text-slate-400 space-y-2">
              <User className="w-6 h-6 mx-auto stroke-[1.2]" />
              <p className="text-xs">No parties found.</p>
            </div>
          ) : (
            filteredParties.map((p) => {
              const stats = getPartyStats(p);
              const isActive = p.id === selectedPartyId;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPartyId(p.id);
                    setShowQuickForm(false);
                  }}
                  className={`w-full text-left p-3.5 transition-all flex items-center justify-between ${
                    isActive 
                      ? 'bg-emerald-50/70 border-l-4 border-emerald-500' 
                      : 'hover:bg-slate-50/50'
                  }`}
                >
                  <div className="space-y-1 min-w-0 pr-2">
                    <div className="font-bold text-slate-800 text-xs truncate">{p.name}</div>
                    {p.phone && p.phone !== 'No Mobile' ? (
                      <div className="text-[10px] text-slate-400 flex items-center font-mono">
                        <Phone className="w-2.5 h-2.5 mr-1" />
                        {p.phone}
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400 font-medium">Ledger Account</div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`font-mono text-xs font-bold block ${
                      stats.netBalance >= 0 ? 'text-emerald-600' : 'text-rose-500'
                    }`}>
                      ₹{Math.abs(stats.netBalance).toLocaleString('en-IN')}
                    </span>
                    <span className="text-[9px] text-slate-400 block">
                      {stats.netBalance >= 0 ? 'Diya' : 'Liya'}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT WORKSPACE: Detailed Statement Ledger */}
      <div className="flex-1 flex flex-col overflow-hidden" id="statement-detail-panel">
        {activeParty && activePartyStats ? (
          <div className="flex-1 flex flex-col overflow-hidden p-6 space-y-4">
            
            {/* Header: Party Info and Action Buttons */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4 print:pb-6" id="statement-header">
              <div className="flex items-start space-x-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xl shadow-inner border border-emerald-200 uppercase">
                  {activeParty.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
                    <span>{activeParty.name}</span>
                  </h2>
                  
                  {/* Party Subtitles (Phone, Address, Date) */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 text-xs mt-1">
                    {activeParty.phone && activeParty.phone !== 'No Mobile' && (
                      <span className="flex items-center font-mono">
                        <Phone className="w-3.5 h-3.5 text-slate-400 mr-1" />
                        {activeParty.phone}
                      </span>
                    )}
                    {activeParty.address && activeParty.address !== 'No Address' && (
                      <span className="flex items-center">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1" />
                        {activeParty.address}
                      </span>
                    )}
                    <span className="text-[10px] text-slate-400">
                      Opened: {new Date(activeParty.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Add Entry, Print */}
              <div className="flex items-center space-x-2 shrink-0 print:hidden">
                <button
                  onClick={() => setShowQuickForm(!showQuickForm)}
                  className="flex items-center space-x-1 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-lg transition-all shadow-sm"
                  id="btn-quick-transaction"
                >
                  <Plus className="w-4 h-4" />
                  <span>Naya Hishab (Quick Entry)</span>
                </button>
                <button
                  onClick={handlePrint}
                  className="flex items-center space-x-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-xs rounded-lg transition-all"
                  id="btn-print-statement"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Book</span>
                </button>
                {onDeleteParty && (
                  <button
                    onClick={() => setShowDeletePartyConfirm(true)}
                    className="flex items-center space-x-1 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-xs rounded-lg transition-all cursor-pointer"
                    id="btn-delete-party"
                    title="Delete Party & All Entries"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Account</span>
                  </button>
                )}
              </div>
            </div>

            {/* Quick entry form inline */}
            {showQuickForm && (
              <form onSubmit={handleAddQuickEntry} className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 space-y-3 animate-slide-in print:hidden">
                <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                  <span className="text-xs font-bold text-emerald-800 uppercase flex items-center">
                    <Briefcase className="w-4 h-4 mr-1.5" />
                    <span>Quick Entry for {activeParty.name}</span>
                  </span>
                  <button 
                    type="button" 
                    onClick={() => setShowQuickForm(false)}
                    className="text-emerald-600 hover:text-emerald-800 text-xs font-bold"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-3">
                    <label className="block text-[10px] font-bold text-emerald-800 uppercase mb-1">Transaction</label>
                    <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-lg border border-emerald-100">
                      <button
                        type="button"
                        onClick={() => setQuickType('Diya')}
                        className={`py-1.5 px-2 rounded font-bold text-[10px] text-center transition-all ${
                          quickType === 'Diya' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Diya (Credit)
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickType('Liya')}
                        className={`py-1.5 px-2 rounded font-bold text-[10px] text-center transition-all ${
                          quickType === 'Liya' ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Liya (Debit)
                      </button>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-emerald-800 uppercase mb-1">Amount (₹)</label>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="0.00"
                      value={quickAmount}
                      onChange={(e) => setQuickAmount(e.target.value)}
                      className="w-full bg-white border border-slate-200 text-slate-800 p-2 text-xs rounded-lg outline-none font-mono font-bold"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-[10px] font-bold text-emerald-800 uppercase mb-1">Date & Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={quickDate}
                      onChange={(e) => setQuickDate(e.target.value)}
                      className="w-full bg-white border border-slate-200 text-slate-800 p-2 text-xs rounded-lg outline-none font-mono"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block text-[10px] font-bold text-emerald-800 uppercase mb-1">Remark / Description</label>
                    <input
                      type="text"
                      placeholder="e.g. Received Cash, Advance Payment..."
                      value={quickRemark}
                      onChange={(e) => setQuickRemark(e.target.value)}
                      className="w-full bg-white border border-slate-200 text-slate-800 p-2 text-xs rounded-lg outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-md"
                  >
                    Save Transaction
                  </button>
                </div>
              </form>
            )}

            {/* Consolidated Statement Balance KPIs (Show opening balance as well) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="statement-kpis">
              {/* Opening Balance */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Opening Balance</span>
                <div className="mt-2">
                  <span className="text-base font-extrabold text-slate-700 font-mono">
                    ₹ {activeParty.openingBalance.toLocaleString('en-IN')}
                  </span>
                  <span className={`text-[9px] font-bold ml-1.5 px-1.5 py-0.2 rounded ${
                    activeParty.openingBalanceType === 'Diya'
                      ? 'bg-emerald-50 text-emerald-600'
                      : activeParty.openingBalanceType === 'Liya'
                      ? 'bg-rose-50 text-rose-500'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {activeParty.openingBalanceType === 'None' ? 'None' : activeParty.openingBalanceType}
                  </span>
                </div>
              </div>

              {/* Total Diya */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">Total DIya (Gave)</span>
                <div className="mt-2 text-base font-extrabold text-emerald-600 font-mono">
                  ₹ {activePartyStats.totalDiya.toLocaleString('en-IN')}
                </div>
              </div>

              {/* Total Liya */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider block">Total Liya (Took)</span>
                <div className="mt-2 text-base font-extrabold text-rose-500 font-mono">
                  ₹ {activePartyStats.totalLiya.toLocaleString('en-IN')}
                </div>
              </div>

              {/* Net Balance (Pura Hishab) */}
              <div className={`p-4 rounded-xl border shadow-sm flex flex-col justify-between ${
                activePartyStats.netBalance >= 0 
                  ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900' 
                  : 'bg-rose-50/50 border-rose-200 text-rose-950'
              }`}>
                <span className="text-[10px] font-bold uppercase tracking-wider block text-slate-500">Pura Hishab (Net Balance)</span>
                <div className="mt-2">
                  <span className="text-lg font-black font-mono">
                    ₹ {Math.abs(activePartyStats.netBalance).toLocaleString('en-IN')}
                  </span>
                  <span className={`text-[9px] font-black ml-1 px-2 py-0.5 rounded-full uppercase ${
                    activePartyStats.netBalance >= 0 
                      ? 'bg-emerald-500 text-white' 
                      : 'bg-rose-500 text-white'
                  }`}>
                    {activePartyStats.netBalance >= 0 ? 'To Get (Diya)' : 'To Give (Liya)'}
                  </span>
                </div>
              </div>
            </div>

            {/* Print Header ONLY visible during print */}
            <div className="hidden print:block border-b border-slate-300 pb-4 mb-4 text-xs font-sans">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-xl font-bold uppercase text-slate-800">Account Ledger Statement</h1>
                  <p className="text-slate-500 mt-1">Generated: {new Date().toLocaleDateString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <h3 className="font-extrabold text-sm">{activeParty.name}</h3>
                  {activeParty.phone && activeParty.phone !== 'No Mobile' && (
                    <p className="font-mono text-[11px] text-slate-500">Phone: {activeParty.phone}</p>
                  )}
                  {activeParty.address && activeParty.address !== 'No Address' && (
                    <p className="text-slate-500">{activeParty.address}</p>
                  )}
                </div>
              </div>
            </div>

            {/* LEDGER ENTRIES LIST */}
            <div className="flex-1 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col" id="statement-table-container">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 uppercase flex items-center">
                  <Clock className="w-4 h-4 mr-1 text-slate-400" />
                  <span>Ledger Transactions History ({partyEntries.length})</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Chronological order</span>
              </div>

              <div className="flex-1 overflow-y-auto" id="statement-table-scroll">
                <table className="w-full text-left border-collapse" id="statement-table">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase select-none border-b border-slate-100">
                      <th className="p-3.5 pl-5">S.No.</th>
                      <th className="p-3.5">Date & Time</th>
                      <th className="p-3.5">Remark / Narration</th>
                      <th className="p-3.5 text-right text-emerald-600">Diya (Credit Given)</th>
                      <th className="p-3.5 text-right text-rose-500">Liya (Debit Taken)</th>
                      <th className="p-3.5 text-right pr-5">Running Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                    
                    {/* Render Initial Opening Balance as first row */}
                    {activeParty.openingBalance > 0 && (
                      <tr className="bg-slate-50/50 italic text-slate-500">
                        <td className="p-3 pl-5 text-center font-mono">0</td>
                        <td className="p-3 font-mono">{new Date(activeParty.createdAt).toLocaleDateString()}</td>
                        <td className="p-3">Opening Balance Setup</td>
                        <td className="p-3 text-right font-mono text-emerald-600 font-bold">
                          {activeParty.openingBalanceType === 'Diya' ? `₹${activeParty.openingBalance.toLocaleString('en-IN')}` : '-'}
                        </td>
                        <td className="p-3 text-right font-mono text-rose-500 font-bold">
                          {activeParty.openingBalanceType === 'Liya' ? `₹${activeParty.openingBalance.toLocaleString('en-IN')}` : '-'}
                        </td>
                        <td className="p-3 text-right font-mono font-extrabold pr-5 text-slate-600">
                          ₹{activeParty.openingBalance.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    )}

                    {displayLedgerRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-16 text-slate-400 space-y-2">
                          <AlertCircle className="w-8 h-8 mx-auto stroke-[1.2] text-slate-300" />
                          <p className="text-xs">No transactions recorded for this party yet.</p>
                        </td>
                      </tr>
                    ) : (
                      displayLedgerRows.map((row, index) => {
                        const serialNum = displayLedgerRows.length - index;
                        return (
                          <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-3 pl-5 font-mono text-slate-400 text-center">{serialNum}</td>
                            <td className="p-3 font-mono text-slate-500 text-[11px] whitespace-nowrap">
                              {formatDateTime(row.date)}
                            </td>
                            <td className="p-3 text-slate-600 truncate max-w-[280px]" title={row.remark}>
                              {row.remark}
                            </td>
                            <td className="p-3 text-right font-mono font-bold text-emerald-600 text-xs">
                              {row.type === 'Diya' ? `₹${row.amount.toLocaleString('en-IN')}` : '-'}
                            </td>
                            <td className="p-3 text-right font-mono font-bold text-rose-500 text-xs">
                              {row.type === 'Liya' ? `₹${row.amount.toLocaleString('en-IN')}` : '-'}
                            </td>
                            <td className="p-3 text-right font-mono font-extrabold whitespace-nowrap pr-5">
                              <span className={row.runningBalance >= 0 ? 'text-emerald-600' : 'text-rose-500'}>
                                ₹{Math.abs(row.runningBalance).toLocaleString('en-IN')}
                              </span>
                              <span className="text-[9px] text-slate-400 font-sans font-medium block">
                                {row.runningBalance >= 0 ? 'To Get (Diya)' : 'To Give (Liya)'}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              
              {/* Printed Footer Page stamp */}
              <div className="hidden print:flex items-center justify-between p-4 border-t border-slate-300 text-[10px] text-slate-400 font-mono">
                <span>Party Ledger Digital Khata System</span>
                <span>Pura Hishab Statement: Checked & Verified</span>
              </div>
            </div>

          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-3">
            <Layers className="w-12 h-12 stroke-[1]" />
            <p className="text-sm font-semibold">Please add a party from the sidebar to view ledger records.</p>
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={showDeletePartyConfirm}
        title="Delete Party Account"
        message={`Are you sure you want to permanently delete "${activeParty?.name}"? All associated ledger transactions and history will be deleted. This cannot be undone.`}
        confirmText="Yes, Delete Party"
        cancelText="Cancel"
        onConfirm={() => {
          if (activeParty && onDeleteParty) {
            onDeleteParty(activeParty.id);
            showToast(`Party "${activeParty.name}" and all entries deleted successfully!`, 'success');
            setSelectedPartyId('');
            setShowDeletePartyConfirm(false);
          }
        }}
        onCancel={() => setShowDeletePartyConfirm(false)}
        variant="danger"
      />
    </div>
  );
}
