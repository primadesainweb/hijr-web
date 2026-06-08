import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Search, Calendar, Users, DollarSign } from 'lucide-react';
import api from '../../lib/api';
import type { Paket, PaginatedResponse } from '../../types';
import clsx from 'clsx';

async function fetchPaket(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  tipe?: string;
}): Promise<PaginatedResponse<Paket>> {
  const { data } = await api.get('/paket', { params });
  return data;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
}

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export default function PaketList() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [tipe, setTipe] = useState('');

  const { data, isLoading } = useQuery<PaginatedResponse<Paket>>({
    queryKey: ['paket', page, search, status, tipe],
    queryFn: () => fetchPaket({ page, limit: 9, search, status, tipe }),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-dark">Paket Perjalanan</h2>
          <p className="text-gray-500 text-sm mt-1">
            Kelola paket perjalanan Umroh & Haji
          </p>
        </div>
        <Link
          to="/paket/baru"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          <Plus size={18} />
          Tambah Paket
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Cari paket..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
          >
            <option value="">Semua Status</option>
            <option value="AKTIF">Aktif</option>
            <option value="NONAKTIF">Nonaktif</option>
            <option value="PENUH">Penuh</option>
          </select>
          <select
            value={tipe}
            onChange={(e) => {
              setTipe(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
          >
            <option value="">Semua Tipe</option>
            <option value="UMROH">Umroh</option>
            <option value="HAJI">Haji</option>
          </select>
        </div>
      </div>

      {/* Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6)
            .fill(0)
            .map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse"
              >
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
                <div className="h-8 bg-gray-200 rounded w-3/4 mb-4" />
                <div className="space-y-2">
                  <div className="h-3 bg-gray-100 rounded" />
                  <div className="h-3 bg-gray-100 rounded w-2/3" />
                </div>
              </div>
            ))}
        </div>
      ) : data?.data.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-500">Tidak ada paket ditemukan</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.data.map((paket) => (
            <div
              key={paket.id}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div
                className={clsx(
                  'h-2',
                  paket.tipe === 'UMROH' ? 'bg-primary' : 'bg-gold'
                )}
              />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <span
                    className={clsx(
                      'px-2 py-1 rounded text-xs font-medium',
                      paket.tipe === 'UMROH'
                        ? 'bg-primary/10 text-primary'
                        : 'bg-gold/10 text-gold'
                    )}
                  >
                    {paket.tipe}
                  </span>
                  <span
                    className={clsx(
                      'px-2 py-1 rounded text-xs font-medium',
                      paket.status === 'AKTIF'
                        ? 'bg-green-100 text-green-700'
                        : paket.status === 'PENUH'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-gray-100 text-gray-600'
                    )}
                  >
                    {paket.status}
                  </span>
                </div>
                <h3 className="font-semibold text-dark text-lg mb-1">
                  {paket.nama}
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  {BULAN[paket.bulan - 1]} {paket.tahun}
                </p>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar size={16} />
                    {paket.tanggalBerangkat
                      ? new Date(paket.tanggalBerangkat).toLocaleDateString('id-ID')
                      : 'Belum ditentukan'}
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Users size={16} />
                    {paket.jumlahJamaah || 0} / {paket.kuota} Jamaah
                  </div>
                  <div className="flex items-center gap-2 text-primary font-semibold">
                    <DollarSign size={16} />
                    {formatCurrency(paket.hargaDasar)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Sebelumnya
          </button>
          <span className="px-3 py-1 text-sm text-gray-600">
            Halaman {data.meta.page} dari {data.meta.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(data.meta.totalPages, p + 1))}
            disabled={page === data.meta.totalPages}
            className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Selanjutnya
          </button>
        </div>
      )}
    </div>
  );
}
