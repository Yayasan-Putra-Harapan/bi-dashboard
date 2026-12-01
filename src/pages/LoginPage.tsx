import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart3, Loader2, Lock, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/AuthContext'
import { API_BASE_URL } from '@/api/client'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [loginInput, setLoginInput] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await login(loginInput.trim(), password)
      navigate('/', { replace: true })
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { message?: string } }
        message?: string
      }
      setError(
        axiosErr.response?.data?.message ||
          axiosErr.message ||
          'Gagal masuk. Periksa kembali kredensial atau koneksi ke server MDM.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-muted/30 flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="bg-primary text-primary-foreground flex size-12 items-center justify-center rounded-xl shadow-sm">
            <BarChart3 className="size-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Business Intelligence Dashboard
          </h1>
          <p className="text-muted-foreground text-sm">
            Yayasan Pendidikan Putra Harapan Purwokerto
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Masuk ke Dasbor Eksekutif</CardTitle>
            <CardDescription>
              Gunakan akun Master Data Management (MDM) Anda untuk mengakses
              analitik terpadu lintas satuan pendidikan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error ? (
                <div className="border-destructive/40 bg-destructive/10 text-destructive rounded-lg border px-3 py-2.5 text-sm">
                  {error}
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="login">Email atau Username</Label>
                <div className="relative">
                  <User className="text-muted-foreground absolute top-2.5 left-3 size-4" />
                  <Input
                    id="login"
                    type="text"
                    placeholder="admin@putraharapan.my.id"
                    className="pl-9"
                    value={loginInput}
                    onChange={(e) => setLoginInput(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Kata Sandi</Label>
                <div className="relative">
                  <Lock className="text-muted-foreground absolute top-2.5 left-3 size-4" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-9"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Memverifikasi...
                  </>
                ) : (
                  'Masuk ke Dasbor'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-muted-foreground text-center text-xs">
          Terhubung ke API Gateway:{' '}
          <span className="font-mono">{API_BASE_URL}</span>
        </p>
      </div>
    </div>
  )
}
