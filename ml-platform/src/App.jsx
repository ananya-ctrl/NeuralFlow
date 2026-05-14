import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Navbar from './components/layout/Navbar'
import ProtectedRoute from './components/common/ProtectedRoute'
import HomePage      from './pages/HomePage'
import LoginPage     from './pages/LoginPage'
import SignupPage    from './pages/SignupPage'
import DashboardPage from './pages/DashboardPage'
import UploadPage    from './pages/UploadPage'
import ResultsPage   from './pages/ResultsPage'
import HistoryPage   from './pages/HistoryPage'
import LearnPage     from './pages/LearnPage'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/"            element={<HomePage />} />
            <Route path="/login"       element={<LoginPage />} />
            <Route path="/signup"      element={<SignupPage />} />
            <Route path="/dashboard"   element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/upload"      element={<ProtectedRoute><UploadPage /></ProtectedRoute>} />
            <Route path="/results/:id" element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
            <Route path="/history"     element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
            <Route path="/learn"       element={<ProtectedRoute><LearnPage /></ProtectedRoute>} />
            <Route path="*" element={
              <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                  <div className="font-display text-8xl font-800 mb-4" style={{ color: 'var(--border)' }}>404</div>
                  <p className="mb-6" style={{ color: 'var(--muted)' }}>This page does not exist</p>
                  <a href="/" className="btn-accent px-6 py-2.5 rounded-xl font-500 inline-block">Go home</a>
                </div>
              </div>
            } />
          </Routes>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'var(--panel)',
                color: 'var(--text)',
                border: '1px solid var(--border)',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '14px',
                borderRadius: '10px',
              },
              success: { iconTheme: { primary: 'var(--neon)',  secondary: 'var(--panel)' } },
              error:   { iconTheme: { primary: 'var(--ember)', secondary: 'var(--panel)' } },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
