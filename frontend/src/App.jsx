import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import ThemeProvider from './components/ThemeProvider'
import AuthProvider from './contexts/AuthProvider'
import ProtectedRoute from './components/ProtectedRoute'
import Header from './components/Header'

import Home from './pages/Home'
import Login from './components/auth/Login'
import Signup from './components/auth/Signup'
import Dashboard from './pages/Dashboard'
import Chat from './pages/Chat'

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          
          {/* Global Header (Visible on all pages) */}
          <Header />

          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/login" element={<Login />} />

            <Route path="/signup" element={<Signup />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/chat"
              element={
                <ProtectedRoute>
                  <Chat />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}

export default App