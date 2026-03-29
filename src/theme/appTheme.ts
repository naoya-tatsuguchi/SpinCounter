import { createTheme } from '@mui/material/styles';

/** 下部ナビのベース高さ（MUI BottomNavigation 既定に合わせる） */
export const BOTTOM_NAV_HEIGHT_PX = 56;

/** 画面・コンポーネントで共有可能なブランド用グラデーション */
export const brandGradients = {
  pageBg:
    'linear-gradient(168deg, #ede9fe 0%, #e4e0f4 14%, #eef0f5 38%, #e8f4f2 72%, #f2f0f8 100%)',
  appBar:
    'linear-gradient(120deg, rgba(124, 58, 237, 0.12) 0%, rgba(255, 255, 255, 0.94) 42%, rgba(20, 184, 166, 0.08) 100%)',
  bottomNav:
    'linear-gradient(0deg, rgba(255, 255, 255, 0.97) 0%, rgba(245, 243, 255, 0.92) 55%, rgba(236, 253, 245, 0.55) 100%)',
  primaryButton:
    'linear-gradient(148deg, #8b5cf6 0%, #6d28d9 38%, #5b21b6 72%, #4c1d95 100%)',
  primaryButtonHover:
    'linear-gradient(148deg, #9333ea 0%, #7c3aed 40%, #6d28d9 75%, #5b21b6 100%)',
  accentBar: 'linear-gradient(180deg, #8b5cf6 0%, #6366f1 45%, #14b8a6 100%)',
  tabStrip: 'linear-gradient(90deg, rgba(124, 58, 237, 0.1) 0%, rgba(99, 102, 241, 0.06) 50%, rgba(20, 184, 166, 0.09) 100%)',
} as const;

