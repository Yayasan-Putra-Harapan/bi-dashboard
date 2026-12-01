import { Filter, RefreshCw, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useBiData } from '@/context/BiDataContext'
import { useFilters } from '@/context/FilterContext'

export function GlobalFilterBar() {
  const { dataset, isLoading, refresh, angkatanOptions } = useBiData()
  const {
    unitId,
    tahunAjaranId,
    angkatan,
    setUnitId,
    setTahunAjaranId,
    setAngkatan,
    resetFilters,
  } = useFilters()

  const hasActiveFilter =
    unitId !== 'all' || tahunAjaranId !== 'all' || angkatan !== 'all'

  return (
    <div className="bg-card flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 shadow-xs">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="text-muted-foreground flex items-center gap-1.5 px-1 text-xs font-medium">
          <Filter className="size-3.5" />
          <span>Filter Analitik:</span>
        </div>

        <Select value={unitId} onValueChange={setUnitId}>
          <SelectTrigger size="sm" className="w-[190px]">
            <SelectValue placeholder="Semua Unit Pendidikan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Unit (6 Jenjang)</SelectItem>
            {dataset?.units.map((u) => (
              <SelectItem key={u.id} value={String(u.id)}>
                {u.jenjang} — {u.nama_unit}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={tahunAjaranId} onValueChange={setTahunAjaranId}>
          <SelectTrigger size="sm" className="w-[180px]">
            <SelectValue placeholder="Semua Tahun Ajaran" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Tahun Ajaran</SelectItem>
            {dataset?.tahunAjaran.map((ta) => (
              <SelectItem key={ta.id} value={String(ta.id)}>
                {ta.nama} ({ta.semester})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={angkatan} onValueChange={setAngkatan}>
          <SelectTrigger size="sm" className="w-[150px]">
            <SelectValue placeholder="Semua Angkatan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Angkatan</SelectItem>
            {angkatanOptions.map((year) => (
              <SelectItem key={year} value={year}>
                Angkatan {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilter ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="text-muted-foreground h-8 px-2 text-xs"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        {dataset ? (
          <Badge variant="outline" className="text-muted-foreground font-normal">
            Sinkron API: {dataset.latencyMs} ms
          </Badge>
        ) : null}
        <Button
          variant="outline"
          size="sm"
          onClick={() => void refresh()}
          disabled={isLoading}
        >
          <RefreshCw className={`size-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </Button>
      </div>
    </div>
  )
}
