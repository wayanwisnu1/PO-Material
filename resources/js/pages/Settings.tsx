import React, { useState, useEffect, useRef } from 'react';
import AppDashboardShell, {
  sampleDashboardSeries,
} from '@/components/ui/app-dashboard-shell';
import { PageLoading } from '@/components/ui/PageLoading';
import { notifyAuthUpdated } from '@/lib/auth';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { User, Lock, Save, CheckCircle2, AlertCircle, Loader2, Camera, Trash2 } from 'lucide-react';

interface ProfileData {
  id: number;
  name: string;
  email: string;
  profile_photo_url?: string | null;
}

export default function Settings() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/profile', { headers: { 'Accept': 'application/json' } })
      .then(res => res.json())
      .then(data => {
        if (data.data) {
          setProfile(data.data);
          setName(data.data.name);
          setPhotoPreview(data.data.profile_photo_url || null);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleNavigate = (id: string) => {
    const routes: Record<string, string> = {
      overview: '/dashboard',
      analytics: '/analytics',
      orders: '/orders',
      'hotmix-orders': '/hotmix-orders',
      customers: '/customers',
      products: '/products',
      'products-hotmix': '/products-hotmix',
      'products-batu': '/products-batu',
      reports: '/reports',
      team: '/team',
      settings: '/settings',
    };
    
    if (routes[id]) {
      window.location.href = routes[id];
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (JPG, PNG, atau WEBP)');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran foto maksimal 2 MB');
      return;
    }

    setError('');
    setPhotoFile(file);
    setRemovePhoto(false);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setRemovePhoto(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

    const handleUpdate = async () => {
    setError('');
    setSuccess(false);

    if (!name.trim()) {
      setError('Nama tidak boleh kosong');
      return;
    }

    if (password && password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    if (password && password !== passwordConfirmation) {
      setError('Password konfirmasi tidak cocok');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('_method', 'PUT');
      formData.append('name', name);
      if (password) {
        formData.append('password', password);
        formData.append('password_confirmation', passwordConfirmation);
      }
      if (photoFile) {
        formData.append('profile_photo', photoFile);
      }
      if (removePhoto) {
        formData.append('remove_profile_photo', '1');
      }

      const res = await fetch('/profile', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        setPassword('');
        setPasswordConfirmation('');
        setPhotoFile(null);
        setRemovePhoto(false);
        const updatedPhotoUrl = data.data?.profile_photo_url ?? null;
        setPhotoPreview(updatedPhotoUrl);
        setProfile(prev => prev ? { ...prev, name, profile_photo_url: updatedPhotoUrl } : null);
        notifyAuthUpdated();
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(data.message || 'Gagal memperbarui profil');
      }
    } catch (error) {
      setError('Terjadi kesalahan koneksi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppDashboardShell
      workspace={{ name: 'PO Material HBP', plan: 'Ingat Batu, Ingat Hulu Batu' }}
      user={{ name: name || 'User', email: 'admin@pomaterial.co.id' }}
      orders={[]}
      getSeries={sampleDashboardSeries}
      defaultRange="30d"
      currency="IDR"
      locale="id-ID"
      theme="auto"
      defaultCollapsed={false}
      defaultActive="settings"
      onNavigate={handleNavigate}
      onRangeChange={(range) => console.log('range', range)}
      customContent={
        loading ? (
          <PageLoading message="Memuat pengaturan akun..." />
        ) : (
        <div className="p-8 max-w-2xl mx-auto w-full">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Pengaturan Akun</h1>
            <p className="mt-1 text-sm text-gray-500">Kelola informasi profil dan keamanan akun Anda.</p>
          </div>

          {success && (
            <div className="mb-6 flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Profil berhasil diperbarui.
            </div>
          )}

          {error && (
            <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-6">
            {/* Profile Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Informasi Profil</h2>
                </div>
              </div>
              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <Label>Foto Profil</Label>
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border border-gray-200 bg-gray-100 flex items-center justify-center">
                      {photoPreview ? (
                        <img
                          src={photoPreview}
                          alt={name || 'Foto Profil'}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User className="h-9 w-9 text-gray-400" />
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handlePhotoChange}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                          className="gap-1.5"
                        >
                          <Camera className="h-4 w-4" />
                          {photoPreview ? 'Ganti Foto' : 'Pilih Foto'}
                        </Button>
                        {photoPreview && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleRemovePhoto}
                            className="gap-1.5 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                            Hapus Foto
                          </Button>
                        )}
                      </div>
                      <p className="text-xs text-gray-400">
                        Format JPG, PNG, atau WEBP. Maksimal 2 MB.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile?.email || ''}
                    disabled
                    className="bg-gray-50 text-gray-500"
                  />
                  <p className="text-xs text-gray-400">Email tidak dapat diubah.</p>
                </div>
              </div>
            </div>

            {/* Security Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-gray-500" />
                  <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Keamanan</h2>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Password Baru</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Kosongkan jika tidak ingin mengubah"
                  />
                  <p className="text-xs text-gray-400">Minimal 6 karakter.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password_confirmation">Konfirmasi Password</Label>
                  <Input
                    id="password_confirmation"
                    type="password"
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    placeholder="Ulangi password baru"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end">
              <Button
                onClick={handleUpdate}
                disabled={saving || loading}
                className="gap-2"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Simpan Perubahan
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
        )
      }
    />
  );
}
