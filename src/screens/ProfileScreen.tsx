import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Paper,
  Divider,
} from '@mui/material';
import { Delete as DeleteIcon, Store as StoreIcon, Logout as LogoutIcon } from '@mui/icons-material';
import { useFavoritesStore } from '../store/favoritesStore';
import { useAuthStore } from '../store/authStore';
import { SelectPicker } from '../components/SelectPicker';
import { PREFECTURES, getCitiesByPrefecture } from '../services/masterData';
import { screenTitleGradientSx } from '../theme/appTheme';

const prefectureItems = PREFECTURES.map((p) => ({ label: p.name, value: p.name }));

export const ProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { favorites, loadFavorites, removeFavorite, addFavorite } = useFavoritesStore();
  const [open, setOpen] = useState(false);
  const [prefecture, setPrefecture] = useState('');
  const [city, setCity] = useState('');
  const [store, setStore] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    void loadFavorites();
  }, [loadFavorites]);

  const prefCode = PREFECTURES.find((p) => p.name === prefecture)?.code ?? '';
  const cityRows = getCitiesByPrefecture(prefCode);
  const cityItems = useMemo(() => cityRows.map((c) => ({ label: c.name, value: c.name })), [cityRows]);
  const useCitySelect = cityItems.length > 0;

  const handlePrefectureChange = useCallback((val: string) => {
    setPrefecture(val);
    setCity('');
  }, []);

  const handleOpenDialog = () => {
    setErr('');
    setPrefecture('');
    setCity('');
    setStore('');
    setOpen(true);
  };

  const handleAdd = async () => {
    setErr('');
    if (!prefecture.trim() || !city.trim() || !store.trim()) {
      setErr('すべて入力してください');
      return;
    }
    try {
      await addFavorite({
        prefecture: prefecture.trim(),
        city: city.trim(),
        store: store.trim(),
      });
      setOpen(false);
      setPrefecture('');
      setCity('');
      setStore('');
    } catch (e) {
      setErr(e instanceof Error ? e.message : '登録に失敗しました');
    }
  };

  return (
    <>
      <AppBar position="sticky" color="default">
        <Toolbar>
          <Typography variant="h6" component="h1" sx={screenTitleGradientSx}>
            お気に入り
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 2.5 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 2.5,
            border: '1px solid',
            borderColor: 'rgba(124, 58, 237, 0.18)',
            background:
              'linear-gradient(135deg, rgba(124, 58, 237, 0.06) 0%, rgba(255, 255, 255, 0.98) 55%, rgba(20, 184, 166, 0.05) 100%)',
            boxShadow: '0 8px 32px rgba(76, 29, 149, 0.09)',
          }}
        >
          <Typography
            variant="overline"
            sx={{
              fontWeight: 700,
              letterSpacing: '0.1em',
              background: 'linear-gradient(90deg, #5b21b6 0%, #0d9488 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            ログイン中のアカウント
          </Typography>
          <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, wordBreak: 'break-all' }}>
            {user?.email}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
            データは Supabase 上のこのアカウント専用テーブルに保存されます。ログアウト後もクラウドに残り、再ログインで表示されます。
          </Typography>
          <Button
            fullWidth
            variant="outlined"
            color="primary"
            startIcon={<LogoutIcon />}
            sx={{ mt: 2 }}
            onClick={() => {
              void (async () => {
                await logout();
                navigate('/login', { replace: true });
              })();
            }}
          >
            ログアウト
          </Button>
        </Paper>

        <Typography variant="subtitle1" sx={{ mb: 1.25 }}>
          お気に入り店舗
        </Typography>
        <Button variant="contained" fullWidth sx={{ mb: 2 }} onClick={handleOpenDialog}>
          店舗を追加
        </Button>
        <Divider sx={{ mb: 2 }} />
        {favorites.length === 0 ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            お気に入り店舗はまだありません。
          </Typography>
        ) : (
          <List>
            {favorites.map((f) => (
              <ListItem
                key={f.id}
                secondaryAction={
                  <Stack direction="row">
                    <IconButton
                      edge="end"
                      aria-label="店舗別"
                      onClick={() =>
                        navigate(
                          `/store?store=${encodeURIComponent(f.store)}&prefecture=${encodeURIComponent(f.prefecture)}&city=${encodeURIComponent(f.city)}`
                        )
                      }
                    >
                      <StoreIcon />
                    </IconButton>
                    <IconButton edge="end" aria-label="削除" onClick={() => void removeFavorite(f.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Stack>
                }
              >
                <ListItemText primary={f.store} secondary={`${f.prefecture} ${f.city}`} />
              </ListItem>
            ))}
          </List>
        )}
      </Container>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>お気に入りに追加</DialogTitle>
        <DialogContent>
          <SelectPicker
            label="都道府県 *"
            value={prefecture}
            items={prefectureItems}
            onSelect={handlePrefectureChange}
            placeholder="都道府県を選択"
          />
          {useCitySelect ? (
            <SelectPicker
              label="市区町村 *"
              value={city}
              items={cityItems}
              onSelect={setCity}
              placeholder="市区町村を選択"
              disabled={!prefecture}
            />
          ) : (
            <TextField
              margin="dense"
              label="市区町村 *"
              fullWidth
              value={city}
              onChange={(e) => setCity(e.target.value)}
              disabled={!prefecture}
              helperText={prefecture ? '（一覧がない県は自由入力）' : '先に都道府県を選択してください'}
              InputLabelProps={{ shrink: true }}
            />
          )}
          <TextField
            margin="dense"
            label="店舗名 *"
            fullWidth
            value={store}
            onChange={(e) => setStore(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          {err && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {err}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>キャンセル</Button>
          <Button variant="contained" onClick={() => void handleAdd()}>
            追加
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
