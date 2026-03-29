import React, { useEffect, useMemo, useLayoutEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Container,
  Stack,
  Button,
  Divider,
  Box,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useRecordsStore } from '../store/recordsStore';
import { useFavoritesStore } from '../store/favoritesStore';
import { RecordCard } from '../components/RecordCard';
import { screenTitleGradientSx } from '../theme/appTheme';

export const RecordDetailScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const records = useRecordsStore((s) => s.records);
  const loadRecords = useRecordsStore((s) => s.loadRecords);
  const deleteRecord = useRecordsStore((s) => s.deleteRecord);
  const getSameDayRecords = useRecordsStore((s) => s.getSameDayRecords);
  const { addFavorite, removeFavorite, isFavorite, loadFavorites, favorites } = useFavoritesStore();

  useEffect(() => {
    void loadRecords();
    void loadFavorites();
  }, [loadRecords, loadFavorites]);

  const record = useMemo(() => records.find((r) => r.id === id), [records, id]);
  const sameDay = record
    ? getSameDayRecords(record.store, record.machine_number, record.date).filter((r) => r.id !== record.id)
    : [];

  const fav = record ? isFavorite(record.store) : false;
  const favId = favorites.find((f) => f.store === record?.store)?.id;

  const handleDelete = async () => {
    if (!record || !window.confirm('この記録を削除しますか？')) return;
    try {
      await deleteRecord(record.id);
      navigate(-1);
    } catch (e) {
      window.alert(e instanceof Error ? e.message : '削除に失敗しました');
    }
  };

  const toggleFavorite = async () => {
    if (!record) return;
    try {
      if (fav && favId) await removeFavorite(favId);
      else
        await addFavorite({
          prefecture: record.prefecture,
          city: record.city,
          store: record.store,
        });
    } catch (e) {
      window.alert(e instanceof Error ? e.message : '更新に失敗しました');
    }
  };

  useLayoutEffect(() => {
    if (!id) navigate('/home', { replace: true });
  }, [id, navigate]);

  if (!id) {
    return null;
  }

  if (!record) {
    return (
      <>
        <AppBar position="sticky" color="default">
          <Toolbar>
            <IconButton edge="start" onClick={() => navigate(-1)} aria-label="戻る">
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" sx={{ ml: 1, ...screenTitleGradientSx }}>
              詳細
            </Typography>
          </Toolbar>
        </AppBar>
        <Container sx={{ py: 4, pb: 'max(32px, env(safe-area-inset-bottom, 0px))' }}>
          <Typography>読み込み中、または見つかりません。</Typography>
        </Container>
      </>
    );
  }

  return (
    <>
      <AppBar position="sticky" color="default">
        <Toolbar>
          <IconButton edge="start" onClick={() => navigate(-1)} aria-label="戻る">
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" sx={{ ml: 1, flex: 1, ...screenTitleGradientSx }}>
            記録の詳細
          </Typography>
          <IconButton aria-label="編集" onClick={() => navigate(`/records/${record.id}/edit`)}>
            <EditIcon />
          </IconButton>
          <IconButton aria-label="削除" onClick={() => void handleDelete()}>
            <DeleteIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Container
        maxWidth="sm"
        sx={{
          py: 2,
          pb: 'max(32px, calc(16px + env(safe-area-inset-bottom, 0px)))',
        }}
      >
        <RecordCard record={record} emphasizeRotation emphasizeRotationLarge />
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Button variant="outlined" fullWidth onClick={() => void toggleFavorite()}>
            {fav ? 'お気に入り解除' : 'お気に入りに追加'}
          </Button>
          <Button
            variant="outlined"
            fullWidth
            onClick={() =>
              navigate(
                `/store?store=${encodeURIComponent(record.store)}&prefecture=${encodeURIComponent(record.prefecture)}&city=${encodeURIComponent(record.city)}`
              )
            }
          >
            店舗の記録一覧
          </Button>
        </Stack>

        {sameDay.length > 0 && (
          <>
            <Divider sx={{ my: 3 }} />
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 0.5 }}>
              同日・同じ台の他の記録
            </Typography>
            <Stack spacing={2}>
              {sameDay.map((r) => (
                <RecordCard key={r.id} record={r} onClick={() => navigate(`/records/${r.id}`)} />
              ))}
            </Stack>
          </>
        )}
      </Container>
    </>
  );
};
