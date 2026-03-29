import React from 'react';
import { Card, CardActionArea, CardContent, Typography, Chip, Stack, Box, useTheme } from '@mui/material';
import type { Record } from '../types';
import { brandGradients } from '../theme/appTheme';

/** 回転数に応じたアクセント色（一覧・サマリー共通・宝石調） */
export function getRotationAccentColor(n: number): string {
  if (n >= 20) return '#059669';
  if (n >= 15) return '#d97706';
  return '#e11d48';
}

const cardShellSx = {
  position: 'relative' as const,
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: 14,
    bottom: 14,
    width: 4,
    borderRadius: '0 8px 8px 0',
    background: brandGradients.accentBar,
    opacity: 0.95,
    pointerEvents: 'none',
  },
};

interface Props {
  record: Record;
  onClick?: () => void;
  /** 履歴一覧などで回転数を左側に大きく表示 */
  emphasizeRotation?: boolean;
  /** 記録の詳細など、回転数を一覧よりさらに大きく表示（emphasizeRotation が true のときのみ有効） */
  emphasizeRotationLarge?: boolean;
}

export const RecordCard: React.FC<Props> = ({
  record,
  onClick,
  emphasizeRotation,
  emphasizeRotationLarge,
}) => {
  const theme = useTheme();
  const c = getRotationAccentColor(record.rotation_count);
  const br = theme.shape.borderRadius;
  const r = typeof br === 'number' ? br : 14;

  const textBlock = (
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography variant="subtitle1" noWrap>
        {record.store}
      </Typography>
      <Typography variant="body2" color="text.secondary" noWrap>
        {record.machine_name} ・ No.{record.machine_number}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {record.prefecture} {record.city} ・ {record.date}
      </Typography>
    </Box>
  );

  const body = emphasizeRotation ? (
    <CardContent sx={{ pl: 2.25, '&:last-child': { pb: emphasizeRotationLarge ? 2.5 : 2 } }}>
      <Stack
        direction="row"
        alignItems="flex-start"
        spacing={emphasizeRotationLarge ? 2 : 1.5}
      >
        <Box
          sx={{
            flexShrink: 0,
            width: emphasizeRotationLarge ? 108 : 76,
            py: emphasizeRotationLarge ? 1.5 : 1,
            px: emphasizeRotationLarge ? 1 : 0.5,
            borderRadius: `${Math.max(10, r - 2)}px`,
            textAlign: 'center',
            bgcolor: `${c}18`,
            border: emphasizeRotationLarge ? '2px solid' : '1.5px solid',
            borderColor: c,
            boxShadow: emphasizeRotationLarge ? `0 8px 24px ${c}33` : undefined,
          }}
        >
          <Typography
            component="span"
            variant={emphasizeRotationLarge ? 'h3' : 'h5'}
            fontWeight={900}
            sx={{
              color: c,
              lineHeight: 1.05,
              display: 'block',
              ...(emphasizeRotationLarge && {
                fontSize: { xs: '2.125rem', sm: '2.5rem' },
                letterSpacing: '-0.03em',
              }),
            }}
          >
            {record.rotation_count}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              fontWeight: 700,
              fontSize: emphasizeRotationLarge ? 12 : 10,
              display: 'block',
              mt: emphasizeRotationLarge ? 0.25 : 0,
            }}
          >
            回/千円
          </Typography>
        </Box>
        {textBlock}
      </Stack>
    </CardContent>
  ) : (
    <CardContent sx={{ pl: 2.25 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" noWrap>
            {record.store}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {record.machine_name} ・ No.{record.machine_number}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {record.prefecture} {record.city} ・ {record.date}
          </Typography>
        </Box>
        <Chip
          label={`${record.rotation_count} 回`}
          sx={{
            bgcolor: c,
            color: '#fff',
            fontWeight: 800,
            flexShrink: 0,
          }}
        />
      </Stack>
    </CardContent>
  );

  if (onClick) {
    return (
      <Card variant="outlined" sx={cardShellSx}>
        <CardActionArea onClick={onClick} sx={{ borderRadius: 'inherit' }}>
          {body}
        </CardActionArea>
      </Card>
    );
  }

  return (
    <Card variant="outlined" sx={cardShellSx}>
      {body}
    </Card>
  );
};
