import type { Record as SpinRecord, Favorite, RecentInput } from '../types';
import { getSupabase, isSupabaseConfigured } from '../lib/supabase';

const MAX_RECENT_INPUTS = 30;

const generateId = (): string =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

const now = (): string => new Date().toISOString();

async function getUserId(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await getSupabase().auth.getUser();
  if (error || !data.user) return null;
  return data.user.id;
}

function dbErr(e: { message: string; code?: string } | null, fallback: string): never {
  if (e) {
    console.error('[Supabase]', e);
    if (e.message.includes('JWT') || e.code === 'PGRST301') {
      throw new Error('セッションの有効期限が切れました。再度ログインしてください。');
    }
    throw new Error(`${fallback}: ${e.message}`);
  }
  throw new Error(fallback);
}

function rowToRecord(r: SpinRecord & { user_id?: string }): SpinRecord {
  return {
    id: r.id,
    prefecture: r.prefecture,
    city: r.city,
    store: r.store,
    machine_name: r.machine_name,
    machine_number: r.machine_number,
    rotation_count: r.rotation_count,
    date: r.date,
    created_at: r.created_at,
    updated_at: r.updated_at ?? undefined,
  };
}

function rowToFavorite(r: Favorite): Favorite {
  return {
    id: r.id,
    prefecture: r.prefecture,
    city: r.city,
    store: r.store,
    created_at: r.created_at,
  };
}

function rowToRecent(r: RecentInput): RecentInput {
  return {
    id: r.id,
    store: r.store,
    machine_name: r.machine_name,
    machine_number: r.machine_number,
    last_used_at: r.last_used_at,
  };
}

export const LOGIN_REQUIRED_MESSAGE = 'この操作にはログインが必要です';

type OccurrenceFields = Pick<
  SpinRecord,
  'date' | 'prefecture' | 'city' | 'store' | 'machine_name' | 'machine_number'
>;

function normalizeOccurrence(o: OccurrenceFields): OccurrenceFields {
  return {
    date: o.date,
    prefecture: o.prefecture,
    city: o.city.trim(),
    store: o.store.trim(),
    machine_name: o.machine_name.trim(),
    machine_number: o.machine_number.trim(),
  };
}

function isSameOccurrence(a: OccurrenceFields, b: OccurrenceFields): boolean {
  const x = normalizeOccurrence(a);
  const y = normalizeOccurrence(b);
  return (
    x.date === y.date &&
    x.prefecture === y.prefecture &&
    x.city === y.city &&
    x.store === y.store &&
    x.machine_name === y.machine_name &&
    x.machine_number === y.machine_number
  );
}

export const DUPLICATE_RECORD_MESSAGE =
  '同じ日付・都道府県・市区町村・店舗・台名・台番号の記録がすでにあります。既存記録を編集するか、削除してから登録してください。';

