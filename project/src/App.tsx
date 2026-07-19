import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { MainLayout } from './layouts/MainLayout';
import { AuthPage } from './pages/AuthPage';
import { Dashboard } from './pages/Dashboard';
import { MasterProfile } from './pages/MasterProfile';
import { ResumeUpload } from './pages/ResumeUpload';
import { JobAnalyzer } from './pages/JobAnalyzer';
import { AtsScore } from './pages/AtsScore';
import { ResumeOptimizer } from './pages/ResumeOptimizer';
import { CoverLetter } from './pages/CoverLetter';
import { DreamCompany } from './pages/DreamCompany';
import { CareerDashboard } from './pages/CareerDashboard';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<MasterProfile />} />
              <Route path="/resume" element={<ResumeUpload />} />
              <Route path="/job-analysis" element={<JobAnalyzer />} />
              <Route path="/ats-score" element={<AtsScore />} />
              <Route path="/resume-optimizer" element={<ResumeOptimizer />} />
              <Route path="/cover-letter" element={<CoverLetter />} />
              <Route path="/dream-company" element={<DreamCompany />} />
              <Route path="/career-dashboard" element={<CareerDashboard />} />
            </Route>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1e293b',
                color: '#fff',
                borderRadius: '12px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