/** メイン画面の AppBar タイトル用グラデーションテキスト */
export const screenTitleGradientSx = {
  fontWeight: 700,
  letterSpacing: '-0.03em',
  background: 'linear-gradient(120deg, #4c1d95 0%, #7c3aed 55%, #0d9488 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
} as const;

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#6d28d9',
      light: '#8b5cf6',
      dark: '#4c1d95',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#0d9488',
      light: '#14b8a6',
      dark: '#0f766e',
      contrastText: '#ffffff',
    },
    error: { main: '#dc2626' },
    info: {
      main: '#6366f1',
      light: '#818cf8',
      dark: '#4338ca',
    },
    background: {
      default: '#e8eaf0',
      paper: '#ffffff',
    },
    divider: 'rgba(76, 29, 149, 0.1)',
    text: {
      primary: '#1e1b4b',
      secondary: '#64748b',
    },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: '"Noto Sans JP", "Roboto", "Helvetica", "Arial", sans-serif',
    h5: { fontWeight: 700, letterSpacing: '-0.02em', color: '#312e81' },
    h6: { fontWeight: 600, fontSize: '1.125rem', letterSpacing: '-0.02em', color: '#312e81' },
    subtitle1: { fontWeight: 600, letterSpacing: '-0.01em' },
    subtitle2: { fontWeight: 600 },
    body2: { lineHeight: 1.55 },
    caption: { lineHeight: 1.45 },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.02em' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          WebkitTextSizeAdjust: '100%',
        },
        body: {
          overflowX: 'hidden',
          WebkitTapHighlightColor: 'transparent',
          background: brandGradients.pageBg,
          backgroundColor: '#e8eaf0',
        },
        '#root': {
          minHeight: '100vh',
          '@supports (min-height: 100dvh)': {
            minHeight: '100dvh',
          },
        },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'default' },
      styleOverrides: {
        root: ({ theme }) => ({
          paddingTop: 'env(safe-area-inset-top, 0px)',
          background: brandGradients.appBar,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'saturate(180%) blur(16px)',
          WebkitBackdropFilter: 'saturate(180%) blur(16px)',
          borderBottom: `1px solid ${theme.palette.divider}`,
          boxShadow: '0 4px 24px rgba(76, 29, 149, 0.06)',
        }),
      },
    },
    MuiToolbar: {
      styleOverrides: {
        root: {
          minHeight: `${BOTTOM_NAV_HEIGHT_PX}px`,
          '@media (min-width: 600px)': {
            minHeight: 64,
          },
        },
      },
    },
    MuiContainer: {
      styleOverrides: {
        root: {
          paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        outlined: {
          borderColor: 'rgba(124, 58, 237, 0.12)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme, ownerState }) => ({
          borderRadius: theme.shape.borderRadius,
          ...(ownerState.variant === 'outlined' && {
            boxShadow: '0 4px 22px rgba(76, 29, 149, 0.08), 0 1px 3px rgba(15, 23, 42, 0.04)',
            borderColor: 'rgba(124, 58, 237, 0.14)',
            background:
              'linear-gradient(145deg, rgba(255, 255, 255, 0.98) 0%, rgba(250, 245, 255, 0.35) 50%, rgba(240, 253, 250, 0.25) 100%)',
          }),
        }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 12,
          paddingTop: 10,
          paddingBottom: 10,
        },
        sizeLarge: {
          paddingTop: 12,
          paddingBottom: 12,
          fontSize: '1rem',
        },
        containedPrimary: {
          background: brandGradients.primaryButton,
          boxShadow: '0 4px 18px rgba(109, 40, 217, 0.38)',
          '&:hover': {
            background: brandGradients.primaryButtonHover,
            boxShadow: '0 6px 26px rgba(91, 33, 182, 0.45)',
          },
        },
        outlinedPrimary: {
          borderWidth: 1.5,
          borderColor: 'rgba(109, 40, 217, 0.45)',
          color: '#5b21b6',
          '&:hover': {
            borderColor: '#6d28d9',
            backgroundColor: 'rgba(124, 58, 237, 0.06)',
          },
        },
        textPrimary: {
          color: '#5b21b6',
          '&:hover': {
            backgroundColor: 'rgba(124, 58, 237, 0.08)',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          '&:hover': {
            backgroundColor: 'rgba(124, 58, 237, 0.08)',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 12,
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          transition: theme.transitions.create(['border-color', 'box-shadow'], {
            duration: theme.transitions.duration.shorter,
          }),
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(109, 40, 217, 0.35)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderWidth: '1.5px',
            borderColor: theme.palette.primary.main,
            boxShadow: `0 0 0 3px ${theme.palette.primary.main}22`,
          },
        }),
        input: {
          fontSize: '1rem',
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: '0.95rem',
        },
        shrink: {
          fontSize: '0.875rem',
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 2,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme }) => ({
          textTransform: 'none',
          fontWeight: 600,
          minHeight: 48,
          color: theme.palette.text.secondary,
          '&.Mui-selected': {
            color: theme.palette.primary.dark,
          },
        }),
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 3,
          borderRadius: '3px 3px 0 0',
          background: 'linear-gradient(90deg, #7c3aed 0%, #14b8a6 100%)',
        },
      },
    },
    MuiBottomNavigation: {
      styleOverrides: {
        root: ({ theme }) => ({
          height: BOTTOM_NAV_HEIGHT_PX,
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          minHeight: `calc(${BOTTOM_NAV_HEIGHT_PX}px + env(safe-area-inset-bottom, 0px))`,
          background: brandGradients.bottomNav,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'saturate(180%) blur(16px)',
          WebkitBackdropFilter: 'saturate(180%) blur(16px)',
          borderTop: `1px solid ${theme.palette.divider}`,
          boxShadow: '0 -6px 28px rgba(76, 29, 149, 0.07)',
        }),
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: ({ theme }) => ({
          minWidth: 56,
          maxWidth: 160,
          paddingTop: 6,
          color: theme.palette.text.secondary,
          '&.Mui-selected': {
            color: theme.palette.primary.dark,
          },
        }),
        label: {
          fontSize: '0.7rem',
          fontWeight: 500,
          '&.Mui-selected': {
            fontSize: '0.7rem',
            fontWeight: 700,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 18,
          margin: 'max(16px, env(safe-area-inset-left, 0px))',
          maxHeight: 'min(90vh, calc(100% - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 24px))',
          border: '1px solid rgba(124, 58, 237, 0.1)',
          boxShadow: '0 24px 64px rgba(76, 29, 149, 0.15)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontWeight: 600,
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.12)',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiCircularProgress: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.primary.main,
        }),
      },
    },
  },
});
