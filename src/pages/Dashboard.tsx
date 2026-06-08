import { useQuery } from '@tanstack/react-query';
import {
  Users,
  Package,
  CreditCard,
  TrendingUp,
  Plus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import type { Statistik, GrafikData, Notifikasi } from '../types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import clsx from 'clsx';

type StatKey = 'totalJamaah' | 'paketAktif' | 'pembayaranPending' | 'totalPendapatan';

const statCards: { key: StatKey; label: string; icon: React.ElementType; color: string }[] = [
  { key: 'totalJamaah', label: 'Total Jamaah', icon: Users, color: 'primary' },
  { key: 'paketAktif', label: 'Paket Aktif', icon: Package, color: 'gold' },
  { key: 'pembayaranPending', label: 'Pembayaran Pending', icon: CreditCard, color: 'orange' },
  { key: 'totalPendapatan', label: 'Total Pendapatan', icon: TrendingUp, color: 'green' },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
}

async function fetchStatistik(): Promise<Statistik> {
  const { data } = await api.get('/dashboard/statistik');
  return data;
}

async function fetchGrafik(): Promise<GrafikData[]> {
  const { data } = await api.get('/dashboard/grafik');
  return data;
}

async function fetchNotifikasi(): Promise<Notifikasi[]> {
  const { data } = await api.get('/dashboard/notifikasi');
  return data;
}

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);

  const { data: statistik, isLoading: statLoading } = useQuery<Statistik>({
    queryKey: ['statistik'],
    queryFn: fetchStatistik,
  });

  const { data: grafik, isLoading: grafikLoading } = useQuery<GrafikData[]>({
    queryKey: ['grafik'],
    queryFn: fetchGrafik,
  });

  const { data: notifikasi } = useQuery<Notifikasi[]>({
    queryKey: ['notifikasi'],
    queryFn: fetchNotifikasi,
  });

  const statValues = statistik
    ? {
        totalJamaah: statistik.totalJamaah,
        paketAktif: statistik.paketAktif,
        pembayaranPending: statistik.pembayaranPending,
        totalPendapatan: statistik.totalPendapatan,
      }
    : null;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-dark">
          Selamat Datang, {user?.name || 'User'}!
        </h2>
        <p className="text-gray-500 mt-1">
          Berikut ringkasan aktivitas travel Anda
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statLoading
          ? Array(4)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl p-5 border border-gray-200 animate-pulse"
                >
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
                  <div className="h-8 bg-gray-200 rounded w-3/4" />
                </div>
              ))
          : statCards.map(({ key, label, icon: Icon, color }) => (
              <div
                key={key}
                className="bg-white rounded-xl p-5 border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{label}</p>
                    <p className="text-2xl font-bold text-dark mt-1">
                      {key === 'totalPendapatan'
                        ? formatCurrency((statValues?.[key] as number) || 0)
                        : (statValues?.[key] as number) || 0}
                    </p>
                  </div>
                  <div
                    className={clsx(
                      'w-12 h-12 rounded-xl flex items-center justify-center',
                      color === 'primary' && 'bg-primary/10 text-primary',
                      color === 'gold' && 'bg-gold/10 text-gold',
                      color === 'orange' && 'bg-orange-100 text-orange-600',
                      color === 'green' && 'bg-green-100 text-green-600'
                    )}
                  >
                    <Icon size={24} />
                  </div>
                </div>
              </div>
            ))}
      </div>

      {/* Charts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 border border-gray-200">
          <h3 className="font-semibold text-dark mb-4">Grafik Bulanan</h3>
          {grafikLoading ? (
            <div className="h-[300px] bg-gray-100 rounded animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={grafik}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" />
                <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value) || 0)}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e9ecef',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="pendapatan"
                  stroke="#1a7f37"
                  strokeWidth={2}
                  dot={{ fill: '#1a7f37' }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <h3 className="font-semibold text-dark mb-4">Notifikasi</h3>
          <div className="space-y-3">
            {notifikasi?.slice(0, 5).map((notif) => (
              <div
                key={notif.id}
                className={clsx(
                  'p-3 rounded-lg border',
                  notif.isBaca
                    ? 'border-gray-100 bg-gray-50'
                    : 'border-primary/20 bg-primary/5'
                )}
              >
                <p className="text-sm font-medium text-dark">{notif.judul}</p>
                <p className="text-xs text-gray-500 mt-1">{notif.pesan}</p>
                {!notif.isBaca && <span className="inline-block w-2 h-2 rounded-full bg-primary mt-1" />}
              </div>
            ))}
            {(!notifikasi || notifikasi.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">
                Tidak ada notifikasi
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-5 border border-gray-200">
        <h3 className="font-semibold text-dark mb-4">Aksi Cepat</h3>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/jamaah/baru"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
          >
            <Plus size={18} />
            Tambah Jamaah
          </Link>
          <Link
            to="/paket/baru"
            className="inline-flex items-center gap-2 px-4 py-2 bg-gold text-dark rounded-lg hover:bg-gold-light transition-colors"
          >
            <Plus size={18} />
            Tambah Paket
          </Link>
          <Link
            to="/pembayaran/baru"
            className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Plus size={18} />
            Input Pembayaran
          </Link>
        </div>
      </div>
    </div>
  );
}
