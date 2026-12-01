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
import {
  Building2,
  Download,
  GraduationCap,
  School,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react'
import { KpiCard } from '@/components/cards/KpiCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import { exportToCsv, formatNumber, formatPercent } from '@/utils/formatters'

const CHART_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

export function OverviewPage() {
  const {
    dataset,
    isLoading,
    filteredSiswa,
    filteredKaryawan,
    filteredKelas,
    filteredRuang,
    filteredBangunan,
  } = useBiData()

  const activeSiswaCount = useMemo(
    () =>
      filteredSiswa.filter(
        (s) => s.status?.toLowerCase() === 'aktif' || !s.status
      ).length,
    [filteredSiswa]
  )

  const pendidikCount = useMemo(
    () =>
      filteredKaryawan.filter((k) =>
        ['guru', 'pendidik', 'wali_kelas', 'kepala_sekolah'].some((r) =>
          k.role?.toLowerCase().includes(r)
        )
      ).length,
    [filteredKaryawan]
  )

  const teacherRatio = useMemo(() => {
    const divisor = pendidikCount > 0 ? pendidikCount : filteredKaryawan.length
    if (divisor === 0) return '0 : 0'
    return `1 : ${Math.round(filteredSiswa.length / divisor)}`
  }, [filteredSiswa.length, pendidikCount, filteredKaryawan.length])

  const totalKapasitasKelas = useMemo(
    () => filteredKelas.reduce((sum, k) => sum + (k.kapasitas || 0), 0),
    [filteredKelas]
  )

  const unitDistribution = useMemo(() => {
    if (!dataset) return []
    return dataset.units.map((unit) => {
      const siswaUnit = filteredSiswa.filter((s) => s.unit_id === unit.id).length
      const karyawanUnit = filteredKaryawan.filter(
        (k) => k.unit_id === unit.id
      ).length
      const kelasUnit = filteredKelas.filter((k) => k.unit_id === unit.id)
      const kapasitasUnit = kelasUnit.reduce(
        (sum, k) => sum + (k.kapasitas || 0),
        0
      )
      return {
        id: unit.id,
        jenjang: unit.jenjang,
        nama_unit: unit.nama_unit,
        siswa: siswaUnit,
        karyawan: karyawanUnit,
        kelas: kelasUnit.length,
        kapasitas: kapasitasUnit,
        okupansi:
          kapasitasUnit > 0
            ? Math.round((siswaUnit / kapasitasUnit) * 100)
            : 0,
      }
    })
  }, [dataset, filteredSiswa, filteredKaryawan, filteredKelas])

  const angkatanTrend = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of filteredSiswa) {
      const year = s.angkatan ? String(s.angkatan) : 'Tidak Diisi'
      map.set(year, (map.get(year) ?? 0) + 1)
    }
    return Array.from(map.entries())
      .map(([angkatan, jumlah]) => ({ angkatan, jumlah }))
      .sort((a, b) => a.angkatan.localeCompare(b.angkatan))
  }, [filteredSiswa])

  const genderDistribution = useMemo(() => {
    let laki = 0
    let perempuan = 0
    for (const s of filteredSiswa) {
      const jk = s.jenis_kelamin?.toUpperCase()
      if (jk === 'L' || jk === 'LAKI-LAKI') laki++
      else if (jk === 'P' || jk === 'PEREMPUAN') perempuan++
    }
    return [
      { name: 'Laki-laki', value: laki },
      { name: 'Perempuan', value: perempuan },
    ].filter((d) => d.value > 0)
  }, [filteredSiswa])

  const statusDistribution = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of filteredSiswa) {
      const status = s.status || 'Tidak Diketahui'
      map.set(status, (map.get(status) ?? 0) + 1)
    }
    return Array.from(map.entries()).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }))
  }, [filteredSiswa])

  const handleExportSummary = () => {
    exportToCsv(
      `ringkasan-yayasan-${new Date().toISOString().slice(0, 10)}.csv`,
      unitDistribution.map((u) => ({
        Jenjang: u.jenjang,
        'Nama Unit': u.nama_unit,
        'Jumlah Siswa': u.siswa,
        'Jumlah SDM': u.karyawan,
        'Jumlah Rombel': u.kelas,
        'Kapasitas Kursi': u.kapasitas,
        'Okupansi (%)': u.okupansi,
      }))
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Ringkasan Eksekutif Lintas Satuan Pendidikan
          </h2>
          <p className="text-muted-foreground text-sm">
            Pemantauan indikator kinerja utama (KPI) seluruh jenjang PG hingga
            SMA dan Boarding School.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportSummary}
          disabled={unitDistribution.length === 0}
        >
          <Download className="size-4" />
          Ekspor Ringkasan CSV
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          title="Total Peserta Didik"
          value={formatNumber(filteredSiswa.length)}
          description={`${formatNumber(activeSiswaCount)} berstatus aktif`}
          icon={GraduationCap}
          isLoading={isLoading}
        />
        <KpiCard
          title="Pendidik & Tendik"
          value={formatNumber(filteredKaryawan.length)}
          description={`${formatNumber(pendidikCount)} tenaga pendidik`}
          icon={Users}
          isLoading={isLoading}
        />
        <KpiCard
          title="Rasio Guru : Siswa"
          value={teacherRatio}
          description="Proporsi beban bimbingan"
          icon={TrendingUp}
          badgeText="Ideal"
          badgeVariant="secondary"
          isLoading={isLoading}
        />
        <KpiCard
          title="Rombongan Belajar"
          value={formatNumber(filteredKelas.length)}
          description={`Total kapasitas ${formatNumber(totalKapasitasKelas)} kursi`}
          icon={School}
          isLoading={isLoading}
        />
        <KpiCard
          title="Bangunan & Ruang"
          value={`${formatNumber(filteredBangunan.length)} / ${formatNumber(filteredRuang.length)}`}
          description="Gedung fisik & ruang aktif"
          icon={Building2}
          isLoading={isLoading}
        />
        <KpiCard
          title="Skor Kualitas MDM"
          value={
            dataset?.dataQuality
              ? formatPercent(dataset.dataQuality.summary)
              : 'N/A'
          }
          description="Standar 5 dimensi ISO/IEC 25012"
          icon={ShieldCheck}
          badgeText={
            dataset?.dataQuality && dataset.dataQuality.summary >= 90
              ? 'Optimal'
              : 'Perlu Audit'
          }
          badgeVariant={
            dataset?.dataQuality && dataset.dataQuality.summary >= 90
              ? 'success'
              : 'warning'
          }
          isLoading={isLoading}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Distribusi Siswa & SDM per Unit Pendidikan</CardTitle>
            <CardDescription>
              Perbandingan jumlah peserta didik, kapasitas rombel, dan tenaga
              kependidikan antar jenjang.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={unitDistribution}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="jenjang" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="siswa"
                    name="Siswa"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="kapasitas"
                    name="Kapasitas Kelas"
                    fill="var(--chart-2)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="karyawan"
                    name="SDM"
                    fill="var(--chart-3)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Tren Siswa per Angkatan</CardTitle>
            <CardDescription>
              Sebaran jumlah peserta didik berdasarkan tahun angkatan masuk.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={angkatanTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="angkatan" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar
                    dataKey="jumlah"
                    name="Jumlah Siswa"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Demografi Jenis Kelamin Siswa</CardTitle>
            <CardDescription>
              Proporsi peserta didik laki-laki dan perempuan.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={4}
                    label
                  >
                    {genderDistribution.map((_, idx) => (
                      <Cell
                        key={`gender-${idx}`}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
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

        <Card>
          <CardHeader>
            <CardTitle>Komposisi Status Peserta Didik</CardTitle>
            <CardDescription>
              Distribusi status keaktifan siswa pada data master.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={4}
                    label
                  >
                    {statusDistribution.map((_, idx) => (
                      <Cell
                        key={`status-${idx}`}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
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

      {/* Executive Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Ikhtisar Kinerja Operasional per Satuan Pendidikan</CardTitle>
          <CardDescription>
            Rekapitulasi kapasitas rombel dan rasio keterisian tiap unit untuk
            evaluasi manajerial yayasan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Jenjang</TableHead>
                <TableHead>Nama Unit Pendidikan</TableHead>
                <TableHead className="text-right">Siswa</TableHead>
                <TableHead className="text-right">SDM</TableHead>
                <TableHead className="text-right">Rombel</TableHead>
                <TableHead className="text-right">Kapasitas</TableHead>
                <TableHead className="text-right">Okupansi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {unitDistribution.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <Badge variant="outline">{u.jenjang}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">{u.nama_unit}</TableCell>
                  <TableCell className="text-right">
                    {formatNumber(u.siswa)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatNumber(u.karyawan)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatNumber(u.kelas)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatNumber(u.kapasitas)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant={
                        u.okupansi > 90
                          ? 'destructive'
                          : u.okupansi >= 60
                            ? 'success'
                            : 'secondary'
                      }
                    >
                      {u.okupansi}%
                    </Badge>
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
