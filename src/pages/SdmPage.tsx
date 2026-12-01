import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Award, Briefcase, UserCheck, Users } from 'lucide-react'
import { KpiCard } from '@/components/cards/KpiCard'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useBiData } from '@/context/BiDataContext'
import { formatNumber } from '@/utils/formatters'

const COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

export function SdmPage() {
  const { dataset, isLoading, filteredKaryawan, filteredSiswa } = useBiData()

  const activeKaryawan = useMemo(
    () => filteredKaryawan.filter((k) => k.is_aktif).length,
    [filteredKaryawan]
  )

  const isPendidik = (role?: string) =>
    ['guru', 'pendidik', 'wali_kelas', 'kepala_sekolah'].some((r) =>
      role?.toLowerCase().includes(r)
    )

  const pendidikCount = useMemo(
    () => filteredKaryawan.filter((k) => isPendidik(k.role)).length,
    [filteredKaryawan]
  )

  const tendikCount = filteredKaryawan.length - pendidikCount

  const sdmByUnit = useMemo(() => {
    if (!dataset) return []
    return dataset.units.map((u) => {
      const staff = filteredKaryawan.filter((k) => k.unit_id === u.id)
      const guru = staff.filter((k) => isPendidik(k.role)).length
      const tendik = staff.length - guru
      const siswa = filteredSiswa.filter((s) => s.unit_id === u.id).length
      return {
        jenjang: u.jenjang,
        nama_unit: u.nama_unit,
        pendidik: guru,
        tendik,
        total: staff.length,
        rasio: guru > 0 ? Number((siswa / guru).toFixed(1)) : 0,
      }
    })
  }, [dataset, filteredKaryawan, filteredSiswa])

  const statusKepegawaian = useMemo(() => {
    const map = new Map<string, number>()
    for (const k of filteredKaryawan) {
      const status = k.status_kepegawaian || 'Lainnya'
      map.set(status, (map.get(status) ?? 0) + 1)
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [filteredKaryawan])

  const pendidikanDistribution = useMemo(() => {
    const map = new Map<string, number>()
    for (const k of filteredKaryawan) {
      const edu = k.pendidikan_terakhir || 'Tidak Diisi'
      map.set(edu, (map.get(edu) ?? 0) + 1)
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [filteredKaryawan])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          Analitik SDM & Kepegawaian
        </h2>
        <p className="text-muted-foreground text-sm">
          Komposisi tenaga pendidik, tenaga kependidikan, kualifikasi
          pendidikan, serta rasio bimbingan siswa.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total SDM Terdaftar"
          value={formatNumber(filteredKaryawan.length)}
          description={`${formatNumber(activeKaryawan)} berstatus aktif`}
          icon={Users}
          isLoading={isLoading}
        />
        <KpiCard
          title="Tenaga Pendidik (Guru)"
          value={formatNumber(pendidikCount)}
          description="Mengajar & wali kelas"
          icon={UserCheck}
          isLoading={isLoading}
        />
        <KpiCard
          title="Tenaga Kependidikan"
          value={formatNumber(tendikCount)}
          description="Administrasi, IT, & penunjang"
          icon={Briefcase}
          isLoading={isLoading}
        />
        <KpiCard
          title="Rata-rata Rasio Siswa/Guru"
          value={
            pendidikCount > 0
              ? `1 : ${Math.round(filteredSiswa.length / pendidikCount)}`
              : '-'
          }
          description="Seluruh jenjang pada filter aktif"
          icon={Award}
          isLoading={isLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Sebaran Pendidik & Tendik per Unit</CardTitle>
            <CardDescription>
              Perbandingan jumlah guru dan tenaga kependidikan di setiap
              satuan pendidikan.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sdmByUnit}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="jenjang" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="pendidik"
                    name="Pendidik"
                    stackId="a"
                    fill="var(--chart-1)"
                  />
                  <Bar
                    dataKey="tendik"
                    name="Tendik"
                    stackId="a"
                    fill="var(--chart-2)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Status Kepegawaian</CardTitle>
            <CardDescription>
              Distribusi ikatan kerja karyawan yayasan.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusKepegawaian}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={4}
                    label
                  >
                    {statusKepegawaian.map((_, idx) => (
                      <Cell
                        key={`stat-${idx}`}
                        fill={COLORS[idx % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Kualifikasi Pendidikan Terakhir</CardTitle>
            <CardDescription>
              Sebaran jenjang pendidikan terakhir SDM.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pendidikanDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={90}
                    fontSize={12}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="value"
                    name="Jumlah SDM"
                    fill="var(--chart-3)"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rasio Bimbingan Siswa per Unit</CardTitle>
            <CardDescription>
              Evaluasi kecukupan rasio tenaga pendidik terhadap peserta didik.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Jenjang</TableHead>
                  <TableHead className="text-right">Pendidik</TableHead>
                  <TableHead className="text-right">Tendik</TableHead>
                  <TableHead className="text-right">Rasio Siswa:Guru</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sdmByUnit.map((row) => (
                  <TableRow key={row.jenjang}>
                    <TableCell>
                      <Badge variant="outline">{row.jenjang}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(row.pendidik)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(row.tendik)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant={row.rasio > 25 ? 'warning' : 'secondary'}
                      >
                        1 : {row.rasio}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
