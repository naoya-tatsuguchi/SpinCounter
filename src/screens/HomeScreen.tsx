import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Stack,
  CircularProgress,
  Alert,
  Badge,
  Button,
  Paper,
  Box,
  Tabs,
  Tab,
} from '@mui/material';
import { Tune as TuneIcon } from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickersDay, type PickersDayProps } from '@mui/x-date-pickers/PickersDay';
import dayjs, { type Dayjs } from 'dayjs';
import 'dayjs/locale/ja';
import weekday from 'dayjs/plugin/weekday';
import updateLocale from 'dayjs/plugin/updateLocale';
import { useRecordsStore } from '../store/recordsStore';
import { RecordCard } from '../components/RecordCard';
import { DateMemosDB } from '../localdb';
import { brandGradients, screenTitleGradientSx } from '../theme/appTheme';

dayjs.extend(weekday);
dayjs.extend(updateLocale);
dayjs.locale('ja');
dayjs.updateLocale('ja', {
  weekdaysMin: ['日', '月', '火', '水', '木', '金', '土'],
});

function toYmd(d: Dayjs): string {
  return d.format('YYYY-MM-DD');
}

type DayHintsProps = PickersDayProps & { hasRecord?: boolean; hasMemo?: boolean };

function DayWithHints(props: DayHintsProps) {
  const { hasRecord, hasMemo, day, outsideCurrentMonth, ...other } = props;
  const hide = Boolean(outsideCurrentMonth);
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <Badge
        overlap="circular"
        variant="dot"
        color="primary"
        invisible={!hasRecord || hide}
        sx={{
          '& .MuiBadge-badge': { minWidth: 6, height: 6, padding: 0 },
        }}
      >
        <PickersDay {...other} day={day} outsideCurrentMonth={outsideCurrentMonth} />
      </Badge>
      {!hide && hasMemo && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            bottom: 4,
            right: 2,
            width: 7,
            height: 7,
            borderRadius: '50%',
            bgcolor: 'secondary.main',
            boxShadow: (theme) => `0 0 0 1px ${theme.palette.background.paper}`,
          }}
        />
      )}
    </Box>
  );
}

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const loadRecords = useRecordsStore((s) => s.loadRecords);
  const isLoading = useRecordsStore((s) => s.isLoading);
  const error = useRecordsStore((s) => s.error);
  const records = useRecordsStore((s) => s.records);
  const filter = useRecordsStore((s) => s.filter);

  const [selectedDate, setSelectedDate] = useState<Dayjs>(() => dayjs());
  const [memoDisplay, setMemoDisplay] = useState('');
  const [memoLoading, setMemoLoading] = useState(false);
  const [datesWithMemos, setDatesWithMemos] = useState<Set<string>>(() => new Set());

  const refreshMemoDates = useCallback(async () => {
    try {
      const d = await DateMemosDB.listDatesWithMemo();
      setDatesWithMemos(new Set(d));
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    const d = searchParams.get('date');
    if (d && dayjs(d, 'YYYY-MM-DD', true).isValid()) {
      setSelectedDate(dayjs(d));
    }
  }, [searchParams]);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  useEffect(() => {
    void refreshMemoDates();
  }, [refreshMemoDates, searchParams]);

  useEffect(() => {
    let cancelled = false;
    const ymd = toYmd(selectedDate);
    setMemoLoading(true);
    (async () => {
      try {
        const b = await DateMemosDB.getBody(ymd);
        if (!cancelled) setMemoDisplay(b);
      } catch (e) {
        if (!cancelled) console.error(e);
      } finally {
        if (!cancelled) setMemoLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  const baseFiltered = useMemo(
    () =>
      records.filter((r) => {
        if (filter.prefecture && r.prefecture !== filter.prefecture) return false;
        if (filter.city && r.city !== filter.city) return false;
        if (filter.store && r.store !== filter.store) return false;
        return true;
      }),
    [records, filter]
  );

  const datesWithRecords = useMemo(() => {
    const s = new Set<string>();
    baseFiltered.forEach((r) => s.add(r.date));
    return s;
  }, [baseFiltered]);

  const listByDate = useMemo(() => {
    const ymd = toYmd(selectedDate);
    return baseFiltered.filter((r) => r.date === ymd);
  }, [baseFiltered, selectedDate]);

  const filterActive =
    Boolean(filter.prefecture) || Boolean(filter.city) || Boolean(filter.store);

  const selectedLabel = selectedDate.format('YYYY年M月D日（ddd）');

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ja">
      <>
        <AppBar position="sticky" color="default">
          <Toolbar>
            <Typography variant="h6" component="h1" sx={{ flex: 1, ...screenTitleGradientSx }}>
              履歴
            </Typography>
            <Button
              color="primary"
              variant="text"
              aria-label="絞り込み条件を設定"
              onClick={() => navigate('/filter')}
              startIcon={
                <Badge color="secondary" variant="dot" invisible={!filterActive}>
                  <TuneIcon />
                </Badge>
              }
              sx={{ minWidth: 'auto', pr: 0.5, fontWeight: 600 }}
            >
              絞り込み
            </Button>
          </Toolbar>
        </AppBar>
        <Container maxWidth="sm" sx={{ py: 2.5, pb: 3 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Paper
            elevation={0}
            sx={{
              mb: 2.5,
              borderRadius: 2,
              overflow: 'hidden',
              border: '1px solid',
              borderColor: 'rgba(124, 58, 237, 0.2)',
              background:
                'linear-gradient(165deg, rgba(255, 255, 255, 0.98) 0%, rgba(250, 245, 255, 0.65) 45%, rgba(240, 253, 250, 0.4) 100%)',
              boxShadow:
                '0 0 0 1px rgba(124, 58, 237, 0.06), 0 10px 40px rgba(76, 29, 149, 0.1), 0 4px 16px rgba(13, 148, 136, 0.06)',
            }}
          >
            <Tabs
              value={0}
              onChange={(_, newValue) => {
                if (newValue === 1) {
                  navigate(`/day-memo?date=${encodeURIComponent(toYmd(selectedDate))}`);
                }
              }}
              variant="fullWidth"
              sx={{
                background: brandGradients.tabStrip,
                borderBottom: 1,
                borderColor: 'divider',
                minHeight: 48,
                '& .MuiTab-root': { minHeight: 48 },
              }}
            >
              <Tab label="日付選択" />
              <Tab label="メモを編集" />
            </Tabs>
            <Box sx={{ p: 1.5, pt: 1 }}>
              <Stack spacing={0.25} sx={{ px: 0.5, mb: 1 }}>
                <Typography variant="caption" component="div" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                  <Box component="span" sx={{ color: 'primary.main', fontWeight: 700 }}>
                    紫
                  </Box>
                  の点＝記録あり
                </Typography>
                <Typography variant="caption" component="div" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                  <Box component="span" sx={{ color: 'secondary.main', fontWeight: 700 }}>
                    緑
                  </Box>
                  の点＝メモあり
                </Typography>
              </Stack>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  width: '100%',
                  maxWidth: '100%',
                  overflowX: 'auto',
                }}
              >
                <DateCalendar
                  value={selectedDate}
                  onChange={(v) => v && setSelectedDate(v)}
                  slots={{
                    day: (dayProps) => {
                      const ymd = toYmd(dayProps.day);
                      return (
                        <DayWithHints
                          {...dayProps}
                          hasRecord={datesWithRecords.has(ymd)}
                          hasMemo={datesWithMemos.has(ymd)}
                        />
                      );
                    },
                  }}
                />
              </Box>
              <Stack direction="row" justifyContent="center" sx={{ pb: 0.5, pt: 0.5 }}>
                <Button
                  size="small"
                  variant="text"
                  color="primary"
                  onClick={() => setSelectedDate(dayjs())}
                  sx={{ fontWeight: 600 }}
                >
                  今日に移動
                </Button>
              </Stack>
            </Box>
          </Paper>

          <Typography
            variant="h6"
            component="h2"
            sx={{
              mb: 1.25,
              mt: 0.5,
              letterSpacing: '-0.02em',
              fontWeight: 700,
              color: '#312e81',
            }}
          >
            <Box
              component="span"
              sx={{
                background: 'linear-gradient(110deg, #4c1d95 0%, #6d28d9 40%, #0d9488 95%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {selectedLabel}
            </Box>
            の記録
          </Typography>

          {memoLoading ? (
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <CircularProgress size={18} />
              <Typography variant="caption" color="text.secondary">
                メモを読み込み中…
              </Typography>
            </Stack>
          ) : memoDisplay.trim() ? (
            <Paper
              elevation={0}
              sx={{
                p: 2,
                mb: 2,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'rgba(124, 58, 237, 0.22)',
                background:
                  'linear-gradient(128deg, rgba(124, 58, 237, 0.09) 0%, rgba(255, 255, 255, 0.95) 48%, rgba(20, 184, 166, 0.08) 100%)',
                boxShadow: '0 6px 28px rgba(76, 29, 149, 0.08)',
              }}
            >
              <Typography
                variant="overline"
                sx={{
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  background: 'linear-gradient(90deg, #5b21b6 0%, #0d9488 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                メモ
              </Typography>
              <Typography variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-wrap', mt: 0.75, lineHeight: 1.65 }}>
                {memoDisplay}
              </Typography>
            </Paper>
          ) : null}

          {isLoading ? (
            <Stack alignItems="center" py={4}>
              <CircularProgress />
            </Stack>
          ) : baseFiltered.length === 0 ? (
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              記録がありません。「記録」タブから追加してください。
            </Typography>
          ) : listByDate.length === 0 ? (
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              この日付の記録はありません。カレンダーで別の日を選ぶか、記録を追加してください。
            </Typography>
          ) : (
            <Stack spacing={2}>
              {listByDate.map((r) => (
                <RecordCard
                  key={r.id}
                  record={r}
                  emphasizeRotation
                  onClick={() => navigate(`/records/${r.id}`)}
                />
              ))}
            </Stack>
          )}
        </Container>
      </>
    </LocalizationProvider>
  );
};
