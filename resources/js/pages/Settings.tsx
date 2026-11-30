import React, { useState, useEffect } from 'react';
import AppDashboardShell, {
  sampleDashboardSeries,
} from '@/components/ui/app-dashboard-shell';
import { PageLoading } from '@/components/ui/PageLoading';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { User, Lock, Save, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface ProfileData {
  id: number;
  name: string;
  email: string;
}

export default function Settings() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState('');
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
      const res = await fetch('/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          name,
          password,
          password_confirmation: passwordConfirmation
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        setPassword('');
        setPasswordConfirmation('');
        setProfile(prev => prev ? { ...prev, name } : null);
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
      workspace={{ name: 'PO Material HBP', plan: 'Professional' }}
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
              <div className="p-6 space-y-4">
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
