import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { BiDataProvider } from '@/context/BiDataContext'
import { FilterProvider } from '@/context/FilterContext'
import { AkademikPage } from '@/pages/AkademikPage'
import { DataQualityPage } from '@/pages/DataQualityPage'
import { LoginPage } from '@/pages/LoginPage'
import { OverviewPage } from '@/pages/OverviewPage'
import { SarprasPage } from '@/pages/SarprasPage'
import { SdmPage } from '@/pages/SdmPage'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <Loader2 className="size-4 animate-spin" />
          Memverifikasi sesi...
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <AppShell>{children}</AppShell>
}

function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-4 animate-spin" />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FilterProvider>
          <BiDataProvider>
            <Routes>
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <OverviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/akademik"
                element={
                  <ProtectedRoute>
                    <AkademikPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/sdm"
                element={
                  <ProtectedRoute>
                    <SdmPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/sarpras"
                element={
                  <ProtectedRoute>
                    <SarprasPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/kualitas-data"
                element={
                  <ProtectedRoute>
                    <DataQualityPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BiDataProvider>
        </FilterProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
