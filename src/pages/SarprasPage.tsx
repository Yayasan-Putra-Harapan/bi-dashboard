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
import { Building2, DoorOpen, PackageCheck, Truck } from 'lucide-react'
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

export function SarprasPage() {
  const { dataset, isLoading, filteredBangunan, filteredRuang } = useBiData()

  const totalKapasitasRuang = useMemo(
    () => filteredRuang.reduce((sum, r) => sum + (r.kapasitas || 0), 0),
    [filteredRuang]
  )

  const activeVendors = useMemo(
    () =>
      (dataset?.vendor ?? []).filter(
        (v) => v.status?.toLowerCase() === 'aktif'
      ).length,
    [dataset]
  )

  const kondisiRuangChart = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of filteredRuang) {
      const k = r.kondisi || 'Tidak Diketahui'
      map.set(k, (map.get(k) ?? 0) + 1)
    }
    return Array.from(map.entries()).map(([kondisi, jumlah]) => ({
      kondisi,
      jumlah,
    }))
  }, [filteredRuang])

  const fungsiRuangChart = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of filteredRuang) {
      const f = r.fungsi || 'Lainnya'
      map.set(f, (map.get(f) ?? 0) + 1)
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [filteredRuang])

  const vendorByKategori = useMemo(() => {
    const map = new Map<string, number>()
    for (const v of dataset?.vendor ?? []) {
      const cat = v.kategori || 'Umum'
      map.set(cat, (map.get(cat) ?? 0) + 1)
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [dataset])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          Analitik Sarana Prasarana & Mitra Vendor
        </h2>
        <p className="text-muted-foreground text-sm">
          Pemantauan kondisi aset bangunan, fungsi ruangan, kapasitas fisik, dan
          jaringan mitra pengadaan yayasan.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Bangunan"
          value={formatNumber(filteredBangunan.length)}
          description="Gedung fisik terdaftar"
          icon={Building2}
          isLoading={isLoading}
        />
        <KpiCard
          title="Total Ruangan"
          value={formatNumber(filteredRuang.length)}
          description="Kelas, lab, & kamar asrama"
          icon={DoorOpen}
          isLoading={isLoading}
        />
        <KpiCard
          title="Kapasitas Total Ruang"
          value={formatNumber(totalKapasitasRuang)}
          description="Daya tampung fisik gabungan"
          icon={PackageCheck}
          isLoading={isLoading}
        />
        <KpiCard
          title="Mitra Vendor Aktif"
          value={formatNumber(activeVendors)}
          description={`Dari ${formatNumber(dataset?.vendor.length ?? 0)} total vendor`}
          icon={Truck}
          isLoading={isLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Kondisi Fisik Ruangan</CardTitle>
            <CardDescription>
              Pemetaan kondisi ruangan untuk prioritas pemeliharaan.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={kondisiRuangChart}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="kondisi" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar
                    dataKey="jumlah"
                    name="Jumlah Ruang"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fungsi Ruangan</CardTitle>
            <CardDescription>
              Proporsi peruntukan ruang di lingkungan yayasan.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={fungsiRuangChart}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={82}
                    paddingAngle={4}
                    label
                  >
                    {fungsiRuangChart.map((_, idx) => (
                      <Cell
                        key={`fn-${idx}`}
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

        <Card>
          <CardHeader>
            <CardTitle>Kategori Mitra Vendor</CardTitle>
            <CardDescription>
              Sebaran penyedia logistik, sarpras, & katering.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={vendorByKategori}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={82}
                    paddingAngle={4}
                    label
                  >
                    {vendorByKategori.map((_, idx) => (
                      <Cell
                        key={`vnd-${idx}`}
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
          <CardTitle>Daftar Bangunan & Kondisi Aset</CardTitle>
          <CardDescription>
            Ringkasan gedung fisik per satuan pendidikan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Nama Bangunan</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead className="text-right">Lantai</TableHead>
                <TableHead>Kondisi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBangunan.slice(0, 15).map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-mono text-xs">
                    {b.kode_bangunan}
                  </TableCell>
                  <TableCell className="font-medium">
                    {b.nama_bangunan}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {b.unit?.jenjang ?? `Unit #${b.unit_id}`}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{b.jumlah_lantai}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        b.kondisi?.toLowerCase().includes('baik')
                          ? 'success'
                          : 'warning'
                      }
                    >
                      {b.kondisi}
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
