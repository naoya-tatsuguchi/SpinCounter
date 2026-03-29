import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export function isSupabaseConfigured(): boolean {
  return Boolean(url && anon);
}

/** 未設定時にユーザーへ見せる説明（本番はホスティングの環境変数を案内） */
export function supabaseMissingEnvMessage(): string {
  if (import.meta.env.PROD) {
    return 'Supabase の環境変数が本番ビルドに含まれていません。Vercel の Project → Settings → Environment Variables に VITE_SUPABASE_URL と VITE_SUPABASE_ANON_KEY を設定し、保存後に再デプロイ（Redeploy）してください。ローカルの .env は Git に含まれず、デプロイ先では使われません。';
  }
  return 'Supabase が未設定です。プロジェクト直下に .env を作成し、VITE_SUPABASE_URL と VITE_SUPABASE_ANON_KEY を設定してください。';
}

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase の環境変数（VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY）が設定されていません。');
  }
  if (!client) {
    client = createClient(url, anon, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}
