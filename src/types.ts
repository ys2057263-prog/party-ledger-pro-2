export interface Company {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  createdAt: string;
}

export interface User {
  id: string;
  username: string;
  password?: string;
  role: 'Admin' | 'Staff';
  name: string;
  createdAt: string;
}

export interface Party {
  id: string;
  companyId: string; // Scoped to a specific company
  name: string;
  phone: string;
  email?: string;
  address?: string;
  openingBalance: number;
  openingBalanceType: 'Diya' | 'Liya' | 'None';
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  companyId: string; // Scoped to a specific company
  partyId: string;
  partyName: string;
  date: string; // ISO string
  type: 'Diya' | 'Liya'; // Diya = Credit, Liya = Debit
  amount: number;
  remark: string;
  createdAt: string;
  counterpartyId?: string;
  counterpartyName?: string;
}

export interface AppSettings {
  adminName: string;
  currencySymbol: string;
  companyName: string;
  theme?: 'light' | 'dark';
}

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}
