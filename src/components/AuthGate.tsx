import React, { useLayoutEffect, useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { getSupabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { useRecordsStore } from '../store/recordsStore';
import { useFavoritesStore } from '../store/favoritesStore';
import { useRecentInputsStore } from '../store/recentInputsStore';

export function AppBootstrap() {
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const bootstrapped = useAuthStore((s) => s.bootstrapped);
  const user = useAuthStore((s) => s.user);
  const loadRecords = useRecordsStore((s) => s.loadRecords);
  const loadFavorites = useFavoritesStore((s) => s.loadFavorites);
  const loadRecentInputs = useRecentInputsStore((s) => s.loadRecentInputs);

  useLayoutEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (!bootstrapped || !user) return;
    void loadRecords();
    void loadFavorites();
    void loadRecentInputs();
  }, [bootstrapped, user?.id, loadRecords, loadFavorites, loadRecentInputs]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const sb = getSupabase();
    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') return;
      const nextUser = session?.user
        ? { id: session.user.id, email: session.user.email ?? '' }
        : null;
      useAuthStore.setState({ user: nextUser });
      if (nextUser) {
        void useRecordsStore.getState().loadRecords();
        void useFavoritesStore.getState().loadFavorites();
        void useRecentInputsStore.getState().loadRecentInputs();
      } else {
        useRecordsStore.getState().reset();
        useFavoritesStore.getState().reset();
        useRecentInputsStore.getState().reset();
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  return null;
}

function FullScreenLoad() {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        '@supports (min-height: 100dvh)': { minHeight: '100dvh' },
        px: 'max(0px, env(safe-area-inset-left, 0px))',
      }}
    >
      <CircularProgress />
    </Box>
  );
}

export function RequireAuth() {
  const bootstrapped = useAuthStore((s) => s.bootstrapped);
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!bootstrapped) return <FullScreenLoad />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function PublicOnly() {
  const bootstrapped = useAuthStore((s) => s.bootstrapped);
  const user = useAuthStore((s) => s.user);

  if (!bootstrapped) return <FullScreenLoad />;
  if (user) return <Navigate to="/home" replace />;
  return <Outlet />;
}

export function RootNavigate() {
  const bootstrapped = useAuthStore((s) => s.bootstrapped);
  const user = useAuthStore((s) => s.user);

  if (!bootstrapped) return <FullScreenLoad />;
  return <Navigate to={user ? '/home' : '/login'} replace />;
}
