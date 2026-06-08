import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import api from '../../lib/api';
import type { Pembayaran, PaginatedResponse } from '../../types';
import clsx from 'clsx';

async function fetchPembayaran(params: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<PaginatedResponse<Pembayaran>> {
  const { data } = await api.get('/pembayaran', { params });
  return data;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
}

export default function PembayaranList() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery<PaginatedResponse<Pembayaran>>({
    queryKey: ['pembayaran', page, status],
    queryFn: () => fetchPembayaran({ page, limit: 10, status }),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-dark">Pembayaran</h2>
          <p className="text-gray-500 text-sm mt-1">
            Kelola pembayaran jamaah
          </p>
        </div>
        <Link
          to="/pembayaran/baru"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          <Plus size={18} />
          Tambah Pembayaran
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
          >
            <option value="">Semua Status</option>
            <option value="MENUNGGU">Menunggu</option>
            <option value="DITERIMA">Diterima</option>
            <option value="DITOLAK">Ditolak</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                  Jamaah
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                  Paket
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
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                  Tanggal
                </th>
                <th className="text-right px-4 py-3 text-sm font-medium text-gray-600">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i}>
                      {Array(7)
                        .fill(0)
                        .map((_, j) => (
                          <td key={j} className="px-4 py-3">
                            <div className="h-4 bg-gray-100 rounded animate-pulse" />
                          </td>
                        ))}
                    </tr>
                  ))
              ) : data?.data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    Tidak ada data pembayaran
                  </td>
                </tr>
              ) : (
                data?.data.map((bayar) => (
                  <tr key={bayar.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-dark">
                        {bayar.Jamaah?.nama || '-'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {bayar.Jamaah?.nik || '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {bayar.Paket?.nama || '-'}
                    </td>
                    <td className="px-4 py-3 font-medium text-dark">
                      {formatCurrency(bayar.jumlah)}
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
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(bayar.createdAt).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="inline-flex items-center gap-1 px-2 py-1 text-sm text-primary hover:bg-primary/10 rounded transition-colors">
                        <Eye size={14} />
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Halaman {data.meta.page} dari {data.meta.totalPages}
            </p>
            <div className="flex gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 hover:bg-gray-100 rounded disabled:opacity-50"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() =>
                  setPage((p) => Math.min(data.meta.totalPages, p + 1))
                }
                disabled={page === data.meta.totalPages}
                className="p-2 hover:bg-gray-100 rounded disabled:opacity-50"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
