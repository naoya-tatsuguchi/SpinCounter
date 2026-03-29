import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Button,
  TextField,
  Chip,
  Stack,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import { screenTitleGradientSx } from '../theme/appTheme';
import { useRecordsStore } from '../store/recordsStore';
import { useFavoritesStore } from '../store/favoritesStore';
import { useRecentInputsStore } from '../store/recentInputsStore';
import { AutocompleteInput } from '../components/AutocompleteInput';
import { SelectPicker } from '../components/SelectPicker';
import { useAutocomplete } from '../hooks/useAutocomplete';
import { PREFECTURES, getCitiesByPrefecture } from '../services/masterData';
import type { RecordFormData } from '../types';

const today = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const prefectureItems = PREFECTURES.map((p) => ({ label: p.name, value: p.name }));

export const RecordScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = (location.state as { prefillData?: Partial<RecordFormData> } | null)
    ?.prefillData;

  const addRecord = useRecordsStore((s) => s.addRecord);
  const { favorites } = useFavoritesStore();
  const saveRecentInput = useRecentInputsStore((s) => s.saveRecentInput);
  const loadRecentInputs = useRecentInputsStore((s) => s.loadRecentInputs);

  useEffect(() => {
    void loadRecentInputs();
  }, [loadRecentInputs]);

  const [prefecture, setPrefecture] = useState(prefill?.prefecture ?? '');
  const [city, setCity] = useState(prefill?.city ?? '');
  const [date, setDate] = useState(prefill?.date ?? today());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveDoneOpen, setSaveDoneOpen] = useState(false);

  const storeAC = useAutocomplete({ field: 'store', initialValue: prefill?.store ?? '' });
  const machineAC = useAutocomplete({
    field: 'machine_name',
    initialValue: prefill?.machine_name ?? '',
  });
  const numberAC = useAutocomplete({
    field: 'machine_number',
    initialValue: prefill?.machine_number ?? '',
  });
  const [rotationCount, setRotationCount] = useState(prefill?.rotation_count ?? '');

  const prefCode = PREFECTURES.find((p) => p.name === prefecture)?.code ?? '';
  const cityRows = getCitiesByPrefecture(prefCode);
  const cityItems = cityRows.map((c) => ({ label: c.name, value: c.name }));
  const useCitySelect = cityItems.length > 0;

  const favoritesForPref = favorites.filter((f) => !prefecture || f.prefecture === prefecture);

  const handlePrefectureChange = useCallback((val: string) => {
    setPrefecture(val);
    setCity('');
  }, []);

  const handleFavoriteSelect = useCallback(
    (fav: { prefecture: string; city: string; store: string }) => {
      setPrefecture(fav.prefecture);
      setCity(fav.city);
      storeAC.setValue(fav.store);
    },
    [storeAC]
  );

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!prefecture) e.prefecture = '都道府県を選択してください';
    if (!city.trim()) e.city = '市区町村を入力または選択してください';
    if (!storeAC.value.trim()) e.store = '店舗名を入力してください';
    if (!machineAC.value.trim()) e.machine_name = '台名を入力してください';
    if (!numberAC.value.trim()) e.machine_number = '台番号を入力してください';
    if (!rotationCount) {
      e.rotation_count = '回転数を入力してください';
    } else if (Number.isNaN(Number(rotationCount)) || Number(rotationCount) <= 0) {
      e.rotation_count = '正しい回転数を入力してください';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    try {
      await addRecord({
        prefecture,
        city: city.trim(),
        store: storeAC.value.trim(),
        machine_name: machineAC.value.trim(),
        machine_number: numberAC.value.trim(),
        rotation_count: Number(rotationCount),
        date,
      });
      await saveRecentInput({
        store: storeAC.value.trim(),
        machine_name: machineAC.value.trim(),
        machine_number: numberAC.value.trim(),
      });
      setSaveDoneOpen(true);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'エラーが発生しました');
    } finally {
      setIsSaving(false);
    }
  };

  const afterSaveContinue = () => {
    setSaveDoneOpen(false);
    numberAC.setValue('');
    setRotationCount('');
  };

  const afterSaveHome = () => {
    setSaveDoneOpen(false);
    navigate('/home');
  };

  return (
    <>
      <AppBar position="sticky" color="default">
        <Toolbar>
          <Typography variant="h6" component="h1" sx={screenTitleGradientSx}>
            回転数を記録
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ py: 2.5, pb: 4 }}>
        {favoritesForPref.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" gutterBottom>
              お気に入り店舗
            </Typography>
            <Stack direction="row" gap={1} flexWrap="wrap" useFlexGap>
              {favoritesForPref.map((fav) => (
                <Chip
                  key={fav.id}
                  icon={<span>⭐</span>}
                  label={fav.store}
                  onClick={() => handleFavoriteSelect(fav)}
                  variant="outlined"
                />
              ))}
            </Stack>
          </Box>
        )}

        <Typography variant="caption" color="text.secondary" fontWeight={700}>
          場所
        </Typography>
        <SelectPicker
          label="都道府県 *"
          value={prefecture}
          items={prefectureItems}
          onSelect={handlePrefectureChange}
          placeholder="都道府県を選択"
          error={!!errors.prefecture}
          helperText={errors.prefecture}
        />
        {useCitySelect ? (
          <SelectPicker
            label="市区町村 *"
            value={city}
            items={cityItems}
            onSelect={setCity}
            placeholder="市区町村を選択"
            disabled={!prefecture}
            error={!!errors.city}
            helperText={errors.city}
          />
        ) : (
          <TextField
            fullWidth
            margin="normal"
            label="市区町村 *"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={!prefecture}
            error={!!errors.city}
            helperText={errors.city || '（一覧がない県は自由入力）'}
            InputLabelProps={{ shrink: true }}
          />
        )}

        <TextField
          fullWidth
          margin="normal"
          type="date"
          label="日付"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />

        <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ mt: 2, display: 'block' }}>
          店舗
        </Typography>
        <AutocompleteInput
          label="店舗名 *"
          value={storeAC.value}
          suggestions={storeAC.suggestions}
          showSuggestions={storeAC.showSuggestions}
          onChangeText={storeAC.handleChange}
          onFocus={storeAC.handleFocus}
          onBlur={storeAC.hideSuggestions}
          onSelectSuggestion={storeAC.selectSuggestion}
          placeholder="店舗名を入力（履歴から補完）"
          error={!!errors.store}
          helperText={errors.store}
        />

        <Typography variant="caption" color="text.secondary" fontWeight={700} display="block">
          台情報
        </Typography>
        <AutocompleteInput
          label="台名 *"
          value={machineAC.value}
          suggestions={machineAC.suggestions}
          showSuggestions={machineAC.showSuggestions}
          onChangeText={machineAC.handleChange}
          onFocus={machineAC.handleFocus}
          onBlur={machineAC.hideSuggestions}
          onSelectSuggestion={machineAC.selectSuggestion}
          placeholder="例：海物語、北斗の拳"
          error={!!errors.machine_name}
          helperText={errors.machine_name}
        />
        <AutocompleteInput
          label="台番号 *"
          value={numberAC.value}
          suggestions={numberAC.suggestions}
          showSuggestions={numberAC.showSuggestions}
          onChangeText={numberAC.handleChange}
          onFocus={numberAC.handleFocus}
          onBlur={numberAC.hideSuggestions}
          onSelectSuggestion={numberAC.selectSuggestion}
          placeholder="例：101"
          error={!!errors.machine_number}
          helperText={errors.machine_number}
          inputMode="numeric"
        />

        <Typography variant="caption" color="text.secondary" fontWeight={700} display="block">
          回転数
        </Typography>
        <AutocompleteInput
          label="1000円あたりの回転数 *"
          value={rotationCount}
          suggestions={[]}
          showSuggestions={false}
          onChangeText={setRotationCount}
          onFocus={() => {}}
          onBlur={() => {}}
          onSelectSuggestion={() => {}}
          placeholder="例：20"
          error={!!errors.rotation_count}
          helperText={errors.rotation_count}
          inputMode="numeric"
        />

        <Button
          fullWidth
          variant="contained"
          size="large"
          startIcon={<SaveIcon />}
          onClick={() => void handleSave()}
          disabled={isSaving}
          sx={{ mt: 2.5 }}
        >
          {isSaving ? '保存中…' : '記録する'}
        </Button>
      </Container>

      <Dialog open={saveDoneOpen} onClose={() => setSaveDoneOpen(false)}>
        <DialogTitle>記録完了</DialogTitle>
        <DialogContent>回転数を記録しました。</DialogContent>
        <DialogActions sx={{ flexDirection: 'column', alignItems: 'stretch', px: 3, pb: 2, gap: 1 }}>
          <Button variant="contained" onClick={afterSaveContinue}>
            続けて記録
          </Button>
          <Button onClick={afterSaveHome}>一覧へ</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
