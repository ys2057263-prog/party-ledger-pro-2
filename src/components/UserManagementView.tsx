import React, { useState } from 'react';
import { Users, Plus, Shield, UserX, Key, Eye, EyeOff, ClipboardList, ShieldCheck } from 'lucide-react';
import { User } from '../types';
import ConfirmationModal from './ConfirmationModal';

interface UserManagementViewProps {
  users: User[];
  currentUser: User;
  onAddUser: (userData: Omit<User, 'id' | 'createdAt'>) => void;
  onDeleteUser: (id: string) => void;
  onUpdateUserPassword: (id: string, newPass: string) => void;
  showToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export default function UserManagementView({
  users,
  currentUser,
  onAddUser,
  onDeleteUser,
  onUpdateUserPassword,
  showToast
}: UserManagementViewProps) {
  // Add User State
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'Admin' | 'Staff'>('Staff');

  // Password Update state
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [newPassInput, setNewPassInput] = useState('');

  // Password Visibility States
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showUsersPassword, setShowUsersPassword] = useState<{ [key: string]: boolean }>({});

  // Confirmation Modal state for deleting a user
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newUsername.trim() || !newPassword.trim() || !newName.trim()) {
      showToast('All fields are required to create a user', 'error');
      return;
    }

    if (users.some(u => u.username.toLowerCase() === newUsername.toLowerCase().trim())) {
      showToast('Username already exists. Please choose a different username.', 'error');
      return;
    }

    onAddUser({
      username: newUsername.toLowerCase().trim(),
      password: newPassword,
      name: newName.trim(),
      role: newRole
    });

    showToast(`User "${newName.trim()}" created successfully as ${newRole}!`, 'success');
    
    // Clear inputs
    setNewUsername('');
    setNewPassword('');
    setNewName('');
    setNewRole('Staff');
  };

  const handleUpdatePassword = (userId: string) => {
    if (!newPassInput.trim()) {
      showToast('Password cannot be empty', 'error');
      return;
    }
    onUpdateUserPassword(userId, newPassInput);
    showToast('User password updated successfully!', 'success');
    setUpdatingUserId(null);
    setNewPassInput('');
  };

  const togglePasswordVisibility = (id: string) => {
    setShowUsersPassword(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  if (currentUser.role !== 'Admin') {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center bg-slate-50 min-h-[300px]" id="user-management-denied">
        <div className="bg-rose-50 border border-rose-100 p-8 rounded-2xl max-w-md text-center space-y-4 shadow-sm animate-fade-in">
          <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center text-rose-500 mx-auto">
            <Shield className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-black text-slate-800 uppercase tracking-wide">Access Denied</h3>
          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Only administrators have permission to manage users. Please contact your administrator if you need access.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 flex-1 overflow-y-auto bg-slate-50 min-h-screen" id="user-management-view">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center space-x-2">
          <Shield className="w-6 h-6 text-[#10b981]" />
          <span>👤 User & Staff Management</span>
        </h2>
        <p className="text-sm text-slate-500">Configure role-based login credentials. Grant Admin privileges or add standard Staff accounts.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* CREATE NEW USER CARD (Left Side, span 5) */}
        <div className="xl:col-span-5">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-800 text-sm flex items-center space-x-2 border-b border-slate-100 pb-3">
              <Plus className="w-4 h-4 text-emerald-500" />
              <span>CREATE USER ACCOUNT</span>
            </h3>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Login Username</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ramesh_tmb"
                  value={newUsername}
                  onChange={e => setNewUsername(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Login Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter login password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 p-2.5 text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Account Role</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewRole('Staff')}
                    className={`py-2.5 px-4 rounded-lg text-xs font-bold border transition-all ${
                      newRole === 'Staff'
                        ? 'bg-[#10b981] border-emerald-600 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Staff (Operator)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewRole('Admin')}
                    className={`py-2.5 px-4 rounded-lg text-xs font-bold border transition-all ${
                      newRole === 'Admin'
                        ? 'bg-blue-600 border-blue-700 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Admin (Full Control)
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 block mt-2">
                  * Admins have full read/write, delete & management privileges. Staff can view and log transactions, but cannot delete entries or perform database wipes.
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#10b981] hover:bg-emerald-600 active:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-md cursor-pointer transition-all mt-2"
              >
                Create Account
              </button>
            </form>
          </div>
        </div>

        {/* ACTIVE USERS DIRECTORY (Right Side, span 7) */}
        <div className="xl:col-span-7">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col min-h-[400px]">
            <h3 className="font-extrabold text-slate-800 text-sm flex items-center space-x-2 border-b border-slate-100 pb-3 mb-4">
              <ClipboardList className="w-4 h-4 text-slate-400" />
              <span>ACTIVE USER DIRECTORY ({users.length})</span>
            </h3>

            <div className="space-y-3 flex-1 overflow-y-auto">
              {users.map(user => {
                const isMe = user.id === currentUser.id;
                const isEditingPassword = updatingUserId === user.id;

                return (
                  <div key={user.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col hover:border-slate-200 transition-all gap-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-md uppercase ${
                          user.role === 'Admin' ? 'bg-blue-600' : 'bg-emerald-500'
                        }`}>
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-slate-800 text-sm">{user.name}</span>
                            {isMe && (
                              <span className="bg-slate-200 text-slate-700 font-bold text-[9px] px-1.5 py-0.2 rounded">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 font-mono mt-0.5">
                            username: <strong className="text-slate-700">{user.username}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`inline-flex items-center text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                          user.role === 'Admin'
                            ? 'bg-blue-50 text-blue-600 border-blue-100'
                            : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                        }`}>
                          {user.role === 'Admin' ? <ShieldCheck className="w-3 h-3 mr-1" /> : null}
                          {user.role}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-1 font-mono">
                          Created: {new Date(user.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    {/* Inline password viewer / update controls */}
                    <div className="pt-3 border-t border-slate-200/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {isEditingPassword ? (
                        <div className="flex items-center space-x-2 w-full max-w-sm">
                          <input
                            type="text"
                            placeholder="Enter new password"
                            value={newPassInput}
                            onChange={e => setNewPassInput(e.target.value)}
                            className="bg-white border border-slate-200 p-1.5 text-xs rounded-lg outline-none flex-1 font-mono"
                          />
                          <button
                            onClick={() => handleUpdatePassword(user.id)}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] px-3 py-2 rounded-lg"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setUpdatingUserId(null)}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-600 font-semibold text-[10px] px-3 py-2 rounded-lg"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1 text-slate-500 text-xs font-mono">
                          <Key className="w-3.5 h-3.5 text-slate-400 mr-1.5" />
                          <span>Password:</span>
                          <span className="font-bold text-slate-700 font-mono">
                            {showUsersPassword[user.id] ? user.password : '••••••••'}
                          </span>
                          <button
                            onClick={() => togglePasswordVisibility(user.id)}
                            className="text-slate-400 hover:text-slate-600 p-1"
                            title="Toggle Password View"
                          >
                            {showUsersPassword[user.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      )}

                      {/* Action buttons (only if not editing password) */}
                      {!isEditingPassword && (
                        <div className="flex items-center space-x-2 self-end sm:self-auto">
                          <button
                            onClick={() => {
                              setUpdatingUserId(user.id);
                              setNewPassInput(user.password || '');
                            }}
                            className="text-blue-600 hover:bg-blue-50 border border-blue-100 hover:border-blue-200 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center"
                          >
                            Change Password
                          </button>
                          
                          {/* Disable deleting yourself, or default accounts unless desired */}
                          {!isMe && (
                            <button
                              onClick={() => {
                                setUserToDelete(user);
                              }}
                              className="text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-100 p-1.5 rounded-lg transition-all cursor-pointer"
                              title="Delete Account"
                              id={`delete-user-${user.id}`}
                            >
                              <UserX className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      <ConfirmationModal
        isOpen={userToDelete !== null}
        title="Delete User Account"
        message={`Are you sure you want to delete user "${userToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete Account"
        cancelText="Cancel"
        onConfirm={() => {
          if (userToDelete) {
            onDeleteUser(userToDelete.id);
            showToast('User deleted successfully', 'success');
            setUserToDelete(null);
          }
        }}
        onCancel={() => setUserToDelete(null)}
        variant="danger"
      />
    </div>
  );
}
