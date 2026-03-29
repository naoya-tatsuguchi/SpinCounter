import { useState, useCallback, useMemo } from 'react';
import { useRecentInputsStore } from '../store/recentInputsStore';

type Field = 'store' | 'machine_name' | 'machine_number';

interface Options {
  field: Field;
  initialValue?: string;
}

export function useAutocomplete({ field, initialValue = '' }: Options) {
  const getSuggestions = useRecentInputsStore((s) => s.getSuggestions);
  const [value, setValue] = useState(initialValue);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = useMemo(
    () => (value.trim() ? getSuggestions(field, value.trim()) : []),
    [field, value, getSuggestions]
  );

  const handleChange = useCallback((text: string) => {
    setValue(text);
    setShowSuggestions(true);
  }, []);

  const handleFocus = useCallback(() => {
    setShowSuggestions(true);
  }, []);

  const hideSuggestions = useCallback(() => {
    setShowSuggestions(false);
  }, []);

  const selectSuggestion = useCallback((s: string) => {
    setValue(s);
    setShowSuggestions(false);
  }, []);

  return {
    value,
    setValue,
    suggestions,
    showSuggestions,
    handleChange,
    handleFocus,
    hideSuggestions,
    selectSuggestion,
  };
}
