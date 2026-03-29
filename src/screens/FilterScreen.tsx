import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Button,
  Stack,
  Box,
  IconButton,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useRecordsStore } from '../store/recordsStore';
import { SelectPicker } from '../components/SelectPicker';
import { PREFECTURES } from '../services/masterData';
import { screenTitleGradientSx } from '../theme/appTheme';

export const FilterScreen: React.FC = () => {
  const navigate = useNavigate();
  const records = useRecordsStore((s) => s.records);
  const filter = useRecordsStore((s) => s.filter);
  const setFilter = useRecordsStore((s) => s.setFilter);
  const clearFilter = useRecordsStore((s) => s.clearFilter);
  const loadRecords = useRecordsStore((s) => s.loadRecords);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const prefectureItems = useMemo(
    () => [{ label: '（指定なし）', value: '' }, ...PREFECTURES.map((p) => ({ label: p.name, value: p.name }))],
    []
  );

  const cityItems = useMemo(() => {
    const set = new Set<string>();
    records
      .filter((r) => !filter.prefecture || r.prefecture === filter.prefecture)
      .forEach((r) => set.add(r.city));
    const arr = [...set].sort();
    return [{ label: '（指定なし）', value: '' }, ...arr.map((c) => ({ label: c, value: c }))];
  }, [records, filter.prefecture]);

  const storeItems = useMemo(() => {
    const set = new Set<string>();
    records
      .filter((r) => {
        if (filter.prefecture && r.prefecture !== filter.prefecture) return false;
        if (filter.city && r.city !== filter.city) return false;
        return true;
      })
      .forEach((r) => set.add(r.store));
    const arr = [...set].sort();
    return [{ label: '（指定なし）', value: '' }, ...arr.map((s) => ({ label: s, value: s }))];
  }, [records, filter.prefecture, filter.city]);

  return (
    <>
      <AppBar position="sticky" color="default">
        <Toolbar>
          <IconButton edge="start" color="inherit" aria-label="戻る" onClick={() => navigate('/home')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" component="h1" sx={{ ml: 1, ...screenTitleGradientSx }}>
            絞り込み
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 2 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          条件は履歴一覧に即時反映されます。
        </Typography>
        <SelectPicker
          label="都道府県"
          value={filter.prefecture ?? ''}
          items={prefectureItems}
          onSelect={(v) =>
            setFilter({
              prefecture: v || null,
              city: null,
              store: null,
            })
          }
          placeholder="指定なし"
        />
        <SelectPicker
          label="市区町村"
          value={filter.city ?? ''}
          items={cityItems}
          onSelect={(v) =>
            setFilter({
              city: v || null,
              store: null,
            })
          }
          placeholder="指定なし"
          disabled={!filter.prefecture && cityItems.length <= 1}
        />
        <SelectPicker
          label="店舗"
          value={filter.store ?? ''}
          items={storeItems}
          onSelect={(v) => setFilter({ store: v || null })}
          placeholder="指定なし"
          disabled={storeItems.length <= 1}
        />
        <Box sx={{ mt: 2 }}>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" color="inherit" fullWidth onClick={() => clearFilter()}>
              クリア
            </Button>
          </Stack>
        </Box>
      </Container>
    </>
  );
};
