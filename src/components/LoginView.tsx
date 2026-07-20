import React, { useState } from 'react';
import { Key, User, Eye, EyeOff, Lock, AlertCircle } from 'lucide-react';
import { User as UserType } from '../types';

interface LoginViewProps {
  users: UserType[];
  onLoginSuccess: (user: UserType) => void;
  showToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function LoginView({ users, onLoginSuccess, showToast }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedUsername = username.toLowerCase().trim();
    const foundUser = users.find(u => u.username === trimmedUsername);

    if (!foundUser) {
      setErrorMsg('Incorret Username. Please check the credentials below.');
      showToast('Login failed: Invalid Username', 'error');
      return;
    }

    if (foundUser.password !== password) {
      setErrorMsg('Incorrect Password. Please try again.');
      showToast('Login failed: Invalid Password', 'error');
      return;
    }

    // Success! Log the user in
    showToast(`Welcome back, ${foundUser.name}!`, 'success');
    onLoginSuccess(foundUser);
  };

  return (
    <div className="fixed inset-0 bg-[#070d20] flex items-center justify-center p-4 overflow-y-auto select-none font-sans" id="login-view-container">
      {/* Visual background decorations */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10 my-auto">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6">
          
          {/* Logo Branding */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#10b981] mx-auto flex items-center justify-center text-white text-3xl font-extrabold shadow-lg shadow-emerald-500/20">
              ₹
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800 tracking-wider uppercase">Party Ledger Pro</h1>
              <span className="text-[10px] text-emerald-500 font-mono tracking-widest font-bold block mt-0.5">SECURE DIGITAL KHATA</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 rounded-lg text-xs flex items-center space-x-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Username Input */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Username</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  required
                  placeholder="Enter username (ex: admin)"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 pl-10 pr-3 py-3 text-xs rounded-xl focus:ring-1 focus:ring-emerald-500 outline-none font-mono"
                  id="login-username"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center justify-between">
                <span>Password</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter password (ex: admin)"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 pl-10 pr-10 py-3 text-xs rounded-xl focus:ring-1 focus:ring-emerald-500 outline-none font-mono"
                  id="login-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#10b981] hover:bg-emerald-600 active:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-100 cursor-pointer transition-all mt-2"
              id="btn-login-submit"
            >
              Sign In To Khata
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
