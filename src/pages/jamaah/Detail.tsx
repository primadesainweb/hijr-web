import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Edit, FileText, CreditCard } from 'lucide-react';
import api from '../../lib/api';
import type { Jamaah, Pembayaran } from '../../types';
import clsx from 'clsx';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DAFTAR: { label: 'Daftar', color: 'bg-blue-100 text-blue-700' },
  DP: { label: 'DP', color: 'bg-yellow-100 text-yellow-700' },
  LUNAS: { label: 'Lunas', color: 'bg-green-100 text-green-700' },
  DOKUMEN_LENGKAP: { label: 'Dokumen Lengkap', color: 'bg-teal-100 text-teal-700' },
  BERANGKAT: { label: 'Berangkat', color: 'bg-purple-100 text-purple-700' },
  SELESAI: { label: 'Selesai', color: 'bg-gray-100 text-gray-700' },
  BATAL: { label: 'Batal', color: 'bg-red-100 text-red-700' },
};

async function fetchJamaah(id: string): Promise<Jamaah> {
  const { data } = await api.get(`/jamaah/${id}`);
  return data;
}

async function fetchPembayaran(jamaahId: string): Promise<Pembayaran[]> {
  const { data } = await api.get('/pembayaran', {
    params: { JamaahId: jamaahId },
  });
  return data.data || [];
}

type Tab = 'data' | 'pembayaran' | 'dokumen';

export default function JamaahDetail() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<Tab>('data');

  const { data: jamaaah, isLoading } = useQuery<Jamaah>({
    queryKey: ['jamaah', id],
    queryFn: () => fetchJamaah(id!),
    enabled: !!id,
  });

  const { data: pembayaran } = useQuery<Pembayaran[]>({
    queryKey: ['pembayaran', id],
    queryFn: () => fetchPembayaran(id!),
    enabled: !!id && activeTab === 'pembayaran',
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="h-64 bg-gray-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!jamaaah) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Data jamaah tidak ditemukan</p>
        <Link to="/jamaah" className="text-primary mt-2 inline-block">
          Kembali ke daftar
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/jamaah"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-dark">{jamaaah.nama}</h2>
          <p className="text-gray-500 text-sm">Detail data jamaah</p>
        </div>
        <Link
          to={`/jamaah/${id}/edit`}
          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Edit size={18} />
          Edit
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {(['data', 'pembayaran', 'dokumen'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={clsx(
              'px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors',
              activeTab === tab
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
          >
            {tab === 'data' && 'Data Diri'}
            {tab === 'pembayaran' && 'Pembayaran'}
            {tab === 'dokumen' && 'Dokumen'}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'data' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-primary text-2xl font-bold">
                {jamaaah.nama.charAt(0)}
              </span>
            </div>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">NIK</p>
                <p className="font-medium text-dark">{jamaaah.nik}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">No. HP</p>
                <p className="font-medium text-dark">{jamaaah.noHp}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Tempat, Tanggal Lahir</p>
                <p className="font-medium text-dark">
                  {jamaaah.tempatLahir}, {new Date(jamaaah.tanggalLahir).toLocaleDateString('id-ID')}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Jenis Kelamin</p>
                <p className="font-medium text-dark">
                  {jamaaah.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Alamat</p>
                <p className="font-medium text-dark">{jamaaah.alamat}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Pekerjaan</p>
                <p className="font-medium text-dark">{jamaaah.pekerjaan}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Jenis Ibadah</p>
                <span
                  className={clsx(
                    'inline-block px-2 py-1 rounded text-xs font-medium',
                    jamaaah.jenisIbadah === 'UMROH'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-gold/10 text-gold'
                  )}
                >
                  {jamaaah.jenisIbadah}
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <span
                  className={clsx(
                    'inline-block px-2 py-1 rounded text-xs font-medium',
                    STATUS_LABELS[jamaaah.status]?.color
                  )}
                >
                  {STATUS_LABELS[jamaaah.status]?.label}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'pembayaran' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                    Tanggal
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                    Jumlah
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                    Metode
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pembayaran?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      Belum ada pembayaran
                    </td>
                  </tr>
                ) : (
                  pembayaran?.map((bayar) => (
                    <tr key={bayar.id}>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(bayar.createdAt).toLocaleDateString('id-ID')}
                      </td>
                      <td className="px-4 py-3 font-medium text-dark">
                        {new Intl.NumberFormat('id-ID', {
                          style: 'currency',
                          currency: 'IDR',
                          minimumFractionDigits: 0,
                        }).format(bayar.jumlah)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {bayar.metode}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={clsx(
                            'px-2 py-1 rounded text-xs font-medium',
                            bayar.status === 'DITERIMA'
                              ? 'bg-green-100 text-green-700'
                              : bayar.status === 'DITOLAK'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                          )}
                        >
                          {bayar.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Link
            to={`/pembayaran/baru?jamaahId=${id}`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
          >
            <CreditCard size={18} />
            Tambah Pembayaran
          </Link>
        </div>
      )}

      {activeTab === 'dokumen' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
          <FileText size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Dokumen akan segera tersedia</p>
        </div>
      )}
    </div>
  );
}
