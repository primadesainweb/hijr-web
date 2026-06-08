import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Save } from 'lucide-react';
import api from '../../lib/api';
import type { TenantSettings } from '../../types';
import { useAuthStore } from '../../store/authStore';

const schema = z.object({
  nama: z.string().min(2, 'Nama tenant minimal 2 karakter'),
  email: z.string().email('Email tidak valid').or(z.literal('')),
  noHp: z.string().optional(),
  alamat: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

async function fetchSettings(): Promise<TenantSettings> {
  const { data } = await api.get('/pengaturan');
  return data;
}

export default function Pengaturan() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { data: settings, isLoading } = useQuery<TenantSettings>({
    queryKey: ['settings'],
    queryFn: fetchSettings,
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => api.patch('/pengaturan', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });

  const onSubmit = (data: FormData) => {
    updateMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-dark">Pengaturan</h2>
        <p className="text-gray-500 text-sm mt-1">
          Kelola pengaturan akun dan tenant
        </p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="font-semibold text-dark mb-4">Profil User</h3>
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-4 bg-gray-100 rounded w-1/3 animate-pulse" />
            <div className="h-4 bg-gray-100 rounded w-1/2 animate-pulse" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500">Nama</p>
              <p className="font-medium text-dark">{user?.name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="font-medium text-dark">{user?.email}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Role</p>
              <p className="font-medium text-dark">{user?.role || 'Admin'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Tenant ID</p>
              <p className="font-medium text-dark text-xs">{user?.tenantId}</p>
            </div>
          </div>
        )}
      </div>

      {/* Tenant Settings */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        <h3 className="font-semibold text-dark">Pengaturan Tenant</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama Tenant *
            </label>
            <input
              {...register('nama')}
              defaultValue={settings?.nama}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
            {errors.nama && (
              <p className="mt-1 text-sm text-red-500">{errors.nama.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              {...register('email')}
              defaultValue={settings?.email}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              No. HP
            </label>
            <input
              {...register('noHp')}
              defaultValue={settings?.noHp}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alamat
            </label>
            <textarea
              {...register('alamat')}
              defaultValue={settings?.alamat}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {updateMutation.isPending && (
              <Loader2 size={18} className="animate-spin" />
            )}
            <Save size={18} />
            Simpan
          </button>
        </div>

        {updateMutation.isSuccess && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-600">
            Pengaturan berhasil disimpan
          </div>
        )}

        {updateMutation.isError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            Gagal menyimpan pengaturan
          </div>
        )}
      </form>
    </div>
  );
}
