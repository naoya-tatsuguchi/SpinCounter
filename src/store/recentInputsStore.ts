import { create } from 'zustand';
import type { RecentInput } from '../types';
import { RecentInputsDB } from '../localdb';

interface RecentInputsStore {
  recentInputs: RecentInput[];
  loadRecentInputs: () => Promise<void>;
  saveRecentInput: (data: Omit<RecentInput, 'id' | 'last_used_at'>) => Promise<void>;
  getSuggestions: (
    field: 'store' | 'machine_name' | 'machine_number',
    query: string
  ) => string[];
  getUniqueStores: () => string[];
  reset: () => void;
}

function buildSuggestions(
  inputs: RecentInput[],
  field: 'store' | 'machine_name' | 'machine_number',
  query: string
): string[] {
  const seen = new Set<string>();
  const results: string[] = [];
  const q = query.toLowerCase();
  for (const input of inputs) {
    const value = input[field];
    if (value && value.toLowerCase().includes(q) && !seen.has(value)) {
      seen.add(value);
      results.push(value);
      if (results.length >= 10) break;
    }
  }
  return results;
}

export const useRecentInputsStore = create<RecentInputsStore>((set, get) => ({
  recentInputs: [],

  loadRecentInputs: async () => {
    const recentInputs = await RecentInputsDB.getAll();
    set({ recentInputs });
  },

  saveRecentInput: async (data) => {
    await RecentInputsDB.save(data);
    await get().loadRecentInputs();
  },

  getSuggestions: (field, query) => buildSuggestions(get().recentInputs, field, query),

  getUniqueStores: () => {
    const seen = new Set<string>();
    return get()
      .recentInputs.map((i) => i.store)
      .filter((s) => {
        if (seen.has(s)) return false;
        seen.add(s);
        return true;
      });
  },

  reset: () => set({ recentInputs: [] }),
}));
