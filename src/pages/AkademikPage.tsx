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
import { BookOpen, CalendarDays, School, Users } from 'lucide-react'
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

export function AkademikPage() {
  const { dataset, isLoading, filteredKelas, filteredMataPelajaran } =
    useBiData()

  const totalKapasitas = useMemo(
    () => filteredKelas.reduce((sum, k) => sum + (k.kapasitas || 0), 0),
    [filteredKelas]
  )

  const avgKapasitas = useMemo(
    () =>
      filteredKelas.length > 0
        ? Math.round(totalKapasitas / filteredKelas.length)
        : 0,
    [totalKapasitas, filteredKelas.length]
  )

  const activeTa = useMemo(
    () => dataset?.tahunAjaran.find((t) => t.is_aktif),
    [dataset]
  )

  const kelasByUnit = useMemo(() => {
    if (!dataset) return []
    return dataset.units.map((u) => {
      const list = filteredKelas.filter((k) => k.unit_id === u.id)
      return {
        jenjang: u.jenjang,
        jumlah_kelas: list.length,
        kapasitas: list.reduce((s, k) => s + (k.kapasitas || 0), 0),
      }
    })
  }, [dataset, filteredKelas])

  const mapelByKelompok = useMemo(() => {
    const map = new Map<string, number>()
    for (const m of filteredMataPelajaran) {
      const key = m.kelompok || 'Umum'
      map.set(key, (map.get(key) ?? 0) + 1)
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [filteredMataPelajaran])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          Analitik Akademik & Rombongan Belajar
        </h2>
        <p className="text-muted-foreground text-sm">
          Distribusi rombongan belajar, daya tampung kelas, serta struktur
          kurikulum mata pelajaran.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Rombongan Belajar"
          value={formatNumber(filteredKelas.length)}
          description="Kelas terdaftar pada filter aktif"
          icon={School}
          isLoading={isLoading}
        />
        <KpiCard
          title="Total Daya Tampung"
          value={formatNumber(totalKapasitas)}
          description={`Rata-rata ${avgKapasitas} siswa/kelas`}
          icon={Users}
          isLoading={isLoading}
        />
        <KpiCard
          title="Katalog Mata Pelajaran"
          value={formatNumber(filteredMataPelajaran.length)}
          description="Total mapel lintas jenjang"
          icon={BookOpen}
          isLoading={isLoading}
        />
        <KpiCard
          title="Tahun Ajaran Aktif"
          value={activeTa ? activeTa.nama : '-'}
          description={
            activeTa ? `Semester ${activeTa.semester}` : 'Belum ditentukan'
          }
          icon={CalendarDays}
          isLoading={isLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Kapasitas & Jumlah Rombel per Jenjang</CardTitle>
            <CardDescription>
              Perbandingan ketersediaan rombel dan kapasitas kursi per unit.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={kelasByUnit}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="jenjang" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="kapasitas"
                    name="Kapasitas Kursi"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="jumlah_kelas"
                    name="Jumlah Rombel"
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
            <CardTitle>Kelompok Mata Pelajaran</CardTitle>
            <CardDescription>
              Komposisi kurikulum berdasarkan kelompok mata pelajaran.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mapelByKelompok}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={4}
                    label
                  >
                    {mapelByKelompok.map((_, idx) => (
                      <Cell
                        key={`mapel-${idx}`}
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

      <Card>
        <CardHeader>
          <CardTitle>Daftar Rombongan Belajar</CardTitle>
          <CardDescription>
            Menampilkan hingga 20 rombongan belajar sesuai filter aktif.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Nama Kelas</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Tingkat</TableHead>
                <TableHead>Wali Kelas</TableHead>
                <TableHead className="text-right">Kapasitas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredKelas.slice(0, 20).map((k) => (
                <TableRow key={k.id}>
                  <TableCell className="font-mono text-xs">
                    {k.kode_kelas}
                  </TableCell>
                  <TableCell className="font-medium">{k.nama_kelas}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {k.unit?.jenjang ?? `Unit #${k.unit_id}`}
                    </Badge>
                  </TableCell>
                  <TableCell>{k.tingkat}</TableCell>
                  <TableCell>{k.wali_kelas?.nama ?? '-'}</TableCell>
                  <TableCell className="text-right">
                    {formatNumber(k.kapasitas)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
