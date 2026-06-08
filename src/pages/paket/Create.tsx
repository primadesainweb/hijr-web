import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import api from '../../lib/api';
import clsx from 'clsx';

const schema = z.object({
  nama: z.string().min(3, 'Nama paket minimal 3 karakter'),
  tipe: z.enum(['UMROH', 'HAJI']),
  tahun: z.coerce.number().min(2024),
  bulan: z.coerce.number().min(1).max(12),
  kuota: z.coerce.number().min(1, 'Kuota minimal 1'),
  hargaDasar: z.coerce.number().min(0),
  hargaDP: z.coerce.number().min(0),
  tanggalBerangkat: z.string().optional(),
  tanggalPulang: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const FASILITAS_OPTIONS = [
  'Tiket Pesawat',
  'Hotel Bintang 5',
  'Transportasi AC',
  'Makan 3x Sehari',
  'Visa Umroh',
  'Ziarah & City Tour',
  'Pendamping Bahasa Arab',
  'Asuransi Perjalanan',
  'Bimbingan Manasik',
  'Koper & Seragam',
];

export default function PaketCreate() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [fasilitas, setFasilitas] = useState<string[]>([]);

  const [tipeValue, setTipeValue] = useState<'UMROH' | 'HAJI'>('UMROH');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      tipe: 'UMROH',
      tahun: new Date().getFullYear(),
      bulan: new Date().getMonth() + 1,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post('/paket', { ...data, fasilitas }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paket'] });
      navigate('/paket');
    },
  });

  const toggleFasilitas = (item: string) => {
    setFasilitas((prev) =>
      prev.includes(item) ? prev.filter((f) => f !== item) : [...prev, item]
    );
  };

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/paket"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h2 className="text-xl font-bold text-dark">Tambah Paket Baru</h2>
          <p className="text-gray-500 text-sm mt-1">
            Buat paket perjalanan Umroh atau Haji
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit as any)} className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        {/* Tipe */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Tipe Perjalanan *
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label
              className={clsx(
                'flex items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-colors',
                tipeValue === 'UMROH'
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-gray-300'
              )}
            >
              <input
                type="radio"
                value="UMROH"
                {...register('tipe')}
                onChange={() => setTipeValue('UMROH')}
                className="sr-only"
              />
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                  <span className="text-primary text-xl">☪</span>
                </div>
                <span className="font-medium text-dark">Umroh</span>
              </div>
            </label>
            <label
              className={clsx(
                'flex items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-colors',
                tipeValue === 'HAJI'
                  ? 'border-gold bg-gold/5'
                  : 'border-gray-200 hover:border-gray-300'
              )}
            >
              <input
                type="radio"
                value="HAJI"
                {...register('tipe')}
                onChange={() => setTipeValue('HAJI')}
                className="sr-only"
              />
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-2">
                  <span className="text-gold text-xl">🕋</span>
                </div>
                <span className="font-medium text-dark">Haji</span>
              </div>
            </label>
          </div>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Paket *
            </label>
            <input
              {...register('nama')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              placeholder="Contoh: Paket Umroh Regular 2025"
            />
            {errors.nama && (
              <p className="mt-1 text-sm text-red-500">{errors.nama.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tahun *
            </label>
            <input
              type="number"
              {...register('tahun')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
            {errors.tahun && (
              <p className="mt-1 text-sm text-red-500">{errors.tahun.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bulan *
            </label>
            <select
              {...register('bulan')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            >
              {[
                'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
              ].map((bulan, i) => (
                <option key={bulan} value={i + 1}>
                  {bulan}
                </option>
              ))}
            </select>
            {errors.bulan && (
              <p className="mt-1 text-sm text-red-500">{errors.bulan.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kuota Jamaah *
            </label>
            <input
              type="number"
              {...register('kuota')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
            {errors.kuota && (
              <p className="mt-1 text-sm text-red-500">{errors.kuota.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Harga Dasar (IDR) *
            </label>
            <input
              type="number"
              {...register('hargaDasar')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              placeholder="0"
            />
            {errors.hargaDasar && (
              <p className="mt-1 text-sm text-red-500">
                {errors.hargaDasar.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Harga DP (IDR) *
            </label>
            <input
              type="number"
              {...register('hargaDP')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              placeholder="0"
            />
            {errors.hargaDP && (
              <p className="mt-1 text-sm text-red-500">{errors.hargaDP.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tanggal Berangkat
            </label>
            <input
              type="date"
              {...register('tanggalBerangkat')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tanggal Pulang
            </label>
            <input
              type="date"
              {...register('tanggalPulang')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
          </div>
        </div>

        {/* Fasilitas */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Fasilitas
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {FASILITAS_OPTIONS.map((item) => (
              <label
                key={item}
                className={clsx(
                  'flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors',
                  fasilitas.includes(item)
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                )}
              >
                <input
                  type="checkbox"
                  checked={fasilitas.includes(item)}
                  onChange={() => toggleFasilitas(item)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-700">{item}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
          <Link
            to="/paket"
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {createMutation.isPending && (
              <Loader2 size={18} className="animate-spin" />
            )}
            Simpan
          </button>
        </div>

        {createMutation.isError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            Gagal menyimpan paket. Silakan coba lagi.
          </div>
        )}
      </form>
    </div>
  );
}
