import React from 'react';
import AppDashboardShell, { sampleDashboardSeries } from '@/components/ui/app-dashboard-shell';
import { PageLoading } from '@/components/ui/PageLoading';
import { useCurrentUser } from '@/lib/auth';

export default function ProductsPage() {
  const [products, setProducts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const { canAny, loading: authLoading } = useCurrentUser();
  const isLoading = loading || authLoading;
  const canCreate = canAny(['master.create']);
  const canEdit = canAny(['master.edit']);
  const canDelete = canAny(['master.delete']);

  const fetchProducts = () => {
    setLoading(true);
    fetch('/api/products')
      .then(res => res.json())
      .then(json => {
        setProducts(json.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  React.useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = (id: number) => {
    if (confirm('Hapus produk ini?')) {
      fetch(`/api/products/${id}`, { 
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '' }
      })
        .then(() => fetchProducts());
    }
  };

  const handleNavigate = (id: string) => {
    const routes: Record<string, string> = {
      overview: '/dashboard',
      analytics: '/analytics',
      orders: '/orders',
      'hotmix-orders': '/hotmix-orders',
      customers: '/customers',
      suppliers: '/suppliers',
      products: '/products',
      'products-hotmix': '/products-hotmix',
      'products-batu': '/products-batu',
      reports: '/reports',
      team: '/team',
      settings: '/settings',
    };
    if (routes[id]) window.location.href = routes[id];
  };

  return (
    <AppDashboardShell
      workspace={{ name: 'PO Material HBP', plan: 'Ingat Batu, Ingat Hulu Batu' }}
      user={{ name: 'Admin User', email: 'admin@pomaterial.co.id' }}
      orders={[]}
      getSeries={sampleDashboardSeries}
      defaultActive="products"
      defaultCollapsed={false}
      onNavigate={handleNavigate}
      customContent={
        <div className="space-y-4">
          {isLoading ? (
            <PageLoading message="Memuat data produk..." />
          ) : (
            <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Data Produk (Material)</h2>
              <p className="mt-1 text-sm text-gray-600">Kelola daftar jenis material beton</p>
            </div>
            {canCreate && (
              <button
                onClick={() => window.location.href = '/dashboard/create-products'}
                className="inline-flex items-center rounded-md bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800 shadow-[0_4px_0_0_rgba(0,0,0,0.1)] active:translate-y-0.5 active:shadow-none transition-all"
              >
                <svg className="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                </svg>
                Tambah Produk
              </button>
            )}
          </div>
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="custom-scrollbar overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Nama Barang</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Deskripsi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Dibuat Oleh</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Terakhir Diubah</th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">Belum ada produk</td></tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{p.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{p.description || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {p.creator ? p.creator.name : <span className="text-gray-400">Sistem</span>}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {p.updater ? p.updater.name : (p.creator ? '-' : <span className="text-gray-400">Sistem</span>)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                        <div className="inline-flex items-center justify-end gap-2">
                          <a
                            href={`/dashboard/detail-products/${p.id}`}
                            className="inline-flex items-center justify-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                          >
                            Detail
                          </a>
                          {canEdit && (
                            <a
                              href={`/dashboard/edit-products/${p.id}`}
                              className="inline-flex items-center justify-center rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
                            >
                              Edit
                            </a>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(p.id)}
                              className="inline-flex items-center justify-center rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            </div>
          </div>
            </>
          )}
        </div>
      }
    />
  );
}