import { create } from 'zustand';
import { getSupabase, isSupabaseConfigured } from '../lib/supabase';
import { useRecordsStore } from './recordsStore';
import { useFavoritesStore } from './favoritesStore';
import { useRecentInputsStore } from './recentInputsStore';

export interface AuthUser {
  id: string;
  email: string;
}

function mapAuthMessage(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials') || m.includes('invalid email or password')) {
    return 'メールアドレスまたはパスワードが正しくありません';
  }
  if (m.includes('user already registered') || m.includes('already been registered')) {
    return 'このメールアドレスはすでに登録されています';
  }
  if (m.includes('password')) {
    return message;
  }
  return message;
}

interface AuthStore {
  user: AuthUser | null;
  bootstrapped: boolean;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  bootstrapped: false,

  bootstrap: async () => {
    if (!isSupabaseConfigured()) {
      set({ user: null, bootstrapped: true });
      return;
    }
    try {
      const { data, error } = await getSupabase().auth.getSession();
      if (error) throw error;
      const session = data.session;
      const user = session?.user
        ? { id: session.user.id, email: session.user.email ?? '' }
        : null;
      set({ user, bootstrapped: true });
    } catch {
      set({ user: null, bootstrapped: true });
    }
  },

  login: async (email, password) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase が未設定です。プロジェクト直下に .env を作成し、VITE_SUPABASE_URL と VITE_SUPABASE_ANON_KEY を設定してください。'
      );
    }
    const { data, error } = await getSupabase().auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw new Error(mapAuthMessage(error.message));
    const u = data.user;
    if (!u) throw new Error('ログインに失敗しました');
    set({ user: { id: u.id, email: u.email ?? '' } });
  },

  register: async (email, password) => {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase が未設定です。プロジェクト直下に .env を作成し、VITE_SUPABASE_URL と VITE_SUPABASE_ANON_KEY を設定してください。'
      );
    }
    const em = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
      throw new Error('有効なメールアドレスを入力してください');
    }
    if (password.length < 6) throw new Error('パスワードは6文字以上にしてください');
    const { data, error } = await getSupabase().auth.signUp({
      email: em,
      password,
    });
    if (error) throw new Error(mapAuthMessage(error.message));
    if (data.session?.user) {
      set({ user: { id: data.session.user.id, email: data.session.user.email ?? '' } });
      return;
    }
    if (data.user && !data.session) {
      throw new Error(
        '確認メール内のリンクを開いてアカウントを有効化してから、ログインしてください。（Supabase でメール確認を無効にしている場合は、そのままログインをお試しください）'
      );
    }
    throw new Error('登録に失敗しました');
  },

  logout: async () => {
    if (isSupabaseConfigured()) {
      await getSupabase().auth.signOut();
    }
    useRecordsStore.getState().reset();
    useFavoritesStore.getState().reset();
    useRecentInputsStore.getState().reset();
    set({ user: null });
  },
}));
