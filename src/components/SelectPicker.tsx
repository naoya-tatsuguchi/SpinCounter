import React, { useId } from 'react';
import { FormControl, InputLabel, Select, MenuItem, FormHelperText, useTheme } from '@mui/material';

interface Item {
  label: string;
  value: string;
}

interface Props {
  label: string;
  value: string;
  items: Item[];
  onSelect: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
}

export const SelectPicker: React.FC<Props> = ({
  label,
  value,
  items,
  onSelect,
  placeholder = '選択',
  disabled,
  error,
  helperText,
}) => {
  const theme = useTheme();
  const reactId = useId();
  const labelId = `${reactId}-label`;
  const hasEmptyChoice = items.some((it) => it.value === '');

  return (
    <FormControl fullWidth margin="normal" error={error} disabled={disabled}>
      <InputLabel id={labelId} shrink>
        {label}
      </InputLabel>
      <Select
        labelId={labelId}
        label={label}
        value={value}
        displayEmpty
        onChange={(e) => onSelect(e.target.value as string)}
        renderValue={(selected) => {
          if (selected === '' || selected == null) {
            return <span style={{ color: theme.palette.text.disabled }}>{placeholder}</span>;
          }
          return selected as string;
        }}
      >
        {!hasEmptyChoice && (
          <MenuItem value="">
            <em>{placeholder}</em>
          </MenuItem>
        )}
        {items.map((it) => (
          <MenuItem key={it.value === '' ? '__empty__' : it.value} value={it.value}>
            {it.label}
          </MenuItem>
        ))}
      </Select>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
};
