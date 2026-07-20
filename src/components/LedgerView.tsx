import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar, 
  Search, 
  SlidersHorizontal, 
  RotateCcw, 
  Trash2, 
  Edit3, 
  Save, 
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Printer
} from 'lucide-react';
import { Party, LedgerEntry, User } from '../types';
import ConfirmationModal from './ConfirmationModal';

interface LedgerViewProps {
  parties: Party[];
  entries: LedgerEntry[];
  onAddEntry: (entry: Omit<LedgerEntry, 'id' | 'createdAt' | 'companyId'> | Omit<LedgerEntry, 'id' | 'createdAt' | 'companyId'>[]) => void;
  onUpdateEntry: (id: string, updatedFields: Partial<LedgerEntry>) => void;
  onDeleteEntry: (id: string) => void;
  onOpenAddPartyModal: () => void;
  showToast: (text: string, type: 'success' | 'error' | 'info') => void;
  selectedPartyIdFilter?: string; // Optional filter passed from other views
  currentUser: User;
}

export default function LedgerView({
  parties,
  entries,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onOpenAddPartyModal,
  showToast,
  selectedPartyIdFilter,
  currentUser
}: LedgerViewProps) {
  // Form State
  const [selectedPartyId, setSelectedPartyId] = useState('');
  const [counterpartyNameInput, setCounterpartyNameInput] = useState('');
  const [entryType, setEntryType] = useState<'Diya' | 'Liya'>('Diya');
  const [amount, setAmount] = useState('');
  const [remark, setRemark] = useState('');

  // USDT Calculator State
  const [isUsdtMode, setIsUsdtMode] = useState(false);
  const [usdtAmount, setUsdtAmount] = useState('');
  const [usdtRate, setUsdtRate] = useState('');
  
  // Auto-save Date Toggle State
  const [autoSaveDate, setAutoSaveDate] = useState(() => {
    return localStorage.getItem('party_ledger_auto_save_date') !== 'false';
  });

  const [entryDate, setEntryDate] = useState(() => {
    const saved = localStorage.getItem('party_ledger_last_entry_date');
    const isAutoSave = localStorage.getItem('party_ledger_auto_save_date') !== 'false';
    if (isAutoSave && saved) return saved;
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return (new Date(now.getTime() - offset)).toISOString().slice(0, 16);
  });
  
  // Edit State
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Diya' | 'Liya'>('All');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50); // Default to 50 as seen in user's image

  // Sort State
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Custom Delete Confirmation State (replaces window.confirm)
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ isOpen: boolean; entryId: string | null }>({
    isOpen: false,
    entryId: null
  });

  // Handle external filter selection from Dashboard clicks and default party selection
  useEffect(() => {
    if (selectedPartyIdFilter && selectedPartyIdFilter !== 'All') {
      setSelectedPartyId(selectedPartyIdFilter);
    } else if (parties.length > 0 && !selectedPartyId) {
      setSelectedPartyId(parties[0].id);
    }
  }, [selectedPartyIdFilter, parties, selectedPartyId]);

  // Synchronize autoSaveDate settings to localStorage
  useEffect(() => {
    localStorage.setItem('party_ledger_auto_save_date', String(autoSaveDate));
  }, [autoSaveDate]);

  // Save entryDate to localStorage if it changes and auto-save is enabled
  useEffect(() => {
    if (entryDate && autoSaveDate) {
      localStorage.setItem('party_ledger_last_entry_date', entryDate);
    }
  }, [entryDate, autoSaveDate]);

  // Set default date-time to local current time if empty
  useEffect(() => {
    if (!entryDate) {
      const saved = localStorage.getItem('party_ledger_last_entry_date');
      if (autoSaveDate && saved) {
        setEntryDate(saved);
      } else {
        const now = new Date();
        const offset = now.getTimezoneOffset() * 60000;
        const localISOTime = (new Date(now.getTime() - offset)).toISOString().slice(0, 16);
        setEntryDate(localISOTime);
      }
    }
  }, [entryDate, autoSaveDate]);

  // Automatically calculate amount (INR) when USDT values change
  useEffect(() => {
    if (isUsdtMode && usdtAmount && usdtRate) {
      const parsedAmount = parseFloat(usdtAmount);
      const parsedRate = parseFloat(usdtRate);
      if (!isNaN(parsedAmount) && !isNaN(parsedRate)) {
        const calculatedInr = (parsedAmount * parsedRate).toFixed(2);
        // If it ends with .00, remove the decimal places for cleaner view
        setAmount(calculatedInr.endsWith('.00') ? Math.round(parsedAmount * parsedRate).toString() : calculatedInr);
      }
    }
  }, [isUsdtMode, usdtAmount, usdtRate]);

  // Reset form helper
  const handleClearForm = (keepParty: boolean = false) => {
    if (!keepParty) {
      if (parties.length > 0) {
        setSelectedPartyId(parties[0].id);
      } else {
        setSelectedPartyId('');
      }
    }
    setCounterpartyNameInput('');
    setEntryType('Diya');
    setAmount('');
    setRemark('');
    setEditingEntryId(null);
    setIsUsdtMode(false);
    setUsdtAmount('');
    setUsdtRate('');
    if (!autoSaveDate) {
      const now = new Date();
      const offset = now.getTimezoneOffset() * 60000;
      const localISOTime = (new Date(now.getTime() - offset)).toISOString().slice(0, 16);
      setEntryDate(localISOTime);
    }
  };

  // Submit Form (Save or Update)
  const handleSubmitEntry = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPartyId) {
      showToast('Please select From Party first', 'error');
      return;
    }

    if (!counterpartyNameInput.trim()) {
      showToast('Please enter the party name', 'error');
      return;
    }

    const fromParty = parties.find(p => p.id === selectedPartyId);
    if (!fromParty) {
      showToast('Selected From Party not found', 'error');
      return;
    }

    if (fromParty.name.trim().toLowerCase() === counterpartyNameInput.trim().toLowerCase()) {
      showToast('From Party and To Party cannot be the same', 'error');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      showToast('Please enter a valid positive amount', 'error');
      return;
    }

    const entryDateISO = new Date(entryDate).toISOString();

    // Look up matching registered party for dual entry
    const matchedParty = parties.find(
      p => p.name.trim().toLowerCase() === counterpartyNameInput.trim().toLowerCase()
    );

    // Construct remark incorporating USDT rate if active
    let finalRemark = remark.trim();
    if (isUsdtMode && usdtAmount && usdtRate) {
      const usdtDetails = `[Received ${usdtAmount} USDT @ ₹${usdtRate}]`;
      const usdtDetailsPaid = `[Paid ${usdtAmount} USDT @ ₹${usdtRate}]`;
      if (finalRemark) {
        finalRemark = `${finalRemark} ${entryType === 'Diya' ? usdtDetailsPaid : usdtDetails}`;
      } else {
        finalRemark = `${entryType === 'Diya' ? 'USDT Paid' : 'USDT Received'} (${usdtAmount} USDT @ ₹${usdtRate})`;
      }
    } else if (!finalRemark) {
      finalRemark = `${entryType === 'Diya' ? 'Payment Transfer to' : 'Payment Received from'} ${matchedParty ? matchedParty.name : counterpartyNameInput.trim()}`;
    }

    const entriesToAdd: any[] = [];

    // Create entry for active party
    const activeEntry = {
      partyId: selectedPartyId,
      partyName: fromParty.name,
      counterpartyId: matchedParty ? matchedParty.id : undefined,
      counterpartyName: matchedParty ? matchedParty.name : counterpartyNameInput.trim(),
      date: entryDateISO,
      type: entryType,
      amount: parsedAmount,
      remark: finalRemark
    };
    entriesToAdd.push(activeEntry);

    // If there is a matching registered party, create a counterpart entry
    if (matchedParty) {
      let counterpartRemark = remark.trim();
      if (isUsdtMode && usdtAmount && usdtRate) {
        const usdtDetails = `[Received ${usdtAmount} USDT @ ₹${usdtRate}]`;
        const usdtDetailsPaid = `[Paid ${usdtAmount} USDT @ ₹${usdtRate}]`;
        if (counterpartRemark) {
          counterpartRemark = `${counterpartRemark} ${entryType === 'Diya' ? usdtDetails : usdtDetailsPaid}`;
        } else {
          counterpartRemark = `${entryType === 'Diya' ? 'USDT Received' : 'USDT Paid'} (${usdtAmount} USDT @ ₹${usdtRate})`;
        }
      } else if (!counterpartRemark) {
        counterpartRemark = `${entryType === 'Diya' ? 'Payment Received from' : 'Payment Transfer to'} ${fromParty.name}`;
      }

      const counterpartEntry = {
        partyId: matchedParty.id,
        partyName: matchedParty.name,
        counterpartyId: selectedPartyId,
        counterpartyName: fromParty.name,
        date: entryDateISO,
        type: (entryType === 'Diya' ? 'Liya' : 'Diya') as 'Diya' | 'Liya',
        amount: parsedAmount,
        remark: counterpartRemark
      };
      entriesToAdd.push(counterpartEntry);
    }

    if (editingEntryId) {
      if (currentUser.role !== 'Admin') {
        showToast('Only Admins are allowed to edit ledger entries.', 'error');
        return;
      }
      
      // Delete old entry & its counterpart first (onDeleteEntry is atomic and dual-cleans)
      onDeleteEntry(editingEntryId);
      
      onAddEntry(entriesToAdd);
      showToast('Ledger entry updated successfully!', 'success');
    } else {
      onAddEntry(entriesToAdd);
      showToast('New entry saved successfully!', 'success');
    }

    // Keep From Party but reset input fields
    setAmount('');
    setRemark('');
    setCounterpartyNameInput('');
    setEditingEntryId(null);
    setIsUsdtMode(false);
    setUsdtAmount('');
    setUsdtRate('');
    if (!autoSaveDate) {
      const now = new Date();
      const offset = now.getTimezoneOffset() * 60000;
      const localISOTime = (new Date(now.getTime() - offset)).toISOString().slice(0, 16);
      setEntryDate(localISOTime);
    }
  };

  // Edit Entry Trigger - Loads values into the form
  const handleEditEntryClick = (entry: LedgerEntry) => {
    if (currentUser.role !== 'Admin') {
      showToast('Only Admins can edit ledger entries.', 'error');
      return;
    }

    setEditingEntryId(entry.id);
    setSelectedPartyId(entry.partyId);
    setCounterpartyNameInput(entry.counterpartyName || '');
    setEntryType(entry.type);
    setAmount(entry.amount.toString());
    setRemark(entry.remark);
    
    // Format to local ISO time
    const dateObj = new Date(entry.date);
    const offset = dateObj.getTimezoneOffset() * 60000;
    const localTimeStr = (new Date(dateObj.getTime() - offset)).toISOString().slice(0, 16);
    setEntryDate(localTimeStr);
    
    // Scroll form into view for smaller screens
    const formElement = document.getElementById('ledger-form-card');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
    showToast('Entry loaded in form for editing', 'info');
  };

  // Delete Entry Trigger
  const handleDeleteEntryClick = (id: string) => {
    if (currentUser.role !== 'Admin') {
      showToast('Security Error: Only Admins can delete entries.', 'error');
      return;
    }
    setDeleteConfirmation({
      isOpen: true,
      entryId: id
    });
  };

  const handleConfirmDelete = () => {
    const id = deleteConfirmation.entryId;
    if (id) {
      onDeleteEntry(id);
      showToast('Entry deleted', 'success');
      if (editingEntryId === id) {
        handleClearForm();
      }
    }
    setDeleteConfirmation({ isOpen: false, entryId: null });
  };

  // Calculate Cumulative Balance dynamically for the active party (sorted old to new)
  const computeTableEntries = () => {
    if (!selectedPartyId) return [];

    const party = parties.find(p => p.id === selectedPartyId);
    if (!party) return [];

    // Filter only entries for this party
    const partyEntries = entries.filter((e) => e.partyId === selectedPartyId);

    // Sort oldest first to calculate running balance correctly
    const oldestFirst = [...partyEntries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    let runningBal = 0;
    if (party.openingBalanceType === 'Diya') runningBal += party.openingBalance;
    if (party.openingBalanceType === 'Liya') runningBal -= party.openingBalance;

    const computed = oldestFirst.map(entry => {
      if (entry.type === 'Diya') {
        runningBal += entry.amount;
      } else {
        runningBal -= entry.amount;
      }
      return {
        ...entry,
        runningBalance: runningBal
      };
    });

    // Re-sort to user's desired direction (e.g. desc = newest first)
    return computed.sort((a, b) => {
      const timeA = new Date(a.date).getTime();
      const timeB = new Date(b.date).getTime();
      return sortDirection === 'desc' ? timeB - timeA : timeA - timeB;
    });
  };

  const computedEntries = computeTableEntries();

  // Filter calculations
  const filteredEntries = computedEntries.filter(e => {
    const matchesSearch = 
      e.partyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.counterpartyName && e.counterpartyName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      e.remark.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.amount.toString().includes(searchTerm);

    const matchesType = filterType === 'All' || e.type === filterType;

    return matchesSearch && matchesType;
  });

  // Pagination calculations
  const totalEntries = filteredEntries.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage) || 1;
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedEntries = filteredEntries.slice(startIndex, startIndex + rowsPerPage);

  // Trigger page corrections on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, rowsPerPage]);

  const resetAllFilters = () => {
    setSearchTerm('');
    setFilterType('All');
    setCurrentPage(1);
    setSortDirection('desc');
    showToast('Filters cleared', 'info');
  };

  const activeParty = parties.find((p) => p.id === selectedPartyId);
  const activePartyBalance = activeParty ? (() => {
    let bal = 0;
    if (activeParty.openingBalanceType === 'Diya') bal += activeParty.openingBalance;
    if (activeParty.openingBalanceType === 'Liya') bal -= activeParty.openingBalance;
    
    entries.forEach((e) => {
      if (e.partyId === activeParty.id) {
        if (e.type === 'Diya') {
          bal += e.amount;
        } else {
          bal -= e.amount;
        }
      }
    });
    return bal;
  })() : 0;

  const handlePrint = () => {
    window.print();
  };

  // Date format helper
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

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 p-6 overflow-y-auto flex-1 bg-slate-50 min-h-screen print:bg-white print:p-0 print:block" id="ledger-view">
      
      {/* LEFT COLUMN: Entry Form (Span 4) */}
      <div className="xl:col-span-4 space-y-4 print:hidden" id="ledger-form-col">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5" id="ledger-form-card">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${editingEntryId ? 'bg-orange-500 animate-pulse' : 'bg-emerald-500'}`} />
              <span>{editingEntryId ? 'EDIT TRANSACTION' : 'RECORD TRANSACTION'}</span>
            </h3>
            {editingEntryId && (
              <button 
                onClick={() => handleClearForm(true)}
                className="text-slate-400 hover:text-slate-600 transition-all"
                title="Cancel Edit"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitEntry} className="space-y-4">
            
            {/* Party Account selection */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                Party Account (Select) <span className="text-rose-500">*</span>
              </label>
              <div className="flex space-x-1.5">
                <select
                  value={selectedPartyId}
                  onChange={(e) => setSelectedPartyId(e.target.value)}
                  required
                  className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                  id="form-from-party-select"
                >
                  <option value="">Select Account / Party...</option>
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={onOpenAddPartyModal}
                  className="bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 active:bg-emerald-200 text-emerald-600 p-2.5 rounded-lg transition-all"
                  title="Add New Party"
                  id="form-add-party-btn"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Transaction Type selection */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Transaction Type <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEntryType('Diya')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                    entryType === 'Diya'
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/20 scale-[1.01]'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                  id="form-type-diya-btn"
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  <span>DIYA (GAVE)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEntryType('Liya')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
                    entryType === 'Liya'
                      ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-500/20 scale-[1.01]'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                  id="form-type-liya-btn"
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  <span>LIYA (RECEIVED)</span>
                </button>
              </div>
            </div>

            {/* To/From Party name manual input */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                Party Name (Type Kijiye) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                list="parties-datalist"
                required
                value={counterpartyNameInput}
                onChange={(e) => setCounterpartyNameInput(e.target.value)}
                placeholder="Party Name Type Kijiye..."
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-semibold"
                id="form-to-party-input"
              />
              <datalist id="parties-datalist">
                {parties
                  .filter((p) => p.id !== selectedPartyId)
                  .map((p) => (
                    <option key={p.id} value={p.name} />
                  ))}
              </datalist>
            </div>

            {/* Amount Input */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-sm">₹</span>
                <input
                  type="number"
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 pl-7 pr-3 py-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono font-bold"
                  id="form-amount-input"
                  disabled={isUsdtMode} // Disable manual input if USDT Mode is calculating it
                />
              </div>
              {isUsdtMode && (
                <p className="text-[10px] text-emerald-600 font-bold mt-1">
                  💡 Amount is auto-calculated from USDT values. Disable USDT calculator to edit manually.
                </p>
              )}
            </div>

            {/* USDT Calculator Section */}
            <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] font-black tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md font-mono uppercase">
                    USDT Payment
                  </span>
                  <span className="text-xs font-bold text-slate-700">USDT Calculator</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const newMode = !isUsdtMode;
                    setIsUsdtMode(newMode);
                    if (!newMode) {
                      setUsdtAmount('');
                      setUsdtRate('');
                    }
                  }}
                  className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg transition-all cursor-pointer border ${
                    isUsdtMode 
                      ? 'bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600 shadow-sm' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                  id="btn-toggle-usdt"
                >
                  {isUsdtMode ? 'Disable USDT' : 'Use USDT'}
                </button>
              </div>

              {isUsdtMode && (
                <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-dashed border-slate-200/80 animate-fade-in">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      USDT Amount
                    </label>
                    <input
                      type="number"
                      step="any"
                      required={isUsdtMode}
                      value={usdtAmount}
                      onChange={(e) => setUsdtAmount(e.target.value)}
                      placeholder="e.g. 1000"
                      className="w-full bg-white border border-slate-200 text-slate-800 p-2 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono font-bold"
                      id="usdt-amount-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      USDT Rate (₹)
                    </label>
                    <input
                      type="number"
                      step="any"
                      required={isUsdtMode}
                      value={usdtRate}
                      onChange={(e) => setUsdtRate(e.target.value)}
                      placeholder="e.g. 102"
                      className="w-full bg-white border border-slate-200 text-slate-800 p-2 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono font-bold"
                      id="usdt-rate-input"
                    />
                  </div>
                  {usdtAmount && usdtRate && (
                    <div className="col-span-2 bg-emerald-50/60 border border-emerald-100/60 p-2 rounded-lg flex items-center justify-between text-[11px]">
                      <span className="font-extrabold text-slate-600">Calculated (₹):</span>
                      <span className="font-mono font-black text-emerald-700">
                        {usdtAmount} × ₹{usdtRate} = ₹{(parseFloat(usdtAmount) * parseFloat(usdtRate)).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Remark / Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                Remark / Narration
              </label>
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="Enter transaction description..."
                rows={3}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
                id="form-remark-input"
              />
              {/* Narration Quick Chips */}
              <div className="flex flex-wrap gap-1 mt-1.5" id="remark-quick-chips">
                {['Payment Transfer', 'Adjustment', 'Goods Transfer', 'Account Balancing', 'Cash Settled'].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setRemark(chip)}
                    className="text-[9px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-0.5 rounded transition-all"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Date & Time Picker */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-500 uppercase">
                  Date & Time
                </label>
                <span className="text-[10px] text-[#10b981] bg-emerald-50 px-1.5 py-0.5 rounded font-semibold font-sans">
                  Backdating Allowed
                </span>
              </div>
              <div className="relative">
                <input
                  type="datetime-local"
                  required
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3 py-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono"
                  id="form-date-input"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Choose an older date if you are recording a historical transaction.
              </p>
              <div className="flex items-center space-x-2 mt-2.5 bg-emerald-50/50 border border-emerald-100/40 p-2 rounded-lg">
                <input
                  type="checkbox"
                  id="form-auto-save-date"
                  checked={autoSaveDate}
                  onChange={(e) => setAutoSaveDate(e.target.checked)}
                  className="w-3.5 h-3.5 text-emerald-500 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer accent-emerald-500"
                />
                <label htmlFor="form-auto-save-date" className="text-[11px] font-bold text-slate-600 cursor-pointer select-none">
                  Auto Date Save (Lock Date for Next Entry)
                </label>
              </div>
            </div>

            {/* Submit & Reset actions */}
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className={`flex-1 flex items-center justify-center space-x-1.5 py-3 rounded-lg text-xs font-bold text-white transition-all cursor-pointer ${
                  editingEntryId 
                    ? 'bg-orange-500 hover:bg-orange-600 active:bg-orange-700 shadow-sm' 
                    : 'bg-[#10b981] hover:bg-emerald-600 active:bg-emerald-700 shadow-sm'
                }`}
                id="form-submit-btn"
              >
                {editingEntryId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingEntryId ? 'Update Entry' : 'Save Entry'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleClearForm(true)}
                className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 font-semibold text-xs py-3 px-4 rounded-lg flex items-center justify-center space-x-1 transition-all cursor-pointer"
                title="Clear input fields"
                id="form-clear-btn"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Clear</span>
              </button>
            </div>

          </form>
        </div>
      </div>

      {/* RIGHT COLUMN: Ledger Table List (Span 8) */}
      <div className="xl:col-span-8 flex flex-col space-y-4 print:w-full print:block" id="ledger-table-col">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full print:border-0 print:shadow-none" id="ledger-table-card">
          
          {/* Print Header ONLY visible during print */}
          {activeParty && (
            <div className="hidden print:block border-b-2 border-slate-300 pb-4 mb-6 text-xs font-sans text-black">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-xl font-bold uppercase tracking-tight text-slate-900">Ledger Statement</h1>
                  <p className="text-slate-500 mt-1">Generated: {new Date().toLocaleDateString('en-IN')} {new Date().toLocaleTimeString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <h3 className="font-extrabold text-sm text-slate-900">{activeParty.name}</h3>
                  {activeParty.phone && activeParty.phone !== 'No Mobile' && (
                    <p className="font-mono text-[11px] text-slate-500">Phone: {activeParty.phone}</p>
                  )}
                  {activeParty.address && activeParty.address !== 'No Address' && (
                    <p className="text-slate-500">{activeParty.address}</p>
                  )}
                  <p className="text-xs font-bold text-slate-800 mt-2">
                    Closing Balance: ₹{Math.abs(activePartyBalance).toLocaleString('en-IN')} {activePartyBalance >= 0 ? 'To Get (Diya)' : 'To Give (Liya)'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Header containing Filters and Search */}
          <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 print:hidden" id="ledger-table-header">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <h3 className="font-extrabold text-slate-800 text-sm tracking-tight uppercase">
                {activeParty ? activeParty.name : 'ALL LEDGER ENTRIES'}
              </h3>
              {activeParty && (
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-400">|</span>
                  <span className="text-xs font-bold text-slate-500">Closing Balance:</span>
                  <span className={`text-xs font-black font-mono px-2 py-0.5 rounded ${
                    activePartyBalance >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'
                  }`}>
                    ₹{Math.abs(activePartyBalance).toLocaleString('en-IN')} {activePartyBalance >= 0 ? 'Diya' : 'Liya'}
                  </span>
                </div>
              )}
            </div>

            {/* Actions & Search */}
            <div className="flex flex-wrap items-center gap-2" id="table-controls">
              {/* Print/PDF Export Button */}
              {activeParty && (
                <button
                  onClick={handlePrint}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 border border-slate-200 font-bold text-xs rounded-lg transition-all cursor-pointer"
                  title="Print Party Statement"
                  id="btn-print-statement"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print</span>
                </button>
              )}

              {/* Reset Filters / Refresh */}
              <button
                onClick={resetAllFilters}
                className="p-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-500 text-xs flex items-center space-x-1 transition-all cursor-pointer"
                title="Reset Filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="text-[10px] font-semibold hidden sm:inline">Refresh</span>
              </button>

              {/* Search Box */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-slate-700 pl-8 pr-3 py-1.5 text-xs rounded-lg w-40 outline-none focus:ring-1 focus:ring-emerald-500"
                  id="table-search-input"
                />
              </div>
            </div>
          </div>

          {/* Table Element */}
          <div className="flex-1 overflow-x-auto min-h-[350px]" id="ledger-table-scroll">
            <table className="w-full text-left border-collapse" id="ledger-table">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase select-none">
                  <th className="p-3.5 pl-5">Date & Time</th>
                  <th className="p-3.5">Party Name</th>
                  <th className="p-3.5">Remark / Narration</th>
                  <th className="p-3.5 text-right font-semibold">Credit (Diya)</th>
                  <th className="p-3.5 text-right font-semibold">Debit (Liya)</th>
                  <th className="p-3.5 text-right pr-5">Running Balance</th>
                  <th className="p-3.5 text-center print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedEntries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-slate-400 space-y-2">
                      <SlidersHorizontal className="w-8 h-8 mx-auto stroke-[1.2]" />
                      <p className="text-xs">No matching ledger entries found.</p>
                      <button 
                        onClick={resetAllFilters}
                        className="text-xs text-blue-500 font-semibold hover:underline"
                      >
                        Reset filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  paginatedEntries.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Date */}
                      <td className="p-3 pl-5 font-mono text-slate-500 whitespace-nowrap text-[11px]">
                        {formatDateTime(e.date)}
                      </td>
                      {/* Party Name (Counterparty) */}
                      <td className="p-3 font-semibold text-slate-800 whitespace-nowrap">
                        {e.counterpartyName || '-'}
                      </td>
                      {/* Remark */}
                      <td className="p-3 text-slate-600 max-w-[200px] truncate text-[11px]" title={e.remark}>
                        {e.remark}
                      </td>
                      {/* Diya (Credit) */}
                      <td className="p-3 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                        {e.type === 'Diya' ? `₹${e.amount.toLocaleString('en-IN')}` : '-'}
                      </td>
                      {/* Liya (Debit) */}
                      <td className="p-3 text-right font-mono font-bold text-rose-500 whitespace-nowrap">
                        {e.type === 'Liya' ? `₹${e.amount.toLocaleString('en-IN')}` : '-'}
                      </td>
                      {/* Running Balance */}
                      <td className="p-3 text-right whitespace-nowrap pr-5">
                        <span className={`font-mono font-bold ${
                          e.runningBalance >= 0 ? 'text-emerald-600' : 'text-rose-500'
                        }`}>
                          ₹{Math.abs(e.runningBalance).toLocaleString('en-IN')}
                        </span>
                        <span className="text-[9px] text-slate-400 block font-sans">
                          {e.runningBalance >= 0 ? 'To Get (Diya)' : 'To Give (Liya)'}
                        </span>
                      </td>
                      {/* Actions */}
                      <td className="p-3 text-center whitespace-nowrap print:hidden">
                        <div className="flex items-center justify-center space-x-1.5">
                          {currentUser.role === 'Admin' ? (
                            <>
                              <button
                                onClick={() => handleEditEntryClick(e)}
                                className="p-1 text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 rounded transition-all cursor-pointer"
                                title="Edit Entry"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteEntryClick(e.id)}
                                className="p-1 text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded transition-all cursor-pointer"
                                title="Delete Entry"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-medium italic">Read-Only</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination footer */}
          {totalEntries > 0 && (
            <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 select-none print:hidden" id="ledger-pagination">
              {/* Rows selector */}
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                <span>Rows per page:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-slate-50 border border-slate-200 rounded px-1.5 py-1 outline-none"
                >
                  {[5, 10, 25, 50, 100].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status and Arrows */}
              <div className="flex items-center space-x-4 text-xs text-slate-500">
                <span>
                  Showing <strong>{startIndex + 1}</strong> to{' '}
                  <strong>{Math.min(startIndex + rowsPerPage, totalEntries)}</strong> of{' '}
                  <strong>{totalEntries}</strong> entries
                </span>

                <div className="flex items-center space-x-1">
                  {/* First Page */}
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-40 disabled:hover:bg-transparent"
                    title="First Page"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>

                  {/* Previous Page */}
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-40 disabled:hover:bg-transparent"
                    title="Previous Page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {/* Page indicator */}
                  <span className="font-semibold text-slate-700 px-1 font-mono">
                    {currentPage} / {totalPages}
                  </span>

                  {/* Next Page */}
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-40 disabled:hover:bg-transparent"
                    title="Next Page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  {/* Last Page */}
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded hover:bg-slate-100 text-slate-500 disabled:opacity-40 disabled:hover:bg-transparent"
                    title="Last Page"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Confirmation Modal overlay */}
      <ConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        title="Delete Entry"
        message="Are you sure you want to delete this entry? This action is irreversible."
        confirmText="Yes, Delete"
        cancelText="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirmation({ isOpen: false, entryId: null })}
        variant="danger"
      />

    </div>
  );
}
