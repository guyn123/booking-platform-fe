'use client';

import { DayScheduleRow } from '../utils/venueHelpers';

interface OpeningHoursEditorProps {
  rows: DayScheduleRow[];
  onChange: (nextRows: DayScheduleRow[]) => void;
  onSave?: () => void;
  isSaving?: boolean;
  errorMessage?: string | null;
  successMessage?: string | null;
  showSaveButton?: boolean;
}

export function OpeningHoursEditor({
  rows,
  onChange,
  onSave,
  isSaving = false,
  errorMessage,
  successMessage,
  showSaveButton = false,
}: OpeningHoursEditorProps) {
  const updateRow = (
    dayOfWeek: number,
    patch: Partial<Pick<DayScheduleRow, 'isOpen' | 'openTime' | 'closeTime'>>,
  ) => {
    onChange(
      rows.map(row =>
        row.dayOfWeek === dayOfWeek ? { ...row, ...patch } : row,
      ),
    );
  };

  const applyMondayToAll = () => {
    const monday = rows.find(row => row.dayOfWeek === 1);
    if (!monday) {
      return;
    }
    onChange(
      rows.map(row => ({
        ...row,
        isOpen: monday.isOpen,
        openTime: monday.openTime,
        closeTime: monday.closeTime,
      })),
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[16px] font-extrabold text-[#0F172A]">
            Giờ mở cửa trong tuần
          </h3>
          <p className="text-[13px] text-[#475569] mt-0.5">
            Bật các ngày cơ sở hoạt động và chọn khung giờ mở – đóng cửa.
          </p>
        </div>
        <button
          type="button"
          onClick={applyMondayToAll}
          className="rounded-xl border border-[#329DD2]/30 bg-[#EAF6FC] hover:bg-[#D9EFFA] px-3.5 py-2 text-[12.5px] font-bold text-[#1E7EB0] transition-colors cursor-pointer"
        >
          Áp dụng giờ Thứ 2 cho cả tuần
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-semibold text-[#B91C1C]"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M8 4.8V8.5M8 11.2H8.01"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3 text-[13px] font-semibold text-[#059669]"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="7" fill="#10B981" />
            <path
              d="M5 8.2L7 10.2L11 6"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{successMessage}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] divide-y divide-[#E2E8F0] bg-white">
        {rows.map(row => {
          const isTimeInvalid = row.isOpen && row.openTime >= row.closeTime;
          return (
            <div
              key={row.dayOfWeek}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 transition-colors ${
                row.isOpen ? 'bg-white' : 'bg-[#F8FAFC]/80'
              }`}
            >
              <label className="inline-flex items-center gap-3 min-w-[140px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={row.isOpen}
                  onChange={e =>
                    updateRow(row.dayOfWeek, { isOpen: e.target.checked })
                  }
                  aria-label={`Mở cửa ${row.label}`}
                  className="h-4 w-4 rounded accent-[#329DD2] cursor-pointer"
                />
                <span
                  className={`text-[14px] font-bold ${
                    row.isOpen ? 'text-[#0F172A]' : 'text-[#64748B]'
                  }`}
                >
                  {row.label}
                </span>
              </label>

              {row.isOpen ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-[#64748B]">
                      Từ
                    </span>
                    <input
                      type="time"
                      value={row.openTime}
                      onChange={e =>
                        updateRow(row.dayOfWeek, { openTime: e.target.value })
                      }
                      aria-label={`Giờ mở cửa ${row.label}`}
                      className={`h-[38px] rounded-xl px-3 border bg-white text-[13px] font-semibold text-[#0F172A] focus:outline-none focus:ring-3 ${
                        isTimeInvalid
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                          : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
                      }`}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-[#64748B]">
                      đến
                    </span>
                    <input
                      type="time"
                      value={row.closeTime}
                      onChange={e =>
                        updateRow(row.dayOfWeek, { closeTime: e.target.value })
                      }
                      aria-label={`Giờ đóng cửa ${row.label}`}
                      className={`h-[38px] rounded-xl px-3 border bg-white text-[13px] font-semibold text-[#0F172A] focus:outline-none focus:ring-3 ${
                        isTimeInvalid
                          ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                          : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
                      }`}
                    />
                  </div>
                  {isTimeInvalid && (
                    <span className="text-[12px] font-semibold text-[#B91C1C]">
                      Giờ mở phải sớm hơn giờ đóng
                    </span>
                  )}
                </div>
              ) : (
                <span className="inline-flex self-start sm:self-auto rounded-full bg-[#F1F5F9] px-3 py-1 text-[12px] font-semibold text-[#64748B]">
                  Nghỉ cả ngày
                </span>
              )}
            </div>
          );
        })}
      </div>

      {showSaveButton && onSave && (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="h-[46px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] text-white px-6 text-[14px] font-bold shadow-sm shadow-[#329DD2]/25 transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {isSaving ? 'Đang lưu giờ mở cửa...' : 'Lưu giờ mở cửa'}
          </button>
        </div>
      )}
    </div>
  );
}
