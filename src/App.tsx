import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useTheme } from './hooks/useTheme';
import { PortfolioPage } from './pages/PortfolioPage';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((mod) => ({ default: mod.AdminPage }))
);

export function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<PortfolioPage theme={theme} onToggleTheme={toggleTheme} />}
        />
        <Route
          path="/admin"
          element={
            <Suspense
              fallback={
                <div className="min-h-screen bg-dot-grid flex items-center justify-center p-lg font-label text-label-md">
                  Loading Admin Portal...
                </div>
              }
            >
              <AdminPage theme={theme} onToggleTheme={toggleTheme} />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
