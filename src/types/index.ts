export interface Record {
  id: string;
  prefecture: string;
  city: string;
  store: string;
  machine_name: string;
  machine_number: string;
  rotation_count: number;
  date: string;
  created_at: string;
  updated_at?: string;
}

export interface Favorite {
  id: string;
  prefecture: string;
  city: string;
  store: string;
  created_at: string;
}

export interface RecentInput {
  id: string;
  store: string;
  machine_name: string;
  machine_number: string;
  last_used_at: string;
}

export interface RecordFormData {
  prefecture: string;
  city: string;
  store: string;
  machine_name: string;
  machine_number: string;
  rotation_count: string;
  date: string;
}

export interface FilterState {
  prefecture: string | null;
  city: string | null;
  store: string | null;
}

export type RootTabParamList = {
  Home: undefined;
  Record: { prefillData?: Partial<RecordFormData> } | undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Main: undefined;
  RecordDetail: { record: Record };
  RecordEdit: { record: Record };
  StoreDetail: { store: string; prefecture: string; city: string };
};

export interface Prefecture {
  code: string;
  name: string;
}

export interface City {
  prefectureCode: string;
  name: string;
}
