import { createTheme } from '@mui/material/styles';

/** 下部ナビのベース高さ（MUI BottomNavigation 既定に合わせる） */
export const BOTTOM_NAV_HEIGHT_PX = 56;

/** 赤・白・黒ベースのブランド用グラデーション */
export const brandGradients = {
  pageBg:
    'linear-gradient(175deg, #fff5f5 0%, #fafafa 22%, #f5f5f5 55%, #fafafa 100%)',
  appBar:
    'linear-gradient(115deg, rgba(185, 28, 28, 0.08) 0%, rgba(255, 255, 255, 0.97) 45%, rgba(250, 250, 250, 0.98) 100%)',
  bottomNav:
    'linear-gradient(0deg, #ffffff 0%, #fafafa 100%)',
  primaryButton:
    'linear-gradient(152deg, #dc2626 0%, #b91c1c 45%, #991b1b 100%)',
  primaryButtonHover:
    'linear-gradient(152deg, #ef4444 0%, #dc2626 50%, #b91c1c 100%)',
  accentBar: 'linear-gradient(180deg, #dc2626 0%, #991b1b 55%, #0a0a0a 100%)',
  tabStrip: 'linear-gradient(90deg, rgba(185, 28, 28, 0.08) 0%, rgba(10, 10, 10, 0.04) 100%)',
} as const;

/** AppBar タイトル用（黒→赤のグラデーションテキスト） */
export const screenTitleGradientSx = {
  fontWeight: 700,
  letterSpacing: '-0.03em',
  background: 'linear-gradient(115deg, #0a0a0a 0%, #450a0a 35%, #b91c1c 85%, #dc2626 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
} as const;

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#b91c1c',
      light: '#ef4444',
      dark: '#7f1d1d',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#171717',
      light: '#404040',
      dark: '#0a0a0a',
      contrastText: '#ffffff',
    },
    error: { main: '#b91c1c' },
    info: {
      main: '#525252',
      light: '#737373',
      dark: '#262626',
    },
    background: {
      default: '#fafafa',
      paper: '#ffffff',
    },
    divider: 'rgba(10, 10, 10, 0.1)',
    text: {
      primary: '#0a0a0a',
      secondary: '#525252',
    },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Noto Sans JP", "Roboto", "Helvetica", "Arial", sans-serif',
    h5: { fontWeight: 700, letterSpacing: '-0.02em', color: '#0a0a0a' },
    h6: { fontWeight: 600, fontSize: '1.125rem', letterSpacing: '-0.02em', color: '#0a0a0a' },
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
          backgroundColor: '#fafafa',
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
          backgroundColor: 'rgba(255, 255, 255, 0.94)',
          backdropFilter: 'saturate(180%) blur(16px)',
          WebkitBackdropFilter: 'saturate(180%) blur(16px)',
          borderBottom: `1px solid ${theme.palette.divider}`,
          boxShadow: '0 4px 20px rgba(10, 10, 10, 0.06)',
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
          borderColor: 'rgba(10, 10, 10, 0.12)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme, ownerState }) => ({
          borderRadius: theme.shape.borderRadius,
          ...(ownerState.variant === 'outlined' && {
            boxShadow: '0 4px 20px rgba(10, 10, 10, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04)',
            borderColor: 'rgba(185, 28, 28, 0.15)',
            background:
              'linear-gradient(145deg, rgba(255, 255, 255, 0.98) 0%, rgba(255, 250, 250, 0.5) 100%)',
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
          boxShadow: '0 4px 18px rgba(185, 28, 28, 0.35)',
          '&:hover': {
            background: brandGradients.primaryButtonHover,
            boxShadow: '0 6px 24px rgba(185, 28, 28, 0.42)',
          },
        },
        outlinedPrimary: {
          borderWidth: 1.5,
          borderColor: 'rgba(185, 28, 28, 0.5)',
          color: '#991b1b',
          '&:hover': {
            borderColor: '#b91c1c',
            backgroundColor: 'rgba(185, 28, 28, 0.06)',
          },
        },
        textPrimary: {
          color: '#b91c1c',
          '&:hover': {
            backgroundColor: 'rgba(185, 28, 28, 0.08)',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          '&:hover': {
            backgroundColor: 'rgba(185, 28, 28, 0.08)',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 12,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          transition: theme.transitions.create(['border-color', 'box-shadow'], {
            duration: theme.transitions.duration.shorter,
          }),
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(185, 28, 28, 0.35)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderWidth: '1.5px',
            borderColor: theme.palette.primary.main,
            boxShadow: `0 0 0 3px rgba(185, 28, 28, 0.18)`,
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
          background: 'linear-gradient(90deg, #b91c1c 0%, #0a0a0a 100%)',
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
          backgroundColor: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'saturate(180%) blur(16px)',
          WebkitBackdropFilter: 'saturate(180%) blur(16px)',
          borderTop: `1px solid ${theme.palette.divider}`,
          boxShadow: '0 -4px 24px rgba(10, 10, 10, 0.06)',
        }),
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: ({ theme }) => ({
          minWidth: 0,
          maxWidth: 'none',
          flex: 1,
          paddingTop: 6,
          paddingLeft: 4,
          paddingRight: 4,
          color: theme.palette.text.secondary,
          '&.Mui-selected': {
            color: theme.palette.primary.main,
          },
        }),
        label: {
          fontSize: '0.65rem',
          fontWeight: 500,
          '&.Mui-selected': {
            fontSize: '0.65rem',
            fontWeight: 700,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          margin: 'max(16px, env(safe-area-inset-left, 0px))',
          maxHeight: 'min(90vh, calc(100% - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 24px))',
          border: '1px solid rgba(10, 10, 10, 0.1)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.12)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontWeight: 600,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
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
