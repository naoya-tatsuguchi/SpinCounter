import React, { useState } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Link,
  Paper,
  TextField,
  Typography,
  Alert,
  Stack,
} from '@mui/material';
import { useAuthStore } from '../store/authStore';
import { isSupabaseConfigured } from '../lib/supabase';

export const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);

  const from = (location.state as { from?: string } | null)?.from ?? '/home';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(from.startsWith('/') ? from : '/home', { replace: true });
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'ログインに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        '@supports (min-height: 100dvh)': { minHeight: '100dvh' },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        py: 3,
        boxSizing: 'border-box',
        pt: 'max(24px, env(safe-area-inset-top, 0px))',
        pb: 'max(24px, env(safe-area-inset-bottom, 0px))',
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3 },
            border: '1px solid',
            borderColor: 'rgba(124, 58, 237, 0.22)',
            background:
              'linear-gradient(160deg, rgba(255, 255, 255, 0.98) 0%, rgba(250, 245, 255, 0.5) 50%, rgba(240, 253, 250, 0.35) 100%)',
            boxShadow: '0 12px 48px rgba(76, 29, 149, 0.12), 0 4px 16px rgba(13, 148, 136, 0.06)',
          }}
        >
        <Typography
          variant="h5"
          gutterBottom
          sx={{
            background: 'linear-gradient(115deg, #4c1d95 0%, #6d28d9 50%, #0d9488 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          ログイン
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Supabase Auth でサインインします。記録・お気に入りはクラウドのあなた専用データベースに保存されます。
        </Typography>
        {!isSupabaseConfigured() && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {import.meta.env.PROD ? (
              <>
                本番（Vercel）では <code>.env</code> は使われません。ダッシュボードの{' '}
                <strong>Settings → Environment Variables</strong> に{' '}
                <code>VITE_SUPABASE_URL</code> と <code>VITE_SUPABASE_ANON_KEY</code> を追加し、
                <strong>再デプロイ</strong>してください。
              </>
            ) : (
              <>
                開発時はプロジェクト直下の <code>.env</code> に <code>VITE_SUPABASE_URL</code> と{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> を設定してください（<code>.env.example</code> 参照）。
              </>
            )}
          </Alert>
        )}
        {err && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {err}
          </Alert>
        )}
        <Box component="form" onSubmit={(e) => void handleSubmit(e)}>
          <TextField
            fullWidth
            margin="normal"
            label="メールアドレス"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            fullWidth
            margin="normal"
            label="パスワード"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <Button fullWidth type="submit" variant="contained" size="large" disabled={loading} sx={{ mt: 2.5 }}>
            {loading ? 'ログイン中…' : 'ログイン'}
          </Button>
        </Box>
        <Stack direction="row" justifyContent="center" sx={{ mt: 2 }}>
          <Link component={RouterLink} to="/register" variant="body2">
            アカウントをお持ちでない方は新規登録
          </Link>
        </Stack>
        </Paper>
      </Container>
    </Box>
  );
};
