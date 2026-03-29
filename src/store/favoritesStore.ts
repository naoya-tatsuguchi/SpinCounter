import { create } from 'zustand';
import type { Favorite } from '../types';
import { FavoritesDB } from '../localdb';

interface FavoritesStore {
  favorites: Favorite[];
  isLoading: boolean;
  loadFavorites: () => Promise<void>;
  addFavorite: (data: Omit<Favorite, 'id' | 'created_at'>) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
  isFavorite: (store: string) => boolean;
  reset: () => void;
}

export const useFavoritesStore = create<FavoritesStore>((set, get) => ({
  favorites: [],
  isLoading: false,

  loadFavorites: async () => {
    set({ isLoading: true });
    const favorites = await FavoritesDB.getAll();
    set({ favorites, isLoading: false });
  },

  addFavorite: async (data) => {
    await FavoritesDB.create(data);
    await get().loadFavorites();
  },

  removeFavorite: async (id) => {
    await FavoritesDB.delete(id);
    await get().loadFavorites();
  },

  isFavorite: (store) => get().favorites.some((f) => f.store === store),

  reset: () => set({ favorites: [], isLoading: false }),
}));
