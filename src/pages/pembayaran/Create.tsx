import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import api from '../../lib/api';
import type { Jamaah, Paket } from '../../types';

const schema = z.object({
  jamaahId: z.string().min(1, 'Jamaah harus dipilih'),
  paketId: z.string().min(1, 'Paket harus dipilih'),
  jumlah: z.coerce.number().min(1, 'Jumlah minimal 1'),
  metode: z.enum(['TRANSFER', 'TUNAI', 'LAINNYA']),
  keterangan: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

async function fetchJamaah(search?: string): Promise<{ data: Jamaah[] }> {
  const { data } = await api.get('/jamaah', {
    params: { limit: 100, search },
  });
  return data;
}

async function fetchPaket(search?: string): Promise<{ data: Paket[] }> {
  const { data } = await api.get('/paket', {
    params: { limit: 100, status: 'AKTIF', search },
  });
  return data;
}

export default function PembayaranCreate() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const preselectedJamaahId = searchParams.get('jamaahId');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      jamaahId: preselectedJamaahId || '',
      metode: 'TRANSFER',
    },
  });

  const [jamaahSearch] = useState('');
  const [paketSearch] = useState('');

  const { data: jamaaahList } = useQuery({
    queryKey: ['jamaah-options', jamaahSearch],
    queryFn: () => fetchJamaah(jamaahSearch),
  });

  const { data: paketList } = useQuery({
    queryKey: ['paket-options', paketSearch],
    queryFn: () => fetchPaket(paketSearch),
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => api.post('/pembayaran', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pembayaran'] });
      navigate('/pembayaran');
    },
  });

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data);
  };

  const selectedJamaahId = watch('jamaahId');
  const selectedPaketId = watch('paketId');

  const selectedJamaah = jamaaahList?.data.find((j) => j.id === selectedJamaahId);
  const selectedPaket = paketList?.data.find((p) => p.id === selectedPaketId);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/pembayaran"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h2 className="text-xl font-bold text-dark">Tambah Pembayaran</h2>
          <p className="text-gray-500 text-sm mt-1">
            Input pembayaran baru untuk jamaah
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit as any)} className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        {/* Jamaah Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Jamaah *
          </label>
          <select
            {...register('jamaahId')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
          >
            <option value="">Pilih Jamaah</option>
            {jamaaahList?.data.map((j) => (
              <option key={j.id} value={j.id}>
                {j.nama} - {j.nik}
              </option>
            ))}
          </select>
          {errors.jamaahId && (
            <p className="mt-1 text-sm text-red-500">{errors.jamaahId.message}</p>
          )}
        </div>

        {/* Paket Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Paket *
          </label>
          <select
            {...register('paketId')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
          >
            <option value="">Pilih Paket</option>
            {paketList?.data.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama} - {p.tipe} {p.tahun}
              </option>
            ))}
          </select>
          {errors.paketId && (
            <p className="mt-1 text-sm text-red-500">{errors.paketId.message}</p>
          )}
        </div>

        {/* Selected Info */}
        {(selectedJamaah || selectedPaket) && (
          <div className="p-4 bg-gray-50 rounded-lg space-y-2">
            {selectedJamaah && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Jamaah:</span>
                <span className="font-medium text-dark">{selectedJamaah.nama}</span>
              </div>
            )}
            {selectedPaket && (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Harga Paket:</span>
                  <span className="font-medium text-dark">
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: 'IDR',
                      minimumFractionDigits: 0,
                    }).format(selectedPaket.hargaDasar)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">DP:</span>
                  <span className="font-medium text-dark">
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: 'IDR',
                      minimumFractionDigits: 0,
                    }).format(selectedPaket.hargaDP)}
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Jumlah (IDR) *
          </label>
          <input
            type="number"
            {...register('jumlah')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            placeholder="0"
          />
          {errors.jumlah && (
            <p className="mt-1 text-sm text-red-500">{errors.jumlah.message}</p>
          )}
        </div>

        {/* Metode */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Metode Pembayaran *
          </label>
          <select
            {...register('metode')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
          >
            <option value="TRANSFER">Transfer Bank</option>
            <option value="TUNAI">Tunai</option>
            <option value="LAINNYA">Lainnya</option>
          </select>
        </div>

        {/* Keterangan */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Keterangan
          </label>
          <textarea
            {...register('keterangan')}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            placeholder="Opsional"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
          <Link
            to="/pembayaran"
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
            Gagal menyimpan pembayaran. Silakan coba lagi.
          </div>
        )}
      </form>
    </div>
  );
}
