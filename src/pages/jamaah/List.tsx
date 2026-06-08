import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Search, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import api from '../../lib/api';
import type { Jamaah, PaginatedResponse, JamaahStatus } from '../../types';
import clsx from 'clsx';

const STATUS_LABELS: Record<JamaahStatus, { label: string; color: string }> = {
  DAFTAR: { label: 'Daftar', color: 'bg-blue-100 text-blue-700' },
  DP: { label: 'DP', color: 'bg-yellow-100 text-yellow-700' },
  LUNAS: { label: 'Lunas', color: 'bg-green-100 text-green-700' },
  DOKUMEN_LENGKAP: { label: 'Dokumen Lengkap', color: 'bg-teal-100 text-teal-700' },
  BERANGKAT: { label: 'Berangkat', color: 'bg-purple-100 text-purple-700' },
  SELESAI: { label: 'Selesai', color: 'bg-gray-100 text-gray-700' },
  BATAL: { label: 'Batal', color: 'bg-red-100 text-red-700' },
};

async function fetchJamaah(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  jenisIbadah?: string;
}): Promise<PaginatedResponse<Jamaah>> {
  const { data } = await api.get('/jamaah', { params });
  return data;
}

export default function JamaahList() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [jenisIbadah, setJenisIbadah] = useState('');

  const { data, isLoading } = useQuery<PaginatedResponse<Jamaah>>({
    queryKey: ['jamaah', page, search, status, jenisIbadah],
    queryFn: () =>
      fetchJamaah({ page, limit: 10, search, status, jenisIbadah }),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-dark">Data Jamaah</h2>
          <p className="text-gray-500 text-sm mt-1">
            Kelola data jamaah Umroh & Haji
          </p>
        </div>
        <Link
          to="/jamaah/baru"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          <Plus size={18} />
          Tambah Jamaah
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
              placeholder="Cari nama atau NIK..."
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
            {Object.entries(STATUS_LABELS).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={jenisIbadah}
            onChange={(e) => {
              setJenisIbadah(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
          >
            <option value="">Semua Jenis</option>
            <option value="UMROH">Umroh</option>
            <option value="HAJI">Haji</option>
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
                  Nama
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                  NIK
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                  Jenis
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">
                  No. HP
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
                      {Array(6)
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
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    Tidak ada data jamaah
                  </td>
                </tr>
              ) : (
                data?.data.map((jamaah) => (
                  <tr key={jamaah.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-dark">{jamaah.nama}</p>
                      <p className="text-xs text-gray-500">{jamaah.pekerjaan}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {jamaah.nik}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={clsx(
                          'px-2 py-1 rounded text-xs font-medium',
                          jamaah.jenisIbadah === 'UMROH'
                            ? 'bg-primary/10 text-primary'
                            : 'bg-gold/10 text-gold'
                        )}
                      >
                        {jamaah.jenisIbadah}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={clsx(
                          'px-2 py-1 rounded text-xs font-medium',
                          STATUS_LABELS[jamaah.status]?.color
                        )}
                      >
                        {STATUS_LABELS[jamaah.status]?.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {jamaah.noHp}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/jamaah/${jamaah.id}`}
                        className="inline-flex items-center gap-1 px-2 py-1 text-sm text-primary hover:bg-primary/10 rounded transition-colors"
                      >
                        <Eye size={14} />
                        Detail
                      </Link>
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
                onClick={() => setPage((p) => Math.min(data.meta.totalPages, p + 1))}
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
