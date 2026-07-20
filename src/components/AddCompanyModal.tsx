import React, { useState } from 'react';
import { X, Building2, Plus, Phone, MapPin } from 'lucide-react';
import { Company } from '../types';

interface AddCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCompany: (companyData: Omit<Company, 'id' | 'createdAt'>) => void;
  showToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function AddCompanyModal({
  isOpen,
  onClose,
  onAddCompany,
  showToast
}: AddCompanyModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast('Company Name is required', 'error');
      return;
    }

    onAddCompany({
      name: name.trim(),
      phone: phone.trim() || undefined,
      address: address.trim() || undefined
    });

    showToast(`Company "${name.trim()}" added successfully!`, 'success');

    // Reset inputs
    setName('');
    setPhone('');
    setAddress('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-fade-in" id="add-company-modal">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden transform transition-all duration-300">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <h3 className="font-extrabold text-slate-800 text-sm flex items-center space-x-1.5">
            <Building2 className="w-5 h-5 text-[#10b981]" />
            <span>ADD NEW COMPANY KHATA BOOK</span>
          </h3>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-full transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Company Name */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Company / Shop Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Shree Ram Enterprises"
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 outline-none font-semibold"
            />
          </div>

          {/* Company Mobile */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center">
              <Phone className="w-3.5 h-3.5 text-slate-400 mr-1" />
              <span>Mobile Number</span>
            </label>
            <input
              type="text"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="e.g. +91 9988776655"
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 outline-none font-mono"
            />
          </div>

          {/* Company Address */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center">
              <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1" />
              <span>Office Address / Location</span>
            </label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="e.g. Naya Bazar, Gwalior (M.P.)"
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 outline-none"
            />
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
              Create Company
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
