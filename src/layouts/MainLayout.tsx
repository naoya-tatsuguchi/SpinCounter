import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Box, Paper, BottomNavigation, BottomNavigationAction } from '@mui/material';
import {
  ViewList as ViewListIcon,
  AddCircle as AddCircleIcon,
  EmojiEvents as EmojiEventsIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { BOTTOM_NAV_HEIGHT_PX } from '../theme/appTheme';

const tabPaths = ['/home', '/record', '/ranking', '/profile'] as const;

const mainBottomPad = `calc(${BOTTOM_NAV_HEIGHT_PX}px + env(safe-area-inset-bottom, 0px) + 12px)`;

export const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const idx = tabPaths.indexOf(location.pathname as (typeof tabPaths)[number]);
  const value = idx >= 0 ? idx : false;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        '@supports (min-height: 100dvh)': {
          minHeight: '100dvh',
        },
        width: '100%',
        maxWidth: '100%',
        pb: mainBottomPad,
        boxSizing: 'border-box',
      }}
    >
      <Box
        component="main"
        sx={{
          flex: 1,
          minHeight: 0,
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        <Outlet />
      </Box>
      <Paper
        square
        elevation={0}
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          maxWidth: '100%',
        }}
      >
        <BottomNavigation
          showLabels
          value={value}
          onChange={(_, newValue) => navigate(tabPaths[newValue as number])}
        >
          <BottomNavigationAction label="履歴" icon={<ViewListIcon />} />
          <BottomNavigationAction label="記録" icon={<AddCircleIcon />} />
          <BottomNavigationAction label="ランキング" icon={<EmojiEventsIcon />} />
          <BottomNavigationAction label="お気に入り" icon={<StarIcon />} />
        </BottomNavigation>
      </Paper>
    </Box>
  );
};
