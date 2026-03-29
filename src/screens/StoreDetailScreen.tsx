import React, { useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Container,
  Stack,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useRecordsStore } from '../store/recordsStore';
import { RecordCard } from '../components/RecordCard';
import { screenTitleGradientSx } from '../theme/appTheme';

export const StoreDetailScreen: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const store = params.get('store') ?? '';
  const prefecture = params.get('prefecture') ?? '';
  const city = params.get('city') ?? '';
  const records = useRecordsStore((s) => s.records);
  const loadRecords = useRecordsStore((s) => s.loadRecords);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const list = useMemo(
    () =>
      records.filter(
        (r) => r.store === store && r.prefecture === prefecture && r.city === city
      ),
    [records, store, prefecture, city]
  );

  return (
    <>
      <AppBar position="sticky" color="default">
        <Toolbar>
          <IconButton edge="start" onClick={() => navigate(-1)}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" sx={{ ml: 1, flex: 1, ...screenTitleGradientSx }} noWrap>
            {store || '店舗'}
          </Typography>
        </Toolbar>
      </AppBar>
      <Container
        maxWidth="sm"
        sx={{
          py: 2,
          pb: 'max(32px, calc(16px + env(safe-area-inset-bottom, 0px)))',
        }}
      >
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {prefecture} {city}
        </Typography>
        {list.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 4 }} align="center">
            この店舗の記録はありません。
          </Typography>
        ) : (
          <Stack spacing={2}>
            {list.map((r) => (
              <RecordCard key={r.id} record={r} onClick={() => navigate(`/records/${r.id}`)} />
            ))}
          </Stack>
        )}
      </Container>
    </>
  );
};
