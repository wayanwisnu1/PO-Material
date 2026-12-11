import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Check, ChevronDown } from 'lucide-react';

export type Period = '7d' | '30d' | '90d' | '12m' | 'custom';

export interface CustomDateRange {
  start: string;
  end: string;
}

interface PeriodFilterProps {
  selected: Period;
  onChange: (period: Period) => void;
  customRange?: CustomDateRange;
  onCustomRangeChange?: (range: CustomDateRange) => void;
}

const PERIODS: { id: Exclude<Period, 'custom'>; label: string }[] = [
  { id: '7d', label: '7 Hari Terakhir' },
  { id: '30d', label: '30 Hari Terakhir' },
  { id: '90d', label: '90 Hari Terakhir' },
  { id: '12m', label: '12 Bulan Terakhir' },
];

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function formatCompactDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS_SHORT[m - 1]} ${y}`;
}

function getDefaultCustomRange(): CustomDateRange {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  const toISO = (dt: Date) => {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };
  return { start: toISO(start), end: toISO(end) };
}

export function PeriodFilter({
  selected,
  onChange,
  customRange,
  onCustomRangeChange,
}: PeriodFilterProps) {
  const [open, setOpen] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const defaults = getDefaultCustomRange();
  const [draftStart, setDraftStart] = useState(customRange?.start ?? defaults.start);
  const [draftEnd, setDraftEnd] = useState(customRange?.end ?? defaults.end);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (customRange?.start) setDraftStart(customRange.start);
    if (customRange?.end) setDraftEnd(customRange.end);
  }, [customRange?.start, customRange?.end]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setShowCustomForm(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setShowCustomForm(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeLabel =
    selected === 'custom'
      ? customRange?.start && customRange?.end
        ? `${formatCompactDate(customRange.start)} – ${formatCompactDate(customRange.end)}`
        : 'Custom Date Range'
      : PERIODS.find((p) => p.id === selected)?.label ?? '7 Hari Terakhir';

  const handleSelectPreset = (id: Exclude<Period, 'custom'>) => {
    onChange(id);
    setShowCustomForm(false);
    setOpen(false);
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftStart || !draftEnd) return;
    const [start, end] = draftStart <= draftEnd ? [draftStart, draftEnd] : [draftEnd, draftStart];
    onCustomRangeChange?.({ start, end });
    onChange('custom');
    setShowCustomForm(false);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block self-start md:self-auto">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          if (open) setShowCustomForm(false);
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex h-9 items-center gap-2 rounded-lg border bg-white px-3 text-[13px] font-medium text-[#2A211B] shadow-[0_1px_2px_rgba(42,33,27,0.05)] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C2410C]/30 ${
          open
            ? 'border-[#C2410C]/60 ring-1 ring-[#C2410C]/15'
            : 'border-[#E5DDD3] hover:border-[#D3C7B8]'
        }`}
      >
        <Calendar className="h-4 w-4 shrink-0 text-[#6B5B4E]" aria-hidden="true" />
        <span className="whitespace-nowrap">{activeLabel}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#6B5B4E] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Pilih periode dashboard"
          className="absolute left-0 top-[calc(100%+6px)] z-50 w-64 rounded-lg border border-[#E5DDD3] bg-white p-1.5 shadow-[0_4px_16px_rgba(42,33,27,0.08)] sm:left-auto sm:right-0"
        >
          <div className="flex flex-col gap-0.5">
            {PERIODS.map((p) => {
              const isActive = selected === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => handleSelectPreset(p.id)}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-[13px] transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#FFF7ED] font-semibold text-[#C2410C]'
                      : 'font-medium text-[#2A211B] hover:bg-[#FAF7F3]'
                  }`}
                >
                  <span>{p.label}</span>
                  {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-[#C2410C]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {onCustomRangeChange && (
            <>
              <div className="my-1.5 border-t border-[#F0EAE1]" />
              <button
                type="button"
                role="option"
                aria-selected={selected === 'custom'}
                onClick={() => setShowCustomForm((prev) => !prev)}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-[13px] transition-colors duration-150 ${
                  selected === 'custom'
                    ? 'bg-[#FFF7ED] font-semibold text-[#C2410C]'
                    : 'font-medium text-[#2A211B] hover:bg-[#FAF7F3]'
                }`}
              >
                <span>Custom Date Range</span>
                {selected === 'custom' && (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#C2410C]" aria-hidden="true" />
                )}
              </button>

              {showCustomForm && (
                <form
                  onSubmit={handleApplyCustom}
                  className="mt-1.5 space-y-2 border-t border-[#F0EAE1] px-2 pb-1 pt-2"
                >
                  <div className="grid grid-cols-1 gap-2">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-[#6B5B4E]">
                        Dari Tanggal
                      </span>
                      <input
                        type="date"
                        value={draftStart}
                        onChange={(e) => setDraftStart(e.target.value)}
                        required
                        className="w-full rounded-md border border-[#E5DDD3] bg-white px-2.5 py-1.5 text-xs text-[#2A211B] focus:border-[#C2410C] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-[#6B5B4E]">
                        Sampai Tanggal
                      </span>
                      <input
                        type="date"
                        value={draftEnd}
                        onChange={(e) => setDraftEnd(e.target.value)}
                        required
                        className="w-full rounded-md border border-[#E5DDD3] bg-white px-2.5 py-1.5 text-xs text-[#2A211B] focus:border-[#C2410C] focus:outline-none"
                      />
                    </label>
                  </div>
                  <div className="flex items-center justify-end gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setShowCustomForm(false)}
                      className="rounded-md px-2.5 py-1 text-xs font-medium text-[#6B5B4E] hover:text-[#2A211B]"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded-md bg-[#C2410C] px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-[#9A3412]"
                    >
                      Terapkan
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
