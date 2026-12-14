import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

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

const MONTHS_FULL_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const MONTHS_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const WEEKDAYS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseISO(iso?: string | null): Date | null {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

/** Format tanggal ke DD MMM YYYY (contoh: 05 Des 2026) */
function formatDisplayDate(iso?: string | null): string {
  const dt = parseISO(iso);
  if (!dt) return 'Pilih tanggal';
  const day = String(dt.getDate()).padStart(2, '0');
  return `${day} ${MONTHS_SHORT_ID[dt.getMonth()]} ${dt.getFullYear()}`;
}

function getDefaultCustomRange(): CustomDateRange {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  return { start: toISO(start), end: toISO(end) };
}

interface CalendarPopupProps {
  selectedDate: string | null;
  rangeStart: string | null;
  rangeEnd: string | null;
  minDate?: string | null;
  maxDate?: string | null;
  ariaLabel: string;
  onSelect: (iso: string) => void;
}

function CalendarPopup({
  selectedDate,
  rangeStart,
  rangeEnd,
  minDate,
  maxDate,
  ariaLabel,
  onSelect,
}: CalendarPopupProps) {
  const initialDate = parseISO(selectedDate) ?? parseISO(rangeStart) ?? parseISO(rangeEnd) ?? new Date();
  const [viewMonth, setViewMonth] = useState<Date>(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
  );

  useEffect(() => {
    const target = parseISO(selectedDate);
    if (target) {
      setViewMonth(new Date(target.getFullYear(), target.getMonth(), 1));
    }
  }, [selectedDate]);

  const todayIso = toISO(new Date());

  const cells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    // Monday = 0, ..., Sunday = 6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const items: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i++) items.push(null);
    for (let d = 1; d <= daysInMonth; d++) items.push(new Date(year, month, d));
    while (items.length % 7 !== 0) items.push(null);
    return items;
  }, [viewMonth]);

  return (
    <div
      role="dialog"
      aria-label={ariaLabel}
      className="absolute left-0 top-[calc(100%+6px)] z-50 w-[264px] max-w-[calc(100vw-2rem)] rounded-lg border border-[#E5DDD3] bg-white p-3 shadow-[0_6px_20px_rgba(42,33,27,0.12)]"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <button
          type="button"
          aria-label="Bulan sebelumnya"
          onClick={() =>
            setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
          }
          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E5DDD3] text-[#6B5B4E] transition-colors hover:bg-[#FAF7F3] hover:text-[#2A211B]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-[13px] font-semibold text-[#2A211B]">
          {MONTHS_FULL_ID[viewMonth.getMonth()]} {viewMonth.getFullYear()}
        </span>
        <button
          type="button"
          aria-label="Bulan berikutnya"
          onClick={() =>
            setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
          }
          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E5DDD3] text-[#6B5B4E] transition-colors hover:bg-[#FAF7F3] hover:text-[#2A211B]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center">
        {WEEKDAYS_ID.map((day) => (
          <span
            key={day}
            className="py-1 text-[11px] font-medium text-[#6B5B4E]"
          >
            {day}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-0.5">
        {cells.map((date, idx) => {
          if (!date) {
            return <span key={`empty-${idx}`} className="h-8" />;
          }

          const iso = toISO(date);
          const isDisabled =
            Boolean(minDate && iso < minDate) || Boolean(maxDate && iso > maxDate);
          const isStart = rangeStart === iso;
          const isEnd = rangeEnd === iso;
          const isSelected = selectedDate === iso || isStart || isEnd;
          const isInRange =
            Boolean(rangeStart && rangeEnd && iso > rangeStart && iso < rangeEnd);
          const isToday = iso === todayIso;

          let cellClass = 'text-[#2A211B] hover:bg-[#FAF7F3] rounded-md';
          if (isDisabled) {
            cellClass = 'text-[#C7BEB4] cursor-not-allowed';
          } else if (isSelected) {
            cellClass = 'bg-[#C2410C] text-white font-semibold rounded-md';
          } else if (isInRange) {
            cellClass = 'bg-[#FFF7ED] text-[#9A3412] font-medium rounded-md';
          } else if (isToday) {
            cellClass =
              'text-[#C2410C] font-semibold ring-1 ring-inset ring-[#C2410C]/40 hover:bg-[#FFF7ED] rounded-md';
          }

          return (
            <button
              key={iso}
              type="button"
              disabled={isDisabled}
              aria-label={formatDisplayDate(iso)}
              aria-pressed={isSelected}
              onClick={() => onSelect(iso)}
              className={`flex h-8 w-full items-center justify-center text-xs transition-colors duration-100 ${cellClass}`}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PeriodFilter({
  selected,
  onChange,
  customRange,
  onCustomRangeChange,
}: PeriodFilterProps) {
  const [open, setOpen] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [activeCalendar, setActiveCalendar] = useState<'start' | 'end' | null>(null);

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
        setActiveCalendar(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (activeCalendar) {
          setActiveCalendar(null);
        } else {
          setOpen(false);
          setShowCustomForm(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, activeCalendar]);

  const activeLabel =
    selected === 'custom'
      ? customRange?.start && customRange?.end
        ? `${formatDisplayDate(customRange.start)} – ${formatDisplayDate(customRange.end)}`
        : 'Custom Date Range'
      : PERIODS.find((p) => p.id === selected)?.label ?? '7 Hari Terakhir';

  const handleSelectPreset = (id: Exclude<Period, 'custom'>) => {
    onChange(id);
    setActiveCalendar(null);
    setShowCustomForm(false);
    setOpen(false);
  };

  const handleApplyCustom = () => {
    if (!draftStart || !draftEnd || draftStart > draftEnd) return;
    onCustomRangeChange?.({ start: draftStart, end: draftEnd });
    onChange('custom');
    setActiveCalendar(null);
    setShowCustomForm(false);
    setOpen(false);
  };

  const handleResetCustom = () => {
    const resetDefaults = getDefaultCustomRange();
    setDraftStart(resetDefaults.start);
    setDraftEnd(resetDefaults.end);
    setActiveCalendar(null);
    onCustomRangeChange?.(resetDefaults);
    onChange('7d');
  };

  const isRangeInvalid = Boolean(draftStart && draftEnd && draftStart > draftEnd);

  return (
    <div ref={containerRef} className="relative inline-block self-start md:self-auto">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => {
            const next = !prev;
            if (!next) {
              setShowCustomForm(false);
              setActiveCalendar(null);
            } else if (selected === 'custom') {
              setShowCustomForm(true);
            }
            return next;
          });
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
          className="absolute left-0 top-[calc(100%+6px)] z-50 w-[296px] rounded-lg border border-[#E5DDD3] bg-white p-1.5 shadow-[0_4px_16px_rgba(42,33,27,0.08)] sm:left-auto sm:right-0"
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
                onClick={() => {
                  setShowCustomForm((prev) => !prev);
                  setActiveCalendar(null);
                }}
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
                <div className="mt-1.5 space-y-2.5 border-t border-[#F0EAE1] px-2 pb-1.5 pt-2.5">
                  <div className="relative">
                    <span className="mb-1 block text-[11px] font-medium text-[#6B5B4E]">
                      Dari Tanggal
                    </span>
                    <button
                      type="button"
                      aria-label="Dari Tanggal"
                      aria-expanded={activeCalendar === 'start'}
                      onClick={() =>
                        setActiveCalendar((prev) => (prev === 'start' ? null : 'start'))
                      }
                      className={`flex h-9 w-full items-center justify-between rounded-md border bg-white px-2.5 text-left text-xs font-medium text-[#2A211B] transition-colors ${
                        activeCalendar === 'start'
                          ? 'border-[#C2410C] ring-1 ring-[#C2410C]/20'
                          : 'border-[#E5DDD3] hover:border-[#D3C7B8]'
                      }`}
                    >
                      <span>{formatDisplayDate(draftStart)}</span>
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B5B4E]" aria-hidden="true" />
                    </button>

                    {activeCalendar === 'start' && (
                      <CalendarPopup
                        selectedDate={draftStart}
                        rangeStart={draftStart}
                        rangeEnd={draftEnd}
                        maxDate={draftEnd}
                        ariaLabel="Kalender Dari Tanggal"
                        onSelect={(iso) => {
                          setDraftStart(iso);
                          setActiveCalendar(null);
                        }}
                      />
                    )}
                  </div>

                  <div className="relative">
                    <span className="mb-1 block text-[11px] font-medium text-[#6B5B4E]">
                      Sampai Tanggal
                    </span>
                    <button
                      type="button"
                      aria-label="Sampai Tanggal"
                      aria-expanded={activeCalendar === 'end'}
                      onClick={() =>
                        setActiveCalendar((prev) => (prev === 'end' ? null : 'end'))
                      }
                      className={`flex h-9 w-full items-center justify-between rounded-md border bg-white px-2.5 text-left text-xs font-medium text-[#2A211B] transition-colors ${
                        activeCalendar === 'end'
                          ? 'border-[#C2410C] ring-1 ring-[#C2410C]/20'
                          : 'border-[#E5DDD3] hover:border-[#D3C7B8]'
                      }`}
                    >
                      <span>{formatDisplayDate(draftEnd)}</span>
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6B5B4E]" aria-hidden="true" />
                    </button>

                    {activeCalendar === 'end' && (
                      <CalendarPopup
                        selectedDate={draftEnd}
                        rangeStart={draftStart}
                        rangeEnd={draftEnd}
                        minDate={draftStart}
                        ariaLabel="Kalender Sampai Tanggal"
                        onSelect={(iso) => {
                          setDraftEnd(iso);
                          setActiveCalendar(null);
                        }}
                      />
                    )}
                  </div>

                  {isRangeInvalid && (
                    <p className="text-[11px] font-medium text-red-600">
                      Tanggal mulai tidak boleh lebih besar dari tanggal akhir.
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={handleResetCustom}
                      className="rounded-md border border-[#E5DDD3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#6B5B4E] transition-colors hover:bg-[#FAF7F3] hover:text-[#2A211B]"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      disabled={isRangeInvalid}
                      onClick={handleApplyCustom}
                      className="rounded-md bg-[#C2410C] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Terapkan
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
