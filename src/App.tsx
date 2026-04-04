import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { appTheme } from './theme/appTheme';
import { MainLayout } from './layouts/MainLayout';
import { HomeScreen } from './screens/HomeScreen';
import { RecordScreen } from './screens/RecordScreen';
import { FilterScreen } from './screens/FilterScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RankingScreen } from './screens/RankingScreen';
import { RecordDetailScreen } from './screens/RecordDetailScreen';
import { RecordEditScreen } from './screens/RecordEditScreen';
import { StoreDetailScreen } from './screens/StoreDetailScreen';
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { DayMemoScreen } from './screens/DayMemoScreen';
import { AppBootstrap, RequireAuth, PublicOnly, RootNavigate } from './components/AuthGate';

export default function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <BrowserRouter>
        <AppBootstrap />
        <Routes>
          <Route path="/" element={<RootNavigate />} />

          <Route element={<PublicOnly />}>
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/register" element={<RegisterScreen />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route element={<MainLayout />}>
              <Route path="/home" element={<HomeScreen />} />
              <Route path="/record" element={<RecordScreen />} />
              <Route path="/ranking" element={<RankingScreen />} />
              <Route path="/filter" element={<FilterScreen />} />
              <Route path="/profile" element={<ProfileScreen />} />
            </Route>
            <Route path="/records/:id" element={<RecordDetailScreen />} />
            <Route path="/records/:id/edit" element={<RecordEditScreen />} />
            <Route path="/store" element={<StoreDetailScreen />} />
            <Route path="/day-memo" element={<DayMemoScreen />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
