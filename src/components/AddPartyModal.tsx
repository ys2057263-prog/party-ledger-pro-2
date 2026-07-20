import React, { useState } from 'react';
import { X, Plus, AlertCircle } from 'lucide-react';
import { Party } from '../types';

interface AddPartyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddParty: (party: Omit<Party, 'id' | 'createdAt' | 'companyId'>) => void;
  parties: Party[];
  showToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function AddPartyModal({
  isOpen,
  onClose,
  onAddParty,
  parties,
  showToast
}: AddPartyModalProps) {
  const [name, setName] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [openingBalanceType, setOpeningBalanceType] = useState<'Diya' | 'Liya' | 'None'>('None');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!name.trim()) {
      showToast('Party Name is required', 'error');
      return;
    }

    if (parties.some(p => p.name.toLowerCase().trim() === name.toLowerCase().trim())) {
      showToast('A party with this name already exists', 'error');
      return;
    }

    const parsedOB = parseFloat(openingBalance);
    const hasOB = openingBalanceType !== 'None' && !isNaN(parsedOB) && parsedOB > 0;

    onAddParty({
      name: name.trim(),
      phone: 'No Mobile',
      email: undefined,
      address: undefined,
      openingBalance: hasOB ? parsedOB : 0,
      openingBalanceType: hasOB ? openingBalanceType : 'None'
    });

    showToast(`Party "${name.trim()}" added successfully!`, 'success');
    
    // Reset form
    setName('');
    setOpeningBalance('');
    setOpeningBalanceType('None');
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-fade-in" id="add-party-modal">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden transform transition-all duration-300">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <h3 className="font-extrabold text-slate-800 text-sm flex items-center space-x-1.5">
            <Plus className="w-5 h-5 text-[#10b981]" />
            <span>ADD NEW PARTY</span>
          </h3>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-full transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Name Field */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Party / Customer Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Ramesh Traders"
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
              required
            />
          </div>

          {/* Opening Balance Settings */}
          <div className="p-3 bg-slate-50/75 rounded-xl border border-slate-100 space-y-3">
            <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-wide flex items-center">
              <AlertCircle className="w-3.5 h-3.5 mr-1.5 text-blue-500" />
              <span>Opening Balance (Optional)</span>
            </h4>

            <div className="grid grid-cols-2 gap-2">
              {/* Type toggle */}
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Balance Type</label>
                <select
                  value={openingBalanceType}
                  onChange={e => {
                    setOpeningBalanceType(e.target.value as any);
                    if (e.target.value === 'None') setOpeningBalance('');
                  }}
                  className="w-full bg-white border border-slate-200 text-slate-700 p-2 text-xs rounded-lg outline-none"
                >
                  <option value="None">No Balance</option>
                  <option value="Diya">Diya (To Get)</option>
                  <option value="Liya">To Pay (Liya)</option>
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Amount (₹)</label>
                <input
                  type="number"
                  disabled={openingBalanceType === 'None'}
                  value={openingBalance}
                  onChange={e => setOpeningBalance(e.target.value)}
                  placeholder="0"
                  className="w-full bg-white border border-slate-200 text-slate-700 p-2 text-xs rounded-lg outline-none font-mono disabled:opacity-50 disabled:bg-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="border-t border-slate-100 pt-4 flex space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-500 font-semibold text-xs rounded-lg transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-[#10b981] hover:bg-emerald-600 active:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all cursor-pointer"
            >
              Save Party
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
