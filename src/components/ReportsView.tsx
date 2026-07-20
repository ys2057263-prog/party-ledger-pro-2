import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Printer, 
  Calendar, 
  Sparkles, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calculator,
  ChevronRight
} from 'lucide-react';
import { Party, LedgerEntry } from '../types';

interface ReportsViewProps {
  parties: Party[];
  entries: LedgerEntry[];
  showToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

type ReportType = 'Day Book' | 'Party Ledger' | 'Group Summary' | 'Monthly Summary' | 'Payment Summary';

export default function ReportsView({ parties, entries, showToast }: ReportsViewProps) {
  // Navigation for Reports
  const [activeReport, setActiveReport] = useState<ReportType>('Day Book');

  // Filter States
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedPartyId, setSelectedPartyId] = useState('All');

  // Generated Report Data State
  const [reportEntries, setReportEntries] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    openingBalance: 0,
    diya: 0,
    liya: 0,
    closingBalance: 0
  });

  // Initialize dates
  useEffect(() => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // format YYYY-MM-DD
    const formatDate = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    setFromDate(formatDate(firstDay));
    setToDate(formatDate(today));
  }, []);

  // Run report generation
  const handleGenerateReport = () => {
    if (!fromDate || !toDate) {
      showToast('Please specify a valid date range', 'error');
      return;
    }

    const start = new Date(fromDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(toDate);
    end.setHours(23, 59, 59, 999);

    if (start > end) {
      showToast('From Date cannot be after To Date', 'error');
      return;
    }

    // 1. Initialize running balances of all parties with their opening balances
    const partyBalances: { [key: string]: number } = {};
    parties.forEach(p => {
      let ob = 0;
      if (p.openingBalanceType === 'Diya') ob = p.openingBalance;
      if (p.openingBalanceType === 'Liya') ob = -p.openingBalance;
      partyBalances[p.id] = ob;
    });

    // 2. Sort all entries oldest first to compute chronological balances
    const chronologicalEntries = [...entries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // 3. Process entries before the start date to calculate opening balance at start
    const entriesBeforeStart = chronologicalEntries.filter(
      e => new Date(e.date).getTime() < start.getTime()
    );

    entriesBeforeStart.forEach(e => {
      if (e.type === 'Diya') {
        partyBalances[e.partyId] = (partyBalances[e.partyId] || 0) + e.amount;
      } else {
        partyBalances[e.partyId] = (partyBalances[e.partyId] || 0) - e.amount;
      }
    });

    // Calculate total opening balance for the selected party scope
    let openingBalance = 0;
    if (selectedPartyId === 'All') {
      openingBalance = parties.reduce((acc, p) => acc + (partyBalances[p.id] || 0), 0);
    } else {
      openingBalance = partyBalances[selectedPartyId] || 0;
    }

    // 4. Map entries in chronological order to update balances
    const computedEntries = chronologicalEntries.map(e => {
      const prevBal = partyBalances[e.partyId] || 0;
      let newBal = prevBal;
      if (e.type === 'Diya') {
        newBal += e.amount;
      } else {
        newBal -= e.amount;
      }
      partyBalances[e.partyId] = newBal;
      return {
        ...e,
        runningBalance: newBal
      };
    });

    // 5. Filter entries that are within range
    const filtered = computedEntries.filter(e => {
      const entryTime = new Date(e.date).getTime();
      const matchesDate = entryTime >= start.getTime() && entryTime <= end.getTime();
      const matchesParty = selectedPartyId === 'All' || e.partyId === selectedPartyId;
      
      let matchesType = true;
      if (activeReport === 'Payment Summary') {
        matchesType = e.remark.toLowerCase().includes('payment') || e.remark.toLowerCase().includes('cash');
      }

      return matchesDate && matchesParty && matchesType;
    });

    // 6. Compute totals for credit (diya) and debit (liya) in this range
    let totalDiya = 0;
    let totalLiya = 0;
    filtered.forEach(e => {
      if (e.type === 'Diya') {
        totalDiya += e.amount;
      } else {
        totalLiya += e.amount;
      }
    });

    // 7. Calculate closing balance at the end of the period
    let closingBalance = 0;
    if (selectedPartyId === 'All') {
      closingBalance = parties.reduce((acc, p) => acc + (partyBalances[p.id] || 0), 0);
    } else {
      closingBalance = partyBalances[selectedPartyId] || 0;
    }

    setReportEntries(filtered.reverse()); // Newest first for view
    setSummary({
      openingBalance,
      diya: totalDiya,
      liya: totalLiya,
      closingBalance
    });
  };

  // Generate on load or filter switch
  useEffect(() => {
    if (fromDate && toDate) {
      handleGenerateReport();
    }
  }, [fromDate, toDate, selectedPartyId, activeReport, entries, parties]);

  // Export CSV Action
  const handleExportCSV = () => {
    if (reportEntries.length === 0) {
      showToast('No entries to export!', 'error');
      return;
    }

    const headers = ['Date & Time', 'Party Name', 'Remark / Narration', 'Diya (Credit)', 'Liya (Debit)', 'Cumulative Balance'];
    const rows = reportEntries.map(e => [
      formatDateTime(e.date),
      e.partyName,
      `"${e.remark.replace(/"/g, '""')}"`,
      e.type === 'Diya' ? e.amount : 0,
      e.type === 'Liya' ? e.amount : 0,
      e.runningBalance
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const fileName = `${activeReport.replace(/\s+/g, '_')}_${fromDate}_to_${toDate}.csv`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Excel file downloaded: ${fileName}`, 'success');
  };

  // Print Action
  const handlePrint = () => {
    window.print();
  };

  // Date/Time Display Formatting helper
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

  const reportTypesList: ReportType[] = [
    'Day Book',
    'Party Ledger',
    'Group Summary',
    'Monthly Summary',
    'Payment Summary'
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 overflow-y-auto flex-1 bg-slate-50 min-h-screen" id="reports-view">
      
      {/* LEFT: Sub navigation menu for reports */}
      <div className="lg:col-span-3 space-y-4 print:hidden" id="reports-nav-col">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-3 px-2 flex items-center">
            <Calculator className="w-4 h-4 mr-1.5 text-blue-600" />
            <span>Select Report Book</span>
          </h3>
          <div className="space-y-1">
            {reportTypesList.map((type) => (
              <button
                key={type}
                onClick={() => setActiveReport(type)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold text-left transition-all ${
                  activeReport === type
                    ? 'bg-blue-50 text-blue-600 border border-blue-100 shadow-inner'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{type}</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT: Dynamic Statement generator panel */}
      <div className="lg:col-span-9 space-y-4 print:col-span-12" id="reports-content-col">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col h-full" id="reports-card">
          
          {/* Filters Form Header */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-wrap items-end justify-between gap-4 print:hidden" id="report-filters-panel">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 min-w-[300px]">
              {/* From Date */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">From Date</label>
                <div className="relative">
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-700 px-2.5 py-1.5 text-xs rounded-lg outline-none font-mono"
                  />
                </div>
              </div>

              {/* To Date */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">To Date</label>
                <div className="relative">
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-700 px-2.5 py-1.5 text-xs rounded-lg outline-none font-mono"
                  />
                </div>
              </div>

              {/* Party dropdown */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Select Party</label>
                <select
                  value={selectedPartyId}
                  onChange={(e) => setSelectedPartyId(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-700 px-2.5 py-1.5 text-xs rounded-lg outline-none"
                >
                  <option value="All">All Parties</option>
                  {parties.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              <button
                onClick={handleGenerateReport}
                className="bg-[#10b981] hover:bg-emerald-600 active:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg shadow-sm transition-all cursor-pointer"
                id="btn-generate-report"
              >
                Generate Report
              </button>

              <button
                onClick={handleExportCSV}
                className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs p-2 rounded-lg shadow-sm flex items-center justify-center transition-all cursor-pointer"
                title="Export as Excel CSV"
                id="btn-report-export-excel"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              </button>

              <button
                onClick={handlePrint}
                className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs p-2 rounded-lg shadow-sm flex items-center justify-center transition-all cursor-pointer"
                title="Print Account Statement"
                id="btn-report-print"
              >
                <Printer className="w-4 h-4 text-blue-500" />
              </button>
            </div>
          </div>

          {/* Printable Report Title & Header */}
          <div className="hidden print:block mb-6 border-b-2 border-slate-800 pb-4 text-center">
            <h1 className="text-2xl font-black uppercase text-slate-900 tracking-wider">Party Ledger Statement</h1>
            <p className="text-xs text-slate-500 font-mono mt-1">GENERATED SECURELY VIA PARTY LEDGER PRO</p>
            <div className="grid grid-cols-3 text-left mt-6 text-xs gap-4 font-mono">
              <div>
                <strong>Report Book:</strong> {activeReport}
              </div>
              <div>
                <strong>Period:</strong> {fromDate} to {toDate}
              </div>
              <div>
                <strong>Scope:</strong> {selectedPartyId === 'All' ? 'All Ledger Accounts' : parties.find(p => p.id === selectedPartyId)?.name}
              </div>
            </div>
          </div>

          {/* Financial Totals Display Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border border-slate-200 rounded-xl p-4 bg-slate-50/70 mb-5 mt-4" id="report-financial-summary">
            {/* Opening Balance */}
            <div className="flex items-center space-x-3 p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
              <span className="p-2 bg-blue-50 rounded-lg text-blue-500">
                <Calculator className="w-5 h-5" />
              </span>
              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Opening Balance</span>
                <span className={`text-sm font-extrabold font-mono ${
                  summary.openingBalance >= 0 ? 'text-emerald-600' : 'text-rose-500'
                }`}>
                  ₹ {Math.abs(summary.openingBalance).toLocaleString('en-IN')}
                  <span className="text-[9px] ml-1 font-semibold font-sans block sm:inline">
                    {summary.openingBalance >= 0 ? '(To Get)' : '(To Give)'}
                  </span>
                </span>
              </div>
            </div>

            {/* Total Diya */}
            <div className="flex items-center space-x-3 p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
              <span className="p-2 bg-emerald-50 rounded-lg text-emerald-500">
                <ArrowUpRight className="w-5 h-5" />
              </span>
              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Diya (Credit)</span>
                <span className="text-sm font-extrabold text-emerald-600 font-mono">
                  ₹ {summary.diya.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Total Liya */}
            <div className="flex items-center space-x-3 p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
              <span className="p-2 bg-rose-50 rounded-lg text-rose-500">
                <ArrowDownRight className="w-5 h-5" />
              </span>
              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Liya (Debit)</span>
                <span className="text-sm font-extrabold text-rose-500 font-mono">
                  ₹ {summary.liya.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Closing Balance */}
            <div className="flex items-center space-x-3 p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
              <span className="p-2 bg-indigo-50 rounded-lg text-indigo-500">
                <Sparkles className="w-5 h-5" />
              </span>
              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Closing Balance</span>
                <span className={`text-sm font-extrabold font-mono ${
                  summary.closingBalance >= 0 ? 'text-emerald-600' : 'text-rose-500'
                }`}>
                  ₹ {Math.abs(summary.closingBalance).toLocaleString('en-IN')}
                  <span className="text-[9px] ml-1 font-semibold font-sans block sm:inline">
                    {summary.closingBalance >= 0 ? '(To Get)' : '(To Give)'}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Statement Output Table */}
          <div className="flex-1 overflow-x-auto" id="report-table-scroll">
            <table className="w-full text-left border-collapse" id="report-statement-table">
              <thead>
                <tr className="bg-slate-50 border-b-2 border-slate-200 text-[10px] font-bold text-slate-500 uppercase select-none">
                  <th className="p-3.5 pl-4">Date & Time</th>
                  <th className="p-3.5">Party Name</th>
                  <th className="p-3.5">Remark / Narration</th>
                  <th className="p-3.5 text-right">Diya (Credit)</th>
                  <th className="p-3.5 text-right">Liya (Debit)</th>
                  <th className="p-3.5 text-right pr-4">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {reportEntries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400">
                      No transactions found for the specified parameters.
                    </td>
                  </tr>
                ) : (
                  reportEntries.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 pl-4 font-mono text-slate-500 text-[11px] whitespace-nowrap">
                        {formatDateTime(e.date)}
                      </td>
                      <td className="p-3 font-semibold text-slate-800">
                        {e.partyName}
                      </td>
                      <td className="p-3 text-slate-600 max-w-[250px] truncate text-[11px]" title={e.remark}>
                        {e.remark}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-emerald-600">
                        {e.type === 'Diya' ? `₹${e.amount.toLocaleString('en-IN')}` : '-'}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-rose-500">
                        {e.type === 'Liya' ? `₹${e.amount.toLocaleString('en-IN')}` : '-'}
                      </td>
                      <td className="p-3 text-right pr-4 font-mono font-bold whitespace-nowrap">
                        <span className={e.runningBalance >= 0 ? 'text-emerald-600' : 'text-rose-500'}>
                          ₹{Math.abs(e.runningBalance).toLocaleString('en-IN')}
                        </span>
                        <span className="text-[9px] text-slate-400 block font-sans">
                          {e.runningBalance >= 0 ? 'To Get' : 'To Give'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Report generation stamp for Print */}
          <div className="hidden print:block border-t border-slate-300 pt-6 mt-8 text-[10px] font-mono text-slate-500 text-center">
            Statement generated dynamically by Admin on {new Date().toLocaleString()} using Party Ledger Pro.
          </div>

        </div>
      </div>

    </div>
  );
}
