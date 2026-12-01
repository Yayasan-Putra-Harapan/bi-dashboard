import { apiClient } from './client'
import type {
  Bangunan,
  BiDataset,
  DataQualityReport,
  Karyawan,
  Kelas,
  MataPelajaran,
  PaginatedResponse,
  Ruang,
  Siswa,
  TahunAjaran,
  Unit,
  Vendor,
} from '@/types/mdm'

const DEFAULT_PER_PAGE = 500

async function fetchAllPages<T>(endpoint: string): Promise<T[]> {
  const firstResponse = await apiClient.get<PaginatedResponse<T>>(endpoint, {
    params: { per_page: DEFAULT_PER_PAGE, page: 1 },
  })

  const items = [...(firstResponse.data.data ?? [])]
  const lastPage = firstResponse.data.meta?.last_page ?? 1

  if (lastPage <= 1) {
    return items
  }

  const remainingPages = Array.from(
    { length: lastPage - 1 },
    (_, idx) => idx + 2
  )

  const responses = await Promise.all(
    remainingPages.map((page) =>
      apiClient.get<PaginatedResponse<T>>(endpoint, {
        params: { per_page: DEFAULT_PER_PAGE, page },
      })
    )
  )

  for (const res of responses) {
    if (Array.isArray(res.data.data)) {
      items.push(...res.data.data)
    }
  }

  return items
}

async function fetchDataQuality(): Promise<DataQualityReport | null> {
  try {
    const response = await apiClient.get<{
      status: string
      data: DataQualityReport
    }>('/data-quality')
    return response.data.data
  } catch {
    return null
  }
}

export async function fetchBiDataset(): Promise<BiDataset> {
  const start = performance.now()

  const [
    units,
    tahunAjaran,
    siswa,
    karyawan,
    kelas,
    bangunan,
    ruang,
    mataPelajaran,
    vendor,
    dataQuality,
  ] = await Promise.all([
    fetchAllPages<Unit>('/units'),
    fetchAllPages<TahunAjaran>('/tahun-ajaran'),
    fetchAllPages<Siswa>('/siswa'),
    fetchAllPages<Karyawan>('/karyawan'),
    fetchAllPages<Kelas>('/kelas'),
    fetchAllPages<Bangunan>('/bangunan'),
    fetchAllPages<Ruang>('/ruang'),
    fetchAllPages<MataPelajaran>('/mata-pelajaran'),
    fetchAllPages<Vendor>('/vendor'),
    fetchDataQuality(),
  ])

  const latencyMs = Math.round(performance.now() - start)

  return {
    units,
    tahunAjaran,
    siswa,
    karyawan,
    kelas,
    bangunan,
    ruang,
    mataPelajaran,
    vendor,
    dataQuality,
    fetchedAt: new Date().toISOString(),
    latencyMs,
  }
}
