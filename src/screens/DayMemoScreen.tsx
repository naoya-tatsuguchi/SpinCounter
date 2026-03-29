import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Container,
  TextField,
  Button,
  Stack,
  CircularProgress,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, Save as SaveIcon } from '@mui/icons-material';
import dayjs from 'dayjs';
import 'dayjs/locale/ja';
import { DateMemosDB } from '../localdb';
import { screenTitleGradientSx } from '../theme/appTheme';

dayjs.locale('ja');

function parseYmd(s: string | null): string | null {
  if (!s) return null;
  const d = dayjs(s, 'YYYY-MM-DD', true);
  return d.isValid() ? d.format('YYYY-MM-DD') : null;
}

export const DayMemoScreen: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const ymd = parseYmd(searchParams.get('date'));

  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!ymd) {
      navigate('/home', { replace: true });
      return;
    }
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const b = await DateMemosDB.getBody(ymd);
        if (!cancelled) setDraft(b);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ymd, navigate]);

  const label = ymd ? dayjs(ymd).format('YYYY年M月D日（ddd）') : '';

  const goHome = () => {
    if (ymd) navigate(`/home?date=${encodeURIComponent(ymd)}`);
    else navigate('/home');
  };

  const handleSave = async () => {
    if (!ymd) return;
    setSaving(true);
    try {
      await DateMemosDB.save(ymd, draft);
      goHome();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : '保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  if (!ymd) {
    return null;
  }

  return (
    <>
      <AppBar position="sticky" color="default">
        <Toolbar>
          <IconButton edge="start" color="inherit" aria-label="戻る" onClick={goHome}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" sx={{ ml: 1, flex: 1, ...screenTitleGradientSx }}>
            メモの編集
          </Typography>
        </Toolbar>
      </AppBar>
      <Container
        maxWidth="sm"
        sx={{
          pt: 2,
          pb: 'max(28px, calc(16px + env(safe-area-inset-bottom, 0px)))',
        }}
      >
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {label}
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
          空にして保存すると、この日のメモを削除します。
        </Typography>
        {loading ? (
          <Stack alignItems="center" py={4}>
            <CircularProgress />
          </Stack>
        ) : (
          <>
            <TextField
              fullWidth
              multiline
              minRows={5}
              maxRows={14}
              placeholder="例：○○店 新台入替初日／イベント参加"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={saving}
            />
            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Button variant="contained" startIcon={<SaveIcon />} disabled={saving} onClick={() => void handleSave()}>
                {saving ? '保存中…' : '保存して戻る'}
              </Button>
              <Button color="inherit" onClick={goHome} disabled={saving}>
                キャンセル
              </Button>
            </Stack>
          </>
        )}
      </Container>
    </>
  );
};
