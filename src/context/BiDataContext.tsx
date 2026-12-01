import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { fetchBiDataset } from '@/api/bi'
import { useAuth } from '@/context/AuthContext'
import { useFilters } from '@/context/FilterContext'
import type {
  Bangunan,
  BiDataset,
  Karyawan,
  Kelas,
  MataPelajaran,
  Ruang,
  Siswa,
} from '@/types/mdm'

interface BiDataContextValue {
  dataset: BiDataset | null
  isLoading: boolean
  error: string | null
  refresh: () => Promise<void>
  filteredSiswa: Siswa[]
  filteredKaryawan: Karyawan[]
  filteredKelas: Kelas[]
  filteredBangunan: Bangunan[]
  filteredRuang: Ruang[]
  filteredMataPelajaran: MataPelajaran[]
  angkatanOptions: string[]
}

const BiDataContext = createContext<BiDataContextValue | null>(null)

export function BiDataProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const { unitId, tahunAjaranId, angkatan } = useFilters()

  const [dataset, setDataset] = useState<BiDataset | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await fetchBiDataset()
      setDataset(data)
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal mengambil data analitik dari server MDM.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (isAuthenticated) {
      void refresh()
    } else {
      setDataset(null)
    }
  }, [isAuthenticated, refresh])

  const selectedUnitNum = unitId === 'all' ? null : Number(unitId)
  const selectedTaNum = tahunAjaranId === 'all' ? null : Number(tahunAjaranId)

  const filteredSiswa = useMemo(() => {
    if (!dataset) return []
    return dataset.siswa.filter((s) => {
      if (selectedUnitNum !== null && s.unit_id !== selectedUnitNum) return false
      if (angkatan !== 'all' && String(s.angkatan ?? '') !== angkatan) return false
      return true
    })
  }, [dataset, selectedUnitNum, angkatan])

  const filteredKaryawan = useMemo(() => {
    if (!dataset) return []
    return dataset.karyawan.filter((k) =>
      selectedUnitNum !== null ? k.unit_id === selectedUnitNum : true
    )
  }, [dataset, selectedUnitNum])

  const filteredKelas = useMemo(() => {
    if (!dataset) return []
    return dataset.kelas.filter((k) => {
      if (selectedUnitNum !== null && k.unit_id !== selectedUnitNum) return false
      if (selectedTaNum !== null && k.tahun_ajaran_id !== selectedTaNum)
        return false
      return true
    })
  }, [dataset, selectedUnitNum, selectedTaNum])

  const filteredBangunan = useMemo(() => {
    if (!dataset) return []
    return dataset.bangunan.filter((b) =>
      selectedUnitNum !== null ? b.unit_id === selectedUnitNum : true
    )
  }, [dataset, selectedUnitNum])

  const filteredRuang = useMemo(() => {
    if (!dataset) return []
    if (selectedUnitNum === null) return dataset.ruang
    const allowedBangunanIds = new Set(filteredBangunan.map((b) => b.id))
    return dataset.ruang.filter(
      (r) =>
        allowedBangunanIds.has(r.bangunan_id) ||
        r.bangunan?.unit_id === selectedUnitNum
    )
  }, [dataset, selectedUnitNum, filteredBangunan])

  const filteredMataPelajaran = useMemo(() => {
    if (!dataset) return []
    return dataset.mataPelajaran.filter((m) =>
      selectedUnitNum !== null ? m.unit_id === selectedUnitNum : true
    )
  }, [dataset, selectedUnitNum])

  const angkatanOptions = useMemo(() => {
    if (!dataset) return []
    const set = new Set<string>()
    for (const s of dataset.siswa) {
      if (s.angkatan !== null && s.angkatan !== undefined && s.angkatan !== '') {
        set.add(String(s.angkatan))
      }
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a))
  }, [dataset])

  return (
    <BiDataContext.Provider
      value={{
        dataset,
        isLoading,
        error,
        refresh,
        filteredSiswa,
        filteredKaryawan,
        filteredKelas,
        filteredBangunan,
        filteredRuang,
        filteredMataPelajaran,
        angkatanOptions,
      }}
    >
      {children}
    </BiDataContext.Provider>
  )
}

export function useBiData(): BiDataContextValue {
  const context = useContext(BiDataContext)
  if (!context) {
    throw new Error('useBiData must be used within a BiDataProvider')
  }
  return context
}
