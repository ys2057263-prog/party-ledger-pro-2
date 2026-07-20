import { Party, LedgerEntry } from '../types';

// Helper to get formatted ISO dates relative to current date
export const getRelativeDate = (daysAgo: number, hour: number, minute: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

export const INITIAL_PARTIES: Party[] = [];

export const INITIAL_ENTRIES: LedgerEntry[] = [];

