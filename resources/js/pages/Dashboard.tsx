import React, { useEffect, useMemo, useState } from 'react';
import { ShoppingBag, TrendingUp, Calendar } from 'lucide-react';
import AppDashboardShell, {
  sampleDashboardSeries,
} from '@/components/ui/app-dashboard-shell';
import { PageLoading } from '@/components/ui/PageLoading';
import { Header } from '../components/dashboard/Header';
import { type CustomDateRange, type Period } from '../components/dashboard/PeriodFilter';
import { AlertBanner } from '../components/dashboard/AlertBanner';
import { KpiCard } from '../components/dashboard/KpiCard';
import { RevenueChart, DailyRevenuePoint } from '../components/dashboard/RevenueChart';
import { ProductRevenue, ProductRevenueItem } from '../components/dashboard/ProductRevenue';
import { OrdersTable } from '../components/dashboard/OrdersTable';
import {
  buildChartSeries,
  calcDelta,
  filterOrdersByRange,
  formatCurrency,
  formatDateRangeLabel,
  getPeriodBounds,
  toISODate,
  toNumber,
  Order,
} from '../components/dashboard/utils';

export interface DashboardStats {
  total_orders: number;
  monthly_orders: number;
  total_revenue: number;
  monthly_revenue: number;
  pending_count: number;
  submitted_count: number;
  revenue_beton: number;
  revenue_hotmix: number;
  revenue_batu: number;
  chart_data: { name: string; value: number }[];
  recent_orders: {
    id: string;
    customer: string;
    email: string;
    status: string;
    channel: string;
    date: string;
    amount: number;
  }[];
}

