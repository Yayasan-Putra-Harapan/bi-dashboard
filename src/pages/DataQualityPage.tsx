import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CheckCircle2,
  Fingerprint,
  GitCompare,
  ShieldCheck,
  Target,
} from 'lucide-react'
import { KpiCard } from '@/components/cards/KpiCard'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useBiData } from '@/context/BiDataContext'
import { formatPercent } from '@/utils/formatters'

export function DataQualityPage() {
  const { dataset, isLoading } = useBiData()
  const dq = dataset?.dataQuality

  const dimensionsData = useMemo(() => {
    if (!dq) return []
    return [
      {
        dimensi: 'Kelengkapan',
        code: 'Completeness',
        score: dq.completeness.score,
        detail: `${dq.completeness.complete_records ?? 0} dari ${dq.completeness.total_records ?? 0} record lengkap`,
      },
      {
        dimensi: 'Keunikan',
        code: 'Uniqueness',
        score: dq.uniqueness.score,
        detail: `${dq.uniqueness.duplicates_found ?? 0} duplikasi NISN/NIK`,
      },
      {
        dimensi: 'Konsistensi',
        code: 'Consistency',
        score: dq.consistency.score,
        detail: `${dq.consistency.orphaned_records ?? 0} relasi yatim (orphaned)`,
      },
      {
        dimensi: 'Keabsahan',
        code: 'Validity',
        score: dq.validity.score,
        detail: `${dq.validity.invalid_records ?? 0} format tidak valid`,
      },
      {
        dimensi: 'Akurasi',
        code: 'Accuracy',
        score: dq.accuracy.score,
        detail: `${dq.accuracy.inaccurate_records ?? 0} anomali usia jenjang`,
      },
    ]
  }, [dq])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Audit Kualitas Data Master (ISO/IEC 25012)
          </h2>
          <p className="text-muted-foreground text-sm">
            Evaluasi langsung 5 dimensi kualitas data dari endpoint{' '}
            <code className="bg-muted rounded px-1.5 py-0.5 text-xs">
              /api/v1/data-quality
            </code>{' '}
            Master Data Management.
          </p>
        </div>
        {dq ? (
          <Badge
            variant={dq.summary >= 90 ? 'success' : 'warning'}
            className="px-3 py-1 text-sm"
          >
            Skor Keseluruhan: {formatPercent(dq.summary)}
          </Badge>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          title="Kelengkapan"
          value={dq ? formatPercent(dq.completeness.score) : '-'}
          description="Atribut wajib terisi"
          icon={CheckCircle2}
          isLoading={isLoading}
        />
        <KpiCard
          title="Keunikan"
          value={dq ? formatPercent(dq.uniqueness.score) : '-'}
          description="Bebas duplikasi NISN/NIK"
          icon={Fingerprint}
          isLoading={isLoading}
        />
        <KpiCard
          title="Konsistensi"
          value={dq ? formatPercent(dq.consistency.score) : '-'}
          description="Integritas foreign key"
          icon={GitCompare}
          isLoading={isLoading}
        />
        <KpiCard
          title="Keabsahan"
          value={dq ? formatPercent(dq.validity.score) : '-'}
          description="Kesesuaian pola format"
          icon={ShieldCheck}
          isLoading={isLoading}
        />
        <KpiCard
          title="Akurasi"
          value={dq ? formatPercent(dq.accuracy.score) : '-'}
          description="Kewajaran logika usia"
          icon={Target}
          isLoading={isLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profil Radar 5 Dimensi Kualitas Data</CardTitle>
            <CardDescription>
              Visualisasi keseimbangan mutu data acuan tunggal (Single Source of
              Truth).
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : dq ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={dimensionsData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="dimensi" fontSize={12} />
                  <PolarRadiusAxis domain={[0, 100]} fontSize={10} />
                  <Radar
                    name="Skor Kualitas (%)"
                    dataKey="score"
                    stroke="var(--chart-1)"
                    fill="var(--chart-1)"
                    fillOpacity={0.35}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
                Data audit kualitas belum tersedia.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Perbandingan Skor per Dimensi</CardTitle>
            <CardDescription>
              Persentase kepatuhan data terhadap standar validasi MDM.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : dq ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dimensionsData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="dimensi" fontSize={12} />
                  <YAxis domain={[0, 100]} fontSize={12} />
                  <Tooltip />
                  <Bar
                    dataKey="score"
                    name="Skor (%)"
                    fill="var(--chart-2)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
                Data audit kualitas belum tersedia.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Rincian Indikator & Temuan Anomali</CardTitle>
          <CardDescription>
            Detail hasil evaluasi otomatis dari DataQualityEvaluatorService MDM.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {dimensionsData.map((item) => (
            <div key={item.code} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium">{item.dimensi}</span>{' '}
                  <span className="text-muted-foreground text-xs">
                    ({item.code}) — {item.detail}
                  </span>
                </div>
                <span className="font-semibold">
                  {formatPercent(item.score)}
                </span>
              </div>
              <Progress value={item.score} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
