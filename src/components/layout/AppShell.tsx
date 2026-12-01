import { useState, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  Building2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Users,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { GlobalFilterBar } from '@/components/layout/GlobalFilterBar'
import { useAuth } from '@/context/AuthContext'
import { useBiData } from '@/context/BiDataContext'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { to: '/', label: 'Ringkasan Eksekutif', icon: LayoutDashboard, end: true },
  { to: '/akademik', label: 'Akademik & Rombel', icon: GraduationCap, end: false },
  { to: '/sdm', label: 'SDM & Kepegawaian', icon: Users, end: false },
  { to: '/sarpras', label: 'Sarpras & Vendor', icon: Building2, end: false },
  { to: '/kualitas-data', label: 'Kualitas Data MDM', icon: ShieldCheck, end: false },
]

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const { error, refresh } = useBiData()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark')
  )

  const toggleTheme = () => {
    const next = !isDark
    document.documentElement.classList.toggle('dark', next)
    setIsDark(next)
  }

  return (
    <div className="bg-background text-foreground flex min-h-screen">
      {/* Sidebar Desktop */}
      <aside className="bg-sidebar border-sidebar-border fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r lg:flex">
        <div className="border-sidebar-border flex h-16 shrink-0 items-center gap-2.5 border-b px-5">
          <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg">
            <BarChart3 className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Putra Harapan BI</p>
            <p className="text-muted-foreground truncate text-[11px]">
              Executive Analytics
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground'
                )
              }
            >
              <item.icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-sidebar-border space-y-3 border-t p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.name}</p>
              <p className="text-muted-foreground truncate text-xs">
                {user?.email}
              </p>
            </div>
            {user?.role ? (
              <Badge variant="secondary" className="shrink-0 capitalize">
                {user.role}
              </Badge>
            ) : null}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start"
            onClick={() => void logout()}
          >
            <LogOut className="size-4" />
            Keluar
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="bg-sidebar border-sidebar-border relative z-10 flex w-64 flex-col border-r">
            <div className="border-sidebar-border flex h-16 items-center justify-between border-b px-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="size-4" />
                <span className="text-sm font-semibold">Putra Harapan BI</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground'
                    )
                  }
                >
                  <item.icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="border-sidebar-border border-t p-4">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => void logout()}
              >
                <LogOut className="size-4" />
                Keluar
              </Button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-30 flex h-16 items-center justify-between border-b px-4 backdrop-blur lg:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="size-5" />
            </Button>
            <div>
              <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                Business Intelligence Dashboard
              </h1>
              <p className="text-muted-foreground hidden text-xs sm:block">
                Yayasan Pendidikan Putra Harapan Purwokerto — Single Source of
                Truth Analytics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className="hidden sm:inline-flex">
              Read-Only Executive Mode
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {isDark ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 lg:p-6">
          <GlobalFilterBar />

          {error ? (
            <div className="border-destructive/40 bg-destructive/10 text-destructive flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm">
              <div>
                <p className="font-semibold">Gagal Memuat Data dari API MDM</p>
                <p className="text-xs opacity-90">{error}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refresh()}
              >
                Coba Lagi
              </Button>
            </div>
          ) : null}

          {children}
        </main>
      </div>
    </div>
  )
}
