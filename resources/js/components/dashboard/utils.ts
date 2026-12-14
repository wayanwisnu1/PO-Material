import type { CustomDateRange, Period } from './PeriodFilter';

export const toNumber = (v: any) => Number(v) || 0;

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

/**
 * Warna badge status PO. Kunci dinormalisasi ke huruf kecil dan
 * "submited" (typo legacy di DB) diperlakukan sama dengan "submitted".
 */
export const getStatusColor = (status: string) => {
  const key = (status || '').toLowerCase().trim();
  switch (key) {
    case 'draft': return 'bg-gray-100 text-gray-600 border-gray-200';
    case 'submitted':
    case 'submited': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'approved': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
    case 'received': return 'bg-teal-100 text-teal-800 border-teal-200';
    case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export interface Order {
  id: string;
  customer: string;
  product: string;
  status: string;
  location: string;
  date: string;
  amount: number;
}

const MONTHS_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return startOfDay(next);
}

export function parseISODate(value?: string | null): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d);
  return Number.isNaN(date.getTime()) ? null : startOfDay(date);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export type ChartBucketMode = 'day' | 'week' | 'month';

export interface PeriodBounds {
  start: Date;
  end: Date;
  prevStart: Date;
  prevEnd: Date;
  bucketMode: ChartBucketMode;
}

export function getPeriodBounds(
  period: Period,
  customRange?: CustomDateRange,
  referenceDate: Date = new Date()
): PeriodBounds {
  const today = startOfDay(referenceDate);

  if (period === 'custom') {
    const rawStart = parseISODate(customRange?.start) ?? addDays(today, -6);
    const rawEnd = parseISODate(customRange?.end) ?? today;
    const [start, end] = rawStart <= rawEnd ? [rawStart, rawEnd] : [rawEnd, rawStart];
    const spanDays = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
    const prevEnd = addDays(start, -1);
    const prevStart = addDays(prevEnd, -(spanDays - 1));
    const bucketMode: ChartBucketMode =
      spanDays <= 31 ? 'day' : spanDays <= 120 ? 'week' : 'month';
    return { start, end, prevStart, prevEnd, bucketMode };
  }

  if (period === '30d') {
    const end = today;
    const start = addDays(today, -29);
    const prevEnd = addDays(start, -1);
    const prevStart = addDays(prevEnd, -29);
    return { start, end, prevStart, prevEnd, bucketMode: 'day' };
  }

  if (period === '90d') {
    const end = today;
    const start = addDays(today, -89);
    const prevEnd = addDays(start, -1);
    const prevStart = addDays(prevEnd, -89);
    return { start, end, prevStart, prevEnd, bucketMode: 'week' };
  }

  if (period === '12m') {
    const end = today;
    const start = new Date(today.getFullYear(), today.getMonth() - 11, 1);
    const prevEnd = addDays(start, -1);
    const prevStart = new Date(prevEnd.getFullYear(), prevEnd.getMonth() - 11, 1);
    return { start, end, prevStart, prevEnd, bucketMode: 'month' };
  }

  // Default: '7d'
  const end = today;
  const start = addDays(today, -6);
  const prevEnd = addDays(start, -1);
  const prevStart = addDays(prevEnd, -6);
  return { start, end, prevStart, prevEnd, bucketMode: 'day' };
}

export function formatDateRangeLabel(start: Date, end: Date): string {
  const sDay = start.getDate();
  const sMonth = MONTHS_SHORT_ID[start.getMonth()];
  const sYear = start.getFullYear();

  const eDay = end.getDate();
  const eMonth = MONTHS_SHORT_ID[end.getMonth()];
  const eYear = end.getFullYear();

  if (sYear === eYear && start.getMonth() === end.getMonth() && sDay === eDay) {
    return `${sDay} ${sMonth} ${sYear}`;
  }
  if (sYear === eYear && start.getMonth() === end.getMonth()) {
    return `${sDay}–${eDay} ${eMonth} ${eYear}`;
  }
  if (sYear === eYear) {
    return `${sDay} ${sMonth} – ${eDay} ${eMonth} ${eYear}`;
  }
  return `${sDay} ${sMonth} ${sYear} – ${eDay} ${eMonth} ${eYear}`;
}

export function filterOrdersByRange(orders: Order[], start: Date, end: Date): Order[] {
  const startIso = toISODate(start);
  const endIso = toISODate(end);
  return orders.filter((o) => o.date >= startIso && o.date <= endIso);
}

export function buildChartSeries(
  orders: Order[],
  start: Date,
  end: Date,
  bucketMode: ChartBucketMode
): { label: string; value: number }[] {
  if (bucketMode === 'day') {
    const totals = new Map<string, number>();
    for (const o of orders) {
      totals.set(o.date, (totals.get(o.date) ?? 0) + toNumber(o.amount));
    }
    const points: { label: string; value: number }[] = [];
    for (let cursor = new Date(start); cursor <= end; cursor = addDays(cursor, 1)) {
      const iso = toISODate(cursor);
      const label = `${String(cursor.getDate()).padStart(2, '0')} ${MONTHS_SHORT_ID[cursor.getMonth()]}`;
      points.push({ label, value: totals.get(iso) ?? 0 });
    }
    return points;
  }

  if (bucketMode === 'week') {
    const buckets: { startIso: string; endIso: string; label: string; value: number }[] = [];
    for (let cursor = new Date(start); cursor <= end; cursor = addDays(cursor, 7)) {
      const bucketEnd = addDays(cursor, 6) <= end ? addDays(cursor, 6) : end;
      buckets.push({
        startIso: toISODate(cursor),
        endIso: toISODate(bucketEnd),
        label: `${String(cursor.getDate()).padStart(2, '0')} ${MONTHS_SHORT_ID[cursor.getMonth()]}`,
        value: 0,
      });
    }
    for (const o of orders) {
      const bucket = buckets.find((b) => o.date >= b.startIso && o.date <= b.endIso);
      if (bucket) bucket.value += toNumber(o.amount);
    }
    return buckets.map(({ label, value }) => ({ label, value }));
  }

  // 'month'
  const buckets: { key: string; label: string; value: number }[] = [];
  let cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  const endMonth = new Date(end.getFullYear(), end.getMonth(), 1);
  while (cursor <= endMonth) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`;
    const shortYear = String(cursor.getFullYear()).slice(-2);
    buckets.push({
      key,
      label: `${MONTHS_SHORT_ID[cursor.getMonth()]} ${shortYear}`,
      value: 0,
    });
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
  }
  for (const o of orders) {
    const key = o.date.slice(0, 7);
    const bucket = buckets.find((b) => b.key === key);
    if (bucket) bucket.value += toNumber(o.amount);
  }
  return buckets.map(({ label, value }) => ({ label, value }));
}

export function calcDelta(current: number, previous: number): number | null {
  if (previous === 0 && current === 0) return 0;
  if (previous === 0) return 100;
  return ((current - previous) / previous) * 100;
}
