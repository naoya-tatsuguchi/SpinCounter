import React from 'react';
import {
  TextField,
  Paper,
  List,
  ListItemButton,
  ListItemText,
  ClickAwayListener,
  Box,
} from '@mui/material';

interface Props {
  label: string;
  value: string;
  suggestions: string[];
  showSuggestions: boolean;
  onChangeText: (v: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onSelectSuggestion: (s: string) => void;
  placeholder?: string;
  error?: boolean;
  helperText?: string;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
}

export const AutocompleteInput: React.FC<Props> = ({
  label,
  value,
  suggestions,
  showSuggestions,
  onChangeText,
  onFocus,
  onBlur,
  onSelectSuggestion,
  placeholder,
  error,
  helperText,
  type = 'text',
  inputMode,
}) => {
  const open = showSuggestions && suggestions.length > 0;

  return (
    <ClickAwayListener
      onClickAway={() => {
        onBlur();
      }}
    >
      <Box sx={{ position: 'relative', mb: 1 }}>
        <TextField
          fullWidth
          label={label}
          value={value}
          onChange={(e) => onChangeText(e.target.value)}
          onFocus={onFocus}
          placeholder={placeholder}
          error={error}
          helperText={helperText}
          type={type}
          inputProps={{ inputMode }}
          InputLabelProps={{ shrink: true }}
          margin="normal"
          autoComplete="off"
        />
        {open && (
          <Paper
            elevation={8}
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              zIndex: 10,
              maxHeight: 220,
              overflow: 'auto',
              mt: 0.5,
            }}
          >
            <List dense disablePadding>
              {suggestions.map((s) => (
                <ListItemButton
                  key={s}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSelectSuggestion(s)}
                >
                  <ListItemText primary={s} />
                </ListItemButton>
              ))}
            </List>
          </Paper>
        )}
      </Box>
    </ClickAwayListener>
  );
};