export const RecordsDB = {
  async getAll(): Promise<SpinRecord[]> {
    const uid = await getUserId();
    if (!uid) return [];
    const { data, error } = await getSupabase()
      .from('records')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false });
    if (error) dbErr(error, '記録の取得に失敗しました');
    return (data ?? []).map((r) => rowToRecord(r as SpinRecord));
  },

  async getById(id: string): Promise<SpinRecord | null> {
    const uid = await getUserId();
    if (!uid) return null;
    const { data, error } = await getSupabase()
      .from('records')
      .select('*')
      .eq('id', id)
      .eq('user_id', uid)
      .maybeSingle();
    if (error) dbErr(error, '記録の取得に失敗しました');
    return data ? rowToRecord(data as SpinRecord) : null;
  },

  async create(data: Omit<SpinRecord, 'id' | 'created_at'>): Promise<SpinRecord> {
    const uid = await getUserId();
    if (!uid) throw new Error(LOGIN_REQUIRED_MESSAGE);
    const records = await this.getAll();
    const keyOcc: OccurrenceFields = {
      date: data.date,
      prefecture: data.prefecture,
      city: data.city,
      store: data.store,
      machine_name: data.machine_name,
      machine_number: data.machine_number,
    };
    if (records.some((r) => isSameOccurrence(keyOcc, r))) {
      throw new Error(DUPLICATE_RECORD_MESSAGE);
    }
    const id = generateId();
    const created_at = now();
    const row = {
      id,
      user_id: uid,
      prefecture: data.prefecture,
      city: data.city,
      store: data.store,
      machine_name: data.machine_name,
      machine_number: data.machine_number,
      rotation_count: data.rotation_count,
      date: data.date,
      created_at,
    };
    const { data: inserted, error } = await getSupabase().from('records').insert(row).select('*').single();
    if (error) dbErr(error, '記録の保存に失敗しました');
    return rowToRecord(inserted as SpinRecord);
  },

  async update(id: string, data: Partial<SpinRecord>): Promise<SpinRecord | null> {
    const uid = await getUserId();
    if (!uid) throw new Error(LOGIN_REQUIRED_MESSAGE);
    const records = await this.getAll();
    const index = records.findIndex((r) => r.id === id);
    if (index === -1) return null;
    const merged: SpinRecord = { ...records[index], ...data, updated_at: now() };
    const keyOcc: OccurrenceFields = {
      date: merged.date,
      prefecture: merged.prefecture,
      city: merged.city,
      store: merged.store,
      machine_name: merged.machine_name,
      machine_number: merged.machine_number,
    };
    if (records.some((r) => r.id !== id && isSameOccurrence(keyOcc, r))) {
      throw new Error(DUPLICATE_RECORD_MESSAGE);
    }
    const { data: updated, error } = await getSupabase()
      .from('records')
      .update({
        prefecture: merged.prefecture,
        city: merged.city,
        store: merged.store,
        machine_name: merged.machine_name,
        machine_number: merged.machine_number,
        rotation_count: merged.rotation_count,
        date: merged.date,
        updated_at: merged.updated_at,
      })
      .eq('id', id)
      .eq('user_id', uid)
      .select('*')
      .single();
    if (error) dbErr(error, '記録の更新に失敗しました');
    return updated ? rowToRecord(updated as SpinRecord) : null;
  },

  async delete(id: string): Promise<boolean> {
    const uid = await getUserId();
    if (!uid) return false;
    const { data, error } = await getSupabase()
      .from('records')
      .delete()
      .eq('id', id)
      .eq('user_id', uid)
      .select('id');
    if (error) dbErr(error, '記録の削除に失敗しました');
    return Array.isArray(data) && data.length > 0;
  },

  async getByFilter(filter: {
    prefecture?: string | null;
    city?: string | null;
    store?: string | null;
  }): Promise<SpinRecord[]> {
    const records = await this.getAll();
    return records.filter((r) => {
      if (filter.prefecture && r.prefecture !== filter.prefecture) return false;
      if (filter.city && r.city !== filter.city) return false;
      if (filter.store && r.store !== filter.store) return false;
      return true;
    });
  },

  async getSameDayRecords(store: string, machineNumber: string, date: string): Promise<SpinRecord[]> {
    const records = await this.getAll();
    return records.filter(
      (r) => r.store === store && r.machine_number === machineNumber && r.date === date
    );
  },
};

export const FavoritesDB = {
  async getAll(): Promise<Favorite[]> {
    const uid = await getUserId();
    if (!uid) return [];
    const { data, error } = await getSupabase()
      .from('favorites')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false });
    if (error) dbErr(error, 'お気に入りの取得に失敗しました');
    return (data ?? []).map((r) => rowToFavorite(r as Favorite));
  },

  async create(data: Omit<Favorite, 'id' | 'created_at'>): Promise<Favorite> {
    const uid = await getUserId();
    if (!uid) throw new Error(LOGIN_REQUIRED_MESSAGE);
    const id = generateId();
    const created_at = now();
    const row = {
      id,
      user_id: uid,
      prefecture: data.prefecture,
      city: data.city,
      store: data.store,
      created_at,
    };
    const { data: inserted, error } = await getSupabase().from('favorites').insert(row).select('*').single();
    if (error) {
      if (error.code === '23505') throw new Error('すでにお気に入り登録済みです');
      dbErr(error, 'お気に入りの登録に失敗しました');
    }
    return rowToFavorite(inserted as Favorite);
  },

  async delete(id: string): Promise<boolean> {
    const uid = await getUserId();
    if (!uid) return false;
    const { data, error } = await getSupabase()
      .from('favorites')
      .delete()
      .eq('id', id)
      .eq('user_id', uid)
      .select('id');
    if (error) dbErr(error, '削除に失敗しました');
    return Array.isArray(data) && data.length > 0;
  },

  async isFavorite(store: string): Promise<boolean> {
    const favorites = await this.getAll();
    return favorites.some((f) => f.store === store);
  },
};

