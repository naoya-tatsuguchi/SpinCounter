# パチンコ回転数メモ（SpinCounter）

パチンコ台の回転数を記録・履歴表示する Web アプリです。

## 技術スタック

- React 18 + TypeScript + Vite
- MUI（Material UI）
- Supabase（認証・クラウド DB）
- Zustand

## 開発

```bash
npm install
cp .env.example .env
# .env に Supabase の URL / anon キーを記入
npm run dev
```

## ビルド

```bash
npm run build
npm run preview
```

## Supabase

`supabase/migrations/` の SQL をプロジェクトに適用してください。

## デプロイ

`vercel.json` / `netlify.toml` は SPA 用のルーティング向けです。環境変数は `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` をホスティング側に設定し、再ビルドしてください。
