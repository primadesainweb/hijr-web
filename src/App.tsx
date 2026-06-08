import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore';
import Layout from './components/layout/Layout';
import Login from './pages/auth/Login';
import Dashboard from './pages/Dashboard';
import JamaahList from './pages/jamaah/List';
import JamaahCreate from './pages/jamaah/Create';
import JamaahDetail from './pages/jamaah/Detail';
import PaketList from './pages/paket/List';
import PaketCreate from './pages/paket/Create';
import PembayaranList from './pages/pembayaran/List';
import PembayaranCreate from './pages/pembayaran/Create';
import Pengaturan from './pages/pengaturan/Pengaturan';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <>{children}</>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="jamaah" element={<JamaahList />} />
            <Route path="jamaah/baru" element={<JamaahCreate />} />
            <Route path="jamaah/:id" element={<JamaahDetail />} />
            <Route path="paket" element={<PaketList />} />
            <Route path="paket/baru" element={<PaketCreate />} />
            <Route path="pembayaran" element={<PembayaranList />} />
            <Route path="pembayaran/baru" element={<PembayaranCreate />} />
            <Route path="pengaturan" element={<Pengaturan />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
