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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[16px] font-extrabold text-[#14213D]">
            Giờ mở cửa trong tuần
          </h3>
          <p className="text-[13px] text-[#4F5F75]">
            Bật các ngày cơ sở hoạt động và chọn khung giờ mở – đóng cửa.
          </p>
        </div>
        <button
          type="button"
          onClick={applyMondayToAll}
          className="border-2 border-[#14213D] bg-white px-3 py-1.5 text-[12px] font-bold text-[#14213D] hover:bg-[#EEF2F6] cursor-pointer"
        >
          Áp dụng giờ Thứ 2 cho cả tuần
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="border-2 border-[#B42318] bg-[#FEF3F2] px-3.5 py-2.5 text-[13px] font-semibold text-[#B42318]"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="border-2 border-[#14213D] bg-[#E8F7EE] px-3.5 py-2.5 text-[13px] font-semibold text-[#0F5132]"
        >
          {successMessage}
        </div>
      )}

      <div className="border-2 border-[#14213D] divide-y divide-[#CBD5E1] bg-white">
        {rows.map(row => {
          const isTimeInvalid = row.isOpen && row.openTime >= row.closeTime;
          return (
            <div
              key={row.dayOfWeek}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3"
            >
              <label className="inline-flex items-center gap-3 min-w-[140px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={row.isOpen}
                  onChange={e =>
                    updateRow(row.dayOfWeek, { isOpen: e.target.checked })
                  }
                  aria-label={`Mở cửa ${row.label}`}
                  className="h-4 w-4 accent-[#2446D8] cursor-pointer"
                />
                <span className="text-[14px] font-bold text-[#14213D]">
                  {row.label}
                </span>
              </label>

              {row.isOpen ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-[#4F5F75]">
                      Từ
                    </span>
                    <input
                      type="time"
                      value={row.openTime}
                      onChange={e =>
                        updateRow(row.dayOfWeek, { openTime: e.target.value })
                      }
                      aria-label={`Giờ mở cửa ${row.label}`}
                      className={`h-[38px] px-2.5 border-2 bg-white text-[13px] font-semibold text-[#14213D] focus:outline-none focus:border-[#2446D8] ${
                        isTimeInvalid ? 'border-[#B42318]' : 'border-[#14213D]'
                      }`}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-[#4F5F75]">
                      đến
                    </span>
                    <input
                      type="time"
                      value={row.closeTime}
                      onChange={e =>
                        updateRow(row.dayOfWeek, { closeTime: e.target.value })
                      }
                      aria-label={`Giờ đóng cửa ${row.label}`}
                      className={`h-[38px] px-2.5 border-2 bg-white text-[13px] font-semibold text-[#14213D] focus:outline-none focus:border-[#2446D8] ${
                        isTimeInvalid ? 'border-[#B42318]' : 'border-[#14213D]'
                      }`}
                    />
                  </div>
                  {isTimeInvalid && (
                    <span className="text-[12px] font-semibold text-[#B42318]">
                      Giờ mở phải sớm hơn giờ đóng
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[13px] font-semibold text-[#64748B]">
                  Nghỉ cả ngày
                </span>
              )}
            </div>
          );
        })}
      </div>

      {showSaveButton && onSave && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="h-[46px] px-6 bg-[#2446D8] hover:bg-[#1D39B8] text-white border-2 border-[#14213D] shadow-[4px_4px_0_#14213D] text-[14px] font-bold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Đang lưu giờ mở cửa...' : 'Lưu giờ mở cửa'}
          </button>
        </div>
      )}
    </div>
  );
}
