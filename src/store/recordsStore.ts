import { create } from 'zustand';
import type { FilterState, Record } from '../types';
import { RecordsDB } from '../localdb';

interface RecordsStore {
  records: Record[];
  isLoading: boolean;
  error: string | null;
  filter: FilterState;
  loadRecords: () => Promise<void>;
  addRecord: (data: Omit<Record, 'id' | 'created_at'>) => Promise<void>;
  updateRecord: (id: string, data: Partial<Record>) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  setFilter: (filter: Partial<FilterState>) => void;
  clearFilter: () => void;
  getFilteredRecords: () => Record[];
  getSameDayRecords: (store: string, machineNumber: string, date: string) => Record[];
  reset: () => void;
}

const emptyFilter: FilterState = {
  prefecture: null,
  city: null,
  store: null,
};

export const useRecordsStore = create<RecordsStore>((set, get) => ({
  records: [],
  isLoading: false,
  error: null,
  filter: { ...emptyFilter },

  loadRecords: async () => {
    set({ isLoading: true, error: null });
    try {
      const records = await RecordsDB.getAll();
      set({ records, isLoading: false });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : '読み込みに失敗しました',
        isLoading: false,
      });
    }
  },

  addRecord: async (data) => {
    await RecordsDB.create(data);
    await get().loadRecords();
  },

  updateRecord: async (id, data) => {
    const updated = await RecordsDB.update(id, data);
    if (!updated) throw new Error('記録が見つかりません');
    await get().loadRecords();
  },

  deleteRecord: async (id) => {
    const ok = await RecordsDB.delete(id);
    if (!ok) throw new Error('削除に失敗しました');
    await get().loadRecords();
  },

  setFilter: (partial) =>
    set((s) => ({
      filter: { ...s.filter, ...partial },
    })),

  clearFilter: () => set({ filter: { ...emptyFilter } }),

  getFilteredRecords: () => {
    const { records, filter } = get();
    return records.filter((r) => {
      if (filter.prefecture && r.prefecture !== filter.prefecture) return false;
      if (filter.city && r.city !== filter.city) return false;
      if (filter.store && r.store !== filter.store) return false;
      return true;
    });
  },

  getSameDayRecords: (store, machineNumber, date) => {
    return get().records.filter(
      (r) => r.store === store && r.machine_number === machineNumber && r.date === date
    );
  },

  reset: () =>
    set({
      records: [],
      isLoading: false,
      error: null,
      filter: { ...emptyFilter },
    }),
}));
