import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import type { JamaahCreateRequest } from '../../types';

const schema = z.object({
  nama: z.string().min(2, 'Nama minimal 2 karakter'),
  nik: z.string().length(16, 'NIK harus 16 digit'),
  tempatLahir: z.string().min(2, 'Tempat lahir harus diisi'),
  tanggalLahir: z.string().min(1, 'Tanggal lahir harus diisi'),
  jenisKelamin: z.enum(['L', 'P']),
  noHp: z.string().min(10, 'No. HP minimal 10 digit'),
  alamat: z.string().min(5, 'Alamat minimal 5 karakter'),
  pekerjaan: z.string().min(2, 'Pekerjaan harus diisi'),
  jenisIbadah: z.enum(['UMROH', 'HAJI']),
});

type FormData = z.infer<typeof schema>;

const steps = ['Data Diri', 'Data Ibadah'];

export default function JamaahCreate() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(0);

  const [jenisIbadahValue, setJenisIbadahValue] = useState<'UMROH' | 'HAJI'>('UMROH');
  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    mode: 'onChange',
  });

  const createMutation = useMutation({
    mutationFn: (data: JamaahCreateRequest) => api.post('/jamaah', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jamaah'] });
      navigate('/jamaah');
    },
  });

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data);
  };

  const nextStep = async () => {
    const fieldsToValidate =
      currentStep === 0
        ? ['nama', 'nik', 'tempatLahir', 'tanggalLahir', 'jenisKelamin', 'noHp', 'alamat', 'pekerjaan']
        : ['jenisIbadah'];

    const isValid = await trigger(fieldsToValidate as any);
    if (isValid) {
      setCurrentStep((s) => s + 1);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/jamaah"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h2 className="text-xl font-bold text-dark">Tambah Jamaah Baru</h2>
          <p className="text-gray-500 text-sm mt-1">
            Lengkapi form di bawah untuk menambahkan jamaah
          </p>
        </div>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-4">
        {steps.map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                i <= currentStep
                  ? 'bg-primary text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {i < currentStep ? <Check size={16} /> : i + 1}
            </div>
            <span
              className={`text-sm font-medium ${
                i <= currentStep ? 'text-primary' : 'text-gray-500'
              }`}
            >
              {step}
            </span>
            {i < steps.length - 1 && (
              <div
                className={`w-12 h-0.5 ${
                  i < currentStep ? 'bg-primary' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl border border-gray-200 p-6">
        {currentStep === 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  {...register('nama')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="Nama sesuai KTP"
                />
                {errors.nama && (
                  <p className="mt-1 text-sm text-red-500">{errors.nama.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  NIK *
                </label>
                <input
                  {...register('nik')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="16 digit NIK"
                  maxLength={16}
                />
                {errors.nik && (
                  <p className="mt-1 text-sm text-red-500">{errors.nik.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tempat Lahir *
                </label>
                <input
                  {...register('tempatLahir')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                />
                {errors.tempatLahir && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.tempatLahir.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Lahir *
                </label>
                <input
                  type="date"
                  {...register('tanggalLahir')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                />
                {errors.tanggalLahir && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.tanggalLahir.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jenis Kelamin *
                </label>
                <select
                  {...register('jenisKelamin')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                >
                  <option value="">Pilih</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
                {errors.jenisKelamin && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.jenisKelamin.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  No. HP *
                </label>
                <input
                  {...register('noHp')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="08xxxxxxxxxx"
                />
                {errors.noHp && (
                  <p className="mt-1 text-sm text-red-500">{errors.noHp.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alamat *
              </label>
              <textarea
                {...register('alamat')}
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                placeholder="Alamat lengkap sesuai KTP"
              />
              {errors.alamat && (
                <p className="mt-1 text-sm text-red-500">{errors.alamat.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pekerjaan *
              </label>
              <input
                {...register('pekerjaan')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              />
              {errors.pekerjaan && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.pekerjaan.message}
                </p>
              )}
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jenis Ibadah *
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label
                  className={`flex items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-colors ${
                    jenisIbadahValue === 'UMROH'
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    value="UMROH"
                    {...register('jenisIbadah')}
                    onChange={() => setJenisIbadahValue('UMROH')}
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
                  className={`flex items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-colors ${
                    jenisIbadahValue === 'HAJI'
                      ? 'border-gold bg-gold/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    value="HAJI"
                    {...register('jenisIbadah')}
                    onChange={() => setJenisIbadahValue('HAJI')}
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
              {errors.jenisIbadah && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.jenisIbadah.message}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between mt-6 pt-6 border-t border-gray-200">
          {currentStep > 0 ? (
            <button
              type="button"
              onClick={() => setCurrentStep((s) => s - 1)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Kembali
            </button>
          ) : (
            <Link
              to="/jamaah"
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Batal
            </Link>
          )}

          {currentStep < steps.length - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
            >
              Lanjut
            </button>
          ) : (
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {createMutation.isPending && <Loader2 size={18} className="animate-spin" />}
              Simpan
            </button>
          )}
        </div>

        {createMutation.isError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            Gagal menyimpan data. Silakan coba lagi.
          </div>
        )}
      </form>
    </div>
  );
}