export const RecentInputsDB = {
  async getAll(): Promise<RecentInput[]> {
    const uid = await getUserId();
    if (!uid) return [];
    const { data, error } = await getSupabase()
      .from('recent_inputs')
      .select('*')
      .eq('user_id', uid)
      .order('last_used_at', { ascending: false });
    if (error) dbErr(error, '入力履歴の取得に失敗しました');
    return (data ?? []).map((r) => rowToRecent(r as RecentInput));
  },

  async save(data: Omit<RecentInput, 'id' | 'last_used_at'>): Promise<void> {
    const uid = await getUserId();
    if (!uid) throw new Error(LOGIN_REQUIRED_MESSAGE);
    const sb = getSupabase();
    const { data: existing, error: selErr } = await sb
      .from('recent_inputs')
      .select('id')
      .eq('user_id', uid)
      .eq('store', data.store)
      .eq('machine_name', data.machine_name)
      .eq('machine_number', data.machine_number)
      .maybeSingle();
    if (selErr) dbErr(selErr, '入力履歴の保存に失敗しました');

    if (existing?.id) {
      const { error: upErr } = await sb
        .from('recent_inputs')
        .update({ last_used_at: now() })
        .eq('id', existing.id)
        .eq('user_id', uid);
      if (upErr) dbErr(upErr, '入力履歴の保存に失敗しました');
    } else {
      const { error: insErr } = await sb.from('recent_inputs').insert({
        id: generateId(),
        user_id: uid,
        store: data.store,
        machine_name: data.machine_name,
        machine_number: data.machine_number,
        last_used_at: now(),
      });
      if (insErr) dbErr(insErr, '入力履歴の保存に失敗しました');
    }

    const { data: all, error: listErr } = await sb
      .from('recent_inputs')
      .select('id')
      .eq('user_id', uid)
      .order('last_used_at', { ascending: false });
    if (listErr) return;
    const excess = (all ?? []).slice(MAX_RECENT_INPUTS);
    if (excess.length === 0) return;
    const ids = excess.map((r) => r.id);
    const { error: delErr } = await sb.from('recent_inputs').delete().in('id', ids).eq('user_id', uid);
    if (delErr) console.warn('[recent_inputs trim]', delErr);
  },

  async getSuggestions(
    field: 'store' | 'machine_name' | 'machine_number',
    query: string
  ): Promise<string[]> {
    const inputs = await this.getAll();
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
  },

  async getUniqueStores(): Promise<string[]> {
    const inputs = await this.getAll();
    const seen = new Set<string>();
    return inputs
      .map((i) => i.store)
      .filter((s) => {
        if (seen.has(s)) return false;
        seen.add(s);
        return true;
      });
  },
};

export const DateMemosDB = {
  /** メモが1文字以上ある日付の一覧（YYYY-MM-DD） */
  async listDatesWithMemo(): Promise<string[]> {
    const uid = await getUserId();
    if (!uid) return [];
    const { data, error } = await getSupabase()
      .from('date_memos')
      .select('date, body')
      .eq('user_id', uid);
    if (error) dbErr(error, 'メモ一覧の取得に失敗しました');
    return (data ?? [])
      .filter((r: { body?: string }) => Boolean(r.body?.trim()))
      .map((r: { date: string }) => r.date);
  },

  async getBody(ymd: string): Promise<string> {
    const uid = await getUserId();
    if (!uid) return '';
    const { data, error } = await getSupabase()
      .from('date_memos')
      .select('body')
      .eq('user_id', uid)
      .eq('date', ymd)
      .maybeSingle();
    if (error) dbErr(error, 'メモの取得に失敗しました');
    return typeof data?.body === 'string' ? data.body : '';
  },

  /** 空文字・空白のみのときは行を削除 */
  async save(ymd: string, body: string): Promise<void> {
    const uid = await getUserId();
    if (!uid) throw new Error(LOGIN_REQUIRED_MESSAGE);
    const trimmed = body.trim();
    const sb = getSupabase();
    if (trimmed === '') {
      const { error } = await sb.from('date_memos').delete().eq('user_id', uid).eq('date', ymd);
      if (error) dbErr(error, 'メモの削除に失敗しました');
      return;
    }
    const { data: existing, error: selErr } = await sb
      .from('date_memos')
      .select('id')
      .eq('user_id', uid)
      .eq('date', ymd)
      .maybeSingle();
    if (selErr) dbErr(selErr, 'メモの保存に失敗しました');
    const t = now();
    if (existing?.id) {
      const { error: upErr } = await sb
        .from('date_memos')
        .update({ body: trimmed, updated_at: t })
        .eq('id', existing.id)
        .eq('user_id', uid);
      if (upErr) dbErr(upErr, 'メモの保存に失敗しました');
    } else {
      const { error: insErr } = await sb.from('date_memos').insert({
        id: generateId(),
        user_id: uid,
        date: ymd,
        body: trimmed,
        created_at: t,
        updated_at: t,
      });
      if (insErr) dbErr(insErr, 'メモの保存に失敗しました');
    }
  },
};

export const clearAllData = async (): Promise<void> => {
  const uid = await getUserId();
  if (!uid) return;
  const sb = getSupabase();
  await sb.from('records').delete().eq('user_id', uid);
  await sb.from('favorites').delete().eq('user_id', uid);
  await sb.from('recent_inputs').delete().eq('user_id', uid);
  await sb.from('date_memos').delete().eq('user_id', uid);
};
