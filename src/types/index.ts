// User & Auth types
export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  tenantId: string;
  tenantName?: string;
  avatar?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  tenantSlug: string;
  tenantName: string;
  name: string;
  email: string;
  password: string;
}

// Jamaah types
export type JenisIbadah = 'UMROH' | 'HAJI';
export type JamaahStatus = 'DAFTAR' | 'DP' | 'LUNAS' | 'DOKUMEN_LENGKAP' | 'BERANGKAT' | 'SELESAI' | 'BATAL';
export type JenisKelamin = 'L' | 'P';

export interface Jamaah {
  id: string;
  nama: string;
  nik: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: JenisKelamin;
  noHp: string;
  alamat: string;
  pekerjaan: string;
  jenisIbadah: JenisIbadah;
  status: JamaahStatus;
  foto?: string;
  paketId?: string;
  paketNama?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JamaahCreateRequest {
  nama: string;
  nik: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: JenisKelamin;
  noHp: string;
  alamat: string;
  pekerjaan: string;
  jenisIbadah: JenisIbadah;
}

// Paket types
export type PaketStatus = 'AKTIF' | 'NONAKTIF' | 'PENUH';
export type PaketTipe = 'UMROH' | 'HAJI';

export interface Paket {
  id: string;
  nama: string;
  tipe: PaketTipe;
  tahun: number;
  bulan: number;
  kuota: number;
  hargaDasar: number;
  hargaDP: number;
  tanggalBerangkat?: string;
  tanggalPulang?: string;
  fasilitas?: string[];
  status: PaketStatus;
  jumlahJamaah?: number;
  createdAt: string;
  updatedAt: string;
}

// Pembayaran types
export type PembayaranStatus = 'MENUNGGU' | 'DITERIMA' | 'DITOLAK';
export type MetodePembayaran = 'TRANSFER' | 'TUNAI' | 'LAINNYA';

export interface Pembayaran {
  id: string;
  jamaahId: string;
  Jamaah?: { nama: string; nik: string };
  paketId: string;
  Paket?: { nama: string };
  jumlah: number;
  metode: MetodePembayaran;
  status: PembayaranStatus;
  buktiTransfer?: string;
  keterangan?: string;
  alasanTolak?: string;
  createdAt: string;
  updatedAt: string;
}

// Dashboard types
export interface Statistik {
  totalJamaah: number;
  paketAktif: number;
  pembayaranPending: number;
  totalPendapatan: number;
}

export interface GrafikData {
  bulan: string;
  jumlah: number;
  pendapatan: number;
}

export interface Notifikasi {
  id: string;
  judul: string;
  pesan: string;
  isBaca: boolean;
  createdAt: string;
}

// Pengaturan types
export interface TenantSettings {
  nama: string;
  logo?: string;
  alamat?: string;
  noHp?: string;
  email?: string;
}

export interface UserManagement {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export interface Role {
  id: string;
  name: string;
  permissions: { module: string; action: string }[];
}

// API Response types
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  statusCode: number;
}
