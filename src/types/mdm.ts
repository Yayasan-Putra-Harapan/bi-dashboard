export interface PaginatedMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta?: PaginatedMeta
}

export interface Unit {
  id: number
  kode_unit: string
  nama_unit: string
  jenjang: 'PG' | 'TK' | 'SD' | 'SMP' | 'SMA' | 'BOARDING' | string
  alamat?: string | null
  telepon?: string | null
  email?: string | null
  kepala_sekolah?: string | null
  is_aktif: boolean
  total_siswa?: number
  total_karyawan?: number
}

export interface TahunAjaran {
  id: number
  kode: string
  nama: string
  semester: string
  tanggal_mulai?: string | null
  tanggal_selesai?: string | null
  is_aktif: boolean
  total_kelas?: number
}

export interface Siswa {
  id: number
  nisn: string
  nis?: string | null
  nik?: string | null
  nama_lengkap: string
  nama_panggilan?: string | null
  jenis_kelamin: 'L' | 'P' | string
  tempat_lahir?: string | null
  tanggal_lahir?: string | null
  agama?: string | null
  unit_id: number
  unit?: Unit
  orang_tua_id?: number | null
  alamat?: string | null
  angkatan?: string | number | null
  status: string
}

export interface Karyawan {
  id: number
  nip?: string | null
  nuptk?: string | null
  nik: string
  nama: string
  jenis_kelamin: 'L' | 'P' | string
  tanggal_lahir?: string | null
  unit_id: number
  unit?: Unit
  role: string
  status_kepegawaian?: string | null
  telepon?: string | null
  email?: string | null
  pendidikan_terakhir?: string | null
  tanggal_masuk?: string | null
  is_aktif: boolean
}

export interface Kelas {
  id: number
  kode_kelas: string
  nama_kelas: string
  tingkat: string | number
  unit_id: number
  unit?: Unit
  tahun_ajaran_id: number
  tahun_ajaran?: TahunAjaran
  wali_kelas_id?: number | null
  wali_kelas?: Karyawan
  kapasitas: number
}

export interface Bangunan {
  id: number
  kode_bangunan: string
  nama_bangunan: string
  unit_id: number
  unit?: Unit
  jumlah_lantai: number
  luas?: number | null
  kondisi: string
  keterangan?: string | null
  total_ruang?: number
}

export interface Ruang {
  id: number
  kode_ruang: string
  nama_ruang: string
  bangunan_id: number
  bangunan?: Bangunan
  lantai: number
  fungsi: string
  kapasitas: number
  kondisi: string
  keterangan?: string | null
}

export interface MataPelajaran {
  id: number
  kode_mapel: string
  nama_mapel: string
  unit_id: number
  unit?: Unit
  kelompok: string
  beban_jam: number
  keterangan?: string | null
}

export interface Vendor {
  id: number
  kode_vendor: string
  nama_vendor: string
  kategori: string
  nama_kontak?: string | null
  telepon?: string | null
  email?: string | null
  alamat?: string | null
  status: string
}

export interface DataQualityReport {
  completeness: {
    score: number
    total_records?: number
    complete_records?: number
    siswa_percentage?: number
    karyawan_percentage?: number
  }
  uniqueness: {
    score: number
    duplicates_found?: number
    duplicate_nisn?: number
    duplicate_nik?: number
  }
  consistency: {
    score: number
    orphaned_records?: number
    orphaned_unit_siswa?: number
    orphaned_ortu_siswa?: number
    orphaned_unit_karyawan?: number
  }
  validity: {
    score: number
    valid_records?: number
    invalid_records?: number
  }
  accuracy: {
    score: number
    accurate_records?: number
    inaccurate_records?: number
  }
  summary: number
}

export interface AuthUser {
  id: number
  name: string
  username?: string
  email: string
  role?: string
  unit_id?: number | null
  unit?: Unit | null
  is_aktif: boolean
}

export interface BiDataset {
  units: Unit[]
  tahunAjaran: TahunAjaran[]
  siswa: Siswa[]
  karyawan: Karyawan[]
  kelas: Kelas[]
  bangunan: Bangunan[]
  ruang: Ruang[]
  mataPelajaran: MataPelajaran[]
  vendor: Vendor[]
  dataQuality: DataQualityReport | null
  fetchedAt: string
  latencyMs: number
}
