import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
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

export const RegisterScreen: React.FC = () => {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (password !== confirm) {
      setErr('パスワードが一致しません');
      return;
    }
    setLoading(true);
    try {
      await register(email, password);
      navigate('/home', { replace: true });
    } catch (e) {
      setErr(e instanceof Error ? e.message : '登録に失敗しました');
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
          新規登録
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          アカウントは Supabase Auth で管理されます（パスワード6文字以上）。登録後、同じメールでどの端末からでもログインできます。
        </Typography>
        {!isSupabaseConfigured() && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {import.meta.env.PROD ? (
              <>
                本番では Vercel の <strong>Settings → Environment Variables</strong> に{' '}
                <code>VITE_SUPABASE_URL</code> と <code>VITE_SUPABASE_ANON_KEY</code> を追加し、
                <strong>再デプロイ</strong>してください。
              </>
            ) : (
              <>先に <code>.env</code> に Supabase の URL と anon キーを設定してください。</>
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
            label="パスワード（6文字以上）"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            fullWidth
            margin="normal"
            label="パスワード（確認）"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <Button fullWidth type="submit" variant="contained" size="large" disabled={loading} sx={{ mt: 2.5 }}>
            {loading ? '登録中…' : '登録してはじめる'}
          </Button>
        </Box>
        <Stack direction="row" justifyContent="center" sx={{ mt: 2 }}>
          <Link component={RouterLink} to="/login" variant="body2">
            すでにアカウントをお持ちの方はログイン
          </Link>
        </Stack>
        </Paper>
      </Container>
    </Box>
  );
};
