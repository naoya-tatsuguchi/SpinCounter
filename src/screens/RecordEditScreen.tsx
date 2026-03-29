import React, { useEffect, useLayoutEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Container,
  Button,
  TextField,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, Save as SaveIcon } from '@mui/icons-material';
import { useRecordsStore } from '../store/recordsStore';
import { SelectPicker } from '../components/SelectPicker';
import { AutocompleteInput } from '../components/AutocompleteInput';
import { useAutocomplete } from '../hooks/useAutocomplete';
import { useRecentInputsStore } from '../store/recentInputsStore';
import { PREFECTURES, getCitiesByPrefecture } from '../services/masterData';
import { screenTitleGradientSx } from '../theme/appTheme';

export const RecordEditScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const records = useRecordsStore((s) => s.records);
  const loadRecords = useRecordsStore((s) => s.loadRecords);
  const updateRecord = useRecordsStore((s) => s.updateRecord);
  const loadRecentInputs = useRecentInputsStore((s) => s.loadRecentInputs);

  const record = useMemo(() => records.find((r) => r.id === id), [records, id]);

  const [prefecture, setPrefecture] = useState('');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [rotationCount, setRotationCount] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const storeAC = useAutocomplete({ field: 'store' });
  const machineAC = useAutocomplete({ field: 'machine_name' });
  const numberAC = useAutocomplete({ field: 'machine_number' });

  useEffect(() => {
    void loadRecords();
    void loadRecentInputs();
  }, [loadRecords, loadRecentInputs]);

  useEffect(() => {
    if (!record) return;
    setPrefecture(record.prefecture);
    setCity(record.city);
    setDate(record.date);
    setRotationCount(String(record.rotation_count));
    storeAC.setValue(record.store);
    machineAC.setValue(record.machine_name);
    numberAC.setValue(record.machine_number);
  }, [record?.id]); // eslint-disable-line react-hooks/exhaustive-deps -- フォーム初期化は id 変更時のみ

  const prefectureItems = PREFECTURES.map((p) => ({ label: p.name, value: p.name }));
  const prefCode = PREFECTURES.find((p) => p.name === prefecture)?.code ?? '';
  const cityRows = getCitiesByPrefecture(prefCode);
  const cityItems = cityRows.map((c) => ({ label: c.name, value: c.name }));
  const useCitySelect = cityItems.length > 0;

  const handlePrefectureChange = useCallback((val: string) => {
    setPrefecture(val);
    setCity('');
  }, []);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!prefecture) e.prefecture = '都道府県を選択してください';
    if (!city.trim()) e.city = '市区町村を入力または選択してください';
    if (!storeAC.value.trim()) e.store = '店舗名を入力してください';
    if (!machineAC.value.trim()) e.machine_name = '台名を入力してください';
    if (!numberAC.value.trim()) e.machine_number = '台番号を入力してください';
    if (!rotationCount || Number.isNaN(Number(rotationCount)) || Number(rotationCount) <= 0) {
      e.rotation_count = '正しい回転数を入力してください';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!record || !validate()) return;
    setSaving(true);
    try {
      await updateRecord(record.id, {
        prefecture,
        city: city.trim(),
        store: storeAC.value.trim(),
        machine_name: machineAC.value.trim(),
        machine_number: numberAC.value.trim(),
        rotation_count: Number(rotationCount),
        date,
      });
      navigate(`/records/${record.id}`);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : '保存に失敗しました');
    } finally {
      setSaving(false);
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
      <Typography sx={{ p: 2 }}>読み込み中…</Typography>
    );
  }

  return (
    <>
      <AppBar position="sticky" color="default">
        <Toolbar>
          <IconButton edge="start" onClick={() => navigate(-1)}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" sx={{ ml: 1, flex: 1, ...screenTitleGradientSx }}>
            記録を編集
          </Typography>
        </Toolbar>
      </AppBar>
      <Container
        maxWidth="sm"
        sx={{
          py: 2,
          pb: 'max(48px, calc(24px + env(safe-area-inset-bottom, 0px)))',
        }}
      >
        <SelectPicker
          label="都道府県 *"
          value={prefecture}
          items={prefectureItems}
          onSelect={handlePrefectureChange}
          error={!!errors.prefecture}
          helperText={errors.prefecture}
        />
        {useCitySelect ? (
          <SelectPicker
            label="市区町村 *"
            value={city}
            items={cityItems}
            onSelect={setCity}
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
            helperText={errors.city}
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
        <AutocompleteInput
          label="店舗名 *"
          value={storeAC.value}
          suggestions={storeAC.suggestions}
          showSuggestions={storeAC.showSuggestions}
          onChangeText={storeAC.handleChange}
          onFocus={storeAC.handleFocus}
          onBlur={storeAC.hideSuggestions}
          onSelectSuggestion={storeAC.selectSuggestion}
          error={!!errors.store}
          helperText={errors.store}
        />
        <AutocompleteInput
          label="台名 *"
          value={machineAC.value}
          suggestions={machineAC.suggestions}
          showSuggestions={machineAC.showSuggestions}
          onChangeText={machineAC.handleChange}
          onFocus={machineAC.handleFocus}
          onBlur={machineAC.hideSuggestions}
          onSelectSuggestion={machineAC.selectSuggestion}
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
          error={!!errors.machine_number}
          helperText={errors.machine_number}
          inputMode="numeric"
        />
        <AutocompleteInput
          label="1000円あたりの回転数 *"
          value={rotationCount}
          suggestions={[]}
          showSuggestions={false}
          onChangeText={setRotationCount}
          onFocus={() => {}}
          onBlur={() => {}}
          onSelectSuggestion={() => {}}
          error={!!errors.rotation_count}
          helperText={errors.rotation_count}
          inputMode="numeric"
        />
        <Button
          fullWidth
          variant="contained"
          size="large"
          startIcon={<SaveIcon />}
          disabled={saving}
          onClick={() => void handleSave()}
          sx={{ mt: 2, py: 1.5, fontWeight: 800 }}
        >
          保存
        </Button>
      </Container>
    </>
  );
};
