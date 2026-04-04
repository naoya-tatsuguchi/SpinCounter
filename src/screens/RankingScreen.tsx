import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Stack,
  CircularProgress,
  Alert,
  Box,
} from '@mui/material';
import { useRecordsStore } from '../store/recordsStore';
import { RecordCard } from '../components/RecordCard';
import { screenTitleGradientSx } from '../theme/appTheme';

export const RankingScreen: React.FC = () => {
  const navigate = useNavigate();
  const loadRecords = useRecordsStore((s) => s.loadRecords);
  const isLoading = useRecordsStore((s) => s.isLoading);
  const error = useRecordsStore((s) => s.error);
  const records = useRecordsStore((s) => s.records);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const ranked = useMemo(() => {
    return [...records].sort((a, b) => {
      if (b.rotation_count !== a.rotation_count) {
        return b.rotation_count - a.rotation_count;
      }
      return b.date.localeCompare(a.date);
    });
  }, [records]);

  return (
    <>
      <AppBar position="sticky" color="default">
        <Toolbar>
          <Typography variant="h6" component="h1" sx={{ flex: 1, ...screenTitleGradientSx }}>
            回転数ランキング
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 2.5, pb: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          店舗・日付に関係なく、回転数（回/千円）が多い順に表示します。同率のときは日付が新しい方を上にします。
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {isLoading ? (
          <Stack alignItems="center" py={6}>
            <CircularProgress />
          </Stack>
        ) : ranked.length === 0 ? (
          <Typography color="text.secondary" align="center" sx={{ py: 6 }}>
            まだ記録がありません。「記録」タブから追加してください。
          </Typography>
        ) : (
          <Stack spacing={2}>
            {ranked.map((r, index) => {
              const rank = index + 1;
              const top3 = rank <= 3;
              return (
                <Box
                  key={r.id}
                  sx={{
                    display: 'flex',
                    gap: 1.25,
                    alignItems: 'flex-start',
                  }}
                >
                  <Box
                    sx={{
                      flexShrink: 0,
                      width: 40,
                      height: 40,
                      borderRadius: 1.25,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: '1rem',
                      letterSpacing: '-0.02em',
                      color: top3 ? '#ffffff' : '#0a0a0a',
                      bgcolor: top3 ? 'primary.main' : 'action.hover',
                      border: top3 ? 'none' : '1px solid',
                      borderColor: 'divider',
                      boxShadow: top3 ? '0 4px 14px rgba(185, 28, 28, 0.35)' : 'none',
                    }}
                  >
                    {rank}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <RecordCard
                      record={r}
                      emphasizeRotation
                      onClick={() => navigate(`/records/${r.id}`)}
                    />
                  </Box>
                </Box>
              );
            })}
          </Stack>
        )}
      </Container>
    </>
  );
};