export default function Dashboard() {
  const [period, setPeriod] = useState<Period>('7d');
  const [customRange, setCustomRange] = useState<CustomDateRange | undefined>(undefined);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/purchase-orders/stats');
      const json = await res.json();
      if (res.ok) {
        setStats(json);
      }
    } catch (err) {
      console.error('Gagal mengambil stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const allOrders: Order[] = useMemo(
    () =>
      stats?.recent_orders?.map((o) => ({
        id: o.id,
        customer: o.customer,
        product: o.email,
        status: o.status,
        location: o.channel,
        date: o.date,
        amount: toNumber(o.amount),
      })) ?? [],
    [stats]
  );

  const periodData = useMemo(() => {
    const bounds = getPeriodBounds(period, customRange);
    const filteredOrders = filterOrdersByRange(allOrders, bounds.start, bounds.end);
    const prevOrders = filterOrdersByRange(allOrders, bounds.prevStart, bounds.prevEnd);

    const totalOrders = filteredOrders.length;
    const prevTotalOrders = prevOrders.length;
    const ordersDelta = calcDelta(totalOrders, prevTotalOrders);

    const totalRevenue = filteredOrders.reduce((sum, o) => sum + toNumber(o.amount), 0);
    const prevTotalRevenue = prevOrders.reduce((sum, o) => sum + toNumber(o.amount), 0);
    const revenueDelta = calcDelta(totalRevenue, prevTotalRevenue);

    const normalizeStatus = (s: string) => {
      const lower = (s || '').toLowerCase().trim();
      return lower === 'submited' ? 'submitted' : lower;
    };

    const pendingOrders = filteredOrders.filter(
      (o) => normalizeStatus(o.status) === 'pending'
    ).length;
    const submittedOrders = filteredOrders.filter(
      (o) => normalizeStatus(o.status) === 'submitted'
    ).length;

    const sumByProduct = (type: string) =>
      filteredOrders
        .filter((o) => (o.product || '').toLowerCase().trim() === type)
        .reduce((sum, o) => sum + toNumber(o.amount), 0);

    const productRevenue: ProductRevenueItem[] = [
      { label: 'Beton', value: sumByProduct('beton'), color: '#C2410C' },
      { label: 'Batu', value: sumByProduct('batu'), color: '#1D5FA8' },
      { label: 'Hotmix', value: sumByProduct('hotmix'), color: '#0F6B3A' },
    ];

    const dailyRevenue: DailyRevenuePoint[] = buildChartSeries(
      filteredOrders,
      bounds.start,
      bounds.end,
      bounds.bucketMode
    );

    const endMonthKey = toISODate(bounds.end).slice(0, 7);
    const prevMonthDate = new Date(bounds.end.getFullYear(), bounds.end.getMonth() - 1, 1);
    const prevMonthKey = toISODate(prevMonthDate).slice(0, 7);
    const monthlyOrders = filteredOrders.filter((o) => o.date.startsWith(endMonthKey)).length;
    const prevMonthlyOrders = allOrders.filter((o) => o.date.startsWith(prevMonthKey)).length;
    const monthlyDelta = calcDelta(monthlyOrders, prevMonthlyOrders);

    return {
      dateRangeLabel: formatDateRangeLabel(bounds.start, bounds.end),
      totalOrders,
      ordersDelta,
      monthlyOrders,
      monthlyDelta,
      totalRevenue,
      revenueDelta,
      pendingOrders,
      submittedOrders,
      productRevenue,
      dailyRevenue,
      recentOrders: filteredOrders,
    };
  }, [allOrders, period, customRange]);

  const handleNavigate = (id: string) => {
    const routes: Record<string, string> = {
      overview: '/dashboard',
      analytics: '/analytics',
      orders: '/orders',
      'hotmix-orders': '/hotmix-orders',
      'batu-orders': '/batu-orders',
      customers: '/customers',
      suppliers: '/suppliers',
      products: '/products',
      'products-hotmix': '/products-hotmix',
      'products-batu': '/products-batu',
      reports: '/reports',
      team: '/team',
      settings: '/settings',
      'activity-logs': '/activity-logs',
    };
    if (routes[id]) window.location.href = routes[id];
  };

  return (
    <AppDashboardShell
      workspace={{ name: 'PO Material HBP', plan: 'Ingat Batu, Ingat Hulu Batu' }}
      user={{ name: 'Admin User', email: 'admin@pomaterial.co.id' }}
      orders={[]}
      getSeries={sampleDashboardSeries}
      defaultRange="7d"
      currency="IDR"
      locale="id-ID"
      theme="auto"
      defaultCollapsed={false}
      defaultActive="overview"
      onNavigate={handleNavigate}
      onRangeChange={(range) => setPeriod(range as typeof period)}
      customContent={
        <div className="space-y-6">
          {loading && <PageLoading message="Memuat data dashboard..." />}

          {!loading && stats && (
            <>
              <Header
                period={period}
                onPeriodChange={setPeriod}
                customRange={customRange}
                onCustomRangeChange={setCustomRange}
                dateRange={periodData.dateRangeLabel}
              />

              <AlertBanner
                pending={periodData.pendingOrders}
                submitted={periodData.submittedOrders}
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <KpiCard
                  label="Total Pesanan"
                  value={periodData.totalOrders.toString()}
                  delta={periodData.ordersDelta}
                  icon={<ShoppingBag className="h-5 w-5" />}
                  iconBg="bg-orange-100"
                  iconColor="text-orange-600"
                />
                <KpiCard
                  label="Pesanan Bulan Ini"
                  value={periodData.monthlyOrders.toString()}
                  delta={periodData.monthlyDelta}
                  icon={<Calendar className="h-5 w-5" />}
                  iconBg="bg-blue-100"
                  iconColor="text-blue-600"
                />
                <KpiCard
                  label="Pendapatan Total"
                  value={formatCurrency(periodData.totalRevenue)}
                  delta={periodData.revenueDelta}
                  icon={<TrendingUp className="h-5 w-5" />}
                  iconBg="bg-green-100"
                  iconColor="text-green-600"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.8fr,1fr]">
                <RevenueChart data={periodData.dailyRevenue} total={periodData.totalRevenue} />
                <ProductRevenue data={periodData.productRevenue} />
              </div>

              <OrdersTable orders={periodData.recentOrders} />
            </>
          )}

          {!loading && !stats && (
            <div className="rounded-[18px] border border-[#EFE4D4] bg-white p-8 text-center text-[#6B5B4E]">
              <p>Gagal memuat data dashboard. Silakan refresh halaman.</p>
            </div>
          )}
        </div>
      }
    />
  );
}
