'use client';

import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ApiError } from '@/api/Fetcher';
import { ownerBankApi, publicPaymentApi } from '../api/paymentApi';
import { VenueBankAccountResponse, VietnamBankInfo } from '../types';

interface BankAccountFormValues {
  bankBin: string;
  bankAccountNo: string;
  bankAccountName: string;
}

const bankSchema: yup.ObjectSchema<BankAccountFormValues> = yup.object({
  bankBin: yup
    .string()
    .trim()
    .required('Vui lòng chọn ngân hàng hoặc nhập mã BIN 6 chữ số')
    .matches(/^\d{6}$/, 'Mã BIN ngân hàng phải gồm đúng 6 chữ số'),
  bankAccountNo: yup
    .string()
    .trim()
    .required('Vui lòng nhập số tài khoản ngân hàng')
    .matches(
      /^[A-Za-z0-9\s]{4,40}$/,
      'Số tài khoản chỉ gồm chữ hoặc số (4–32 ký tự)',
    ),
  bankAccountName: yup
    .string()
    .trim()
    .required('Vui lòng nhập tên chủ tài khoản')
    .min(2, 'Tên chủ tài khoản tối thiểu 2 ký tự')
    .max(100, 'Tên chủ tài khoản tối đa 100 ký tự'),
});

interface VenueBankAccountPanelProps {
  venueId: string;
  onUpdated?: (bank: VenueBankAccountResponse) => void;
}

export function VenueBankAccountPanel({
  venueId,
  onUpdated,
}: VenueBankAccountPanelProps) {
  const [banks, setBanks] = useState<VietnamBankInfo[]>([]);
  const [bankConfig, setBankConfig] = useState<VenueBankAccountResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BankAccountFormValues>({
    resolver: yupResolver(bankSchema),
    defaultValues: {
      bankBin: '',
      bankAccountNo: '',
      bankAccountName: '',
    },
  });

  const watchedBin = watch('bankBin');
  const watchedAccountNo = watch('bankAccountNo');
  const watchedAccountName = watch('bankAccountName');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [bankList, currentConfig] = await Promise.all([
        publicPaymentApi.listBanks(),
        ownerBankApi.getBankAccount(venueId),
      ]);
      setBanks(bankList);
      setBankConfig(currentConfig);
      reset({
        bankBin: currentConfig.bankBin ?? '',
        bankAccountNo: currentConfig.bankAccountNo ?? '',
        bankAccountName: currentConfig.bankAccountName ?? '',
      });
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Không thể tải cấu hình tài khoản ngân hàng.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [reset, venueId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSave = async (values: BankAccountFormValues) => {
    setSaveError(null);
    setSaveSuccess(null);
    try {
      const updated = await ownerBankApi.updateBankAccount(venueId, {
        bankBin: values.bankBin.trim(),
        bankAccountNo: values.bankAccountNo.trim(),
        bankAccountName: values.bankAccountName.trim(),
        version: bankConfig?.version,
      });
      setBankConfig(updated);
      reset({
        bankBin: updated.bankBin ?? '',
        bankAccountNo: updated.bankAccountNo ?? '',
        bankAccountName: updated.bankAccountName ?? '',
      });
      setSaveSuccess('Đã lưu tài khoản ngân hàng nhận thanh toán VietQR.');
      onUpdated?.(updated);
    } catch (err) {
      setSaveError(
        err instanceof ApiError
          ? err.message
          : 'Không thể cập nhật tài khoản ngân hàng.',
      );
    }
  };

  const handleClear = async () => {
    setSaveError(null);
    setSaveSuccess(null);
    setIsClearing(true);
    try {
      const cleared = await ownerBankApi.clearBankAccount(venueId);
      setBankConfig(cleared);
      reset({ bankBin: '', bankAccountNo: '', bankAccountName: '' });
      setConfirmClear(false);
      setSaveSuccess('Đã gỡ cấu hình tài khoản ngân hàng của cơ sở.');
      onUpdated?.(cleared);
    } catch (err) {
      setSaveError(
        err instanceof ApiError
          ? err.message
          : 'Không thể gỡ cấu hình ngân hàng.',
      );
    } finally {
      setIsClearing(false);
    }
  };

  const selectedBankInfo = banks.find(b => b.bin === watchedBin?.trim());

  const inputClass = (hasErr?: boolean) =>
    `w-full h-[44px] rounded-xl px-3.5 border bg-white text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-4 ${
      hasErr
        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
        : 'border-[#CBD5E1] focus:border-[#329DD2] focus:ring-[#329DD2]/15'
    }`;

  if (isLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Đang tải cấu hình ngân hàng"
        className="space-y-4"
      >
        <div className="h-28 rounded-2xl bg-[#F1F5F9] animate-pulse" />
        <div className="h-64 rounded-2xl bg-[#F1F5F9] animate-pulse" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5 space-y-3"
      >
        <p className="text-[14px] font-bold text-[#B91C1C]">{loadError}</p>
        <button
          type="button"
          onClick={() => void loadData()}
          className="h-[38px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white cursor-pointer"
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status & Live Bank Card Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-stretch">
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-bold ${
                  bankConfig?.configured
                    ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                    : 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    bankConfig?.configured ? 'bg-[#10B981]' : 'bg-[#F59E0B]'
                  }`}
                  aria-hidden="true"
                />
                {bankConfig?.configured
                  ? 'Đã liên kết VietQR'
                  : 'Chưa cấu hình tài khoản ngân hàng'}
              </span>
            </div>
            <h3 className="mt-3 text-[17px] font-extrabold text-[#0F172A]">
              Tài khoản ngân hàng nhận đặt cọc &amp; thanh toán
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569]">
              Khi cơ sở bật tỷ lệ đặt cọc trong tab{' '}
              <strong className="text-[#0F172A]">Giá &amp; Chính sách</strong>,
              hệ thống sẽ tự sinh mã <strong>VietQR động</strong> kèm số tiền và
              nội dung chứa mã đơn để khách quét ngay trong phiên giữ chỗ 10
              phút.
            </p>
          </div>
          <p className="text-[12px] text-[#64748B]">
            Chỉ tài khoản <strong>Chủ cơ sở (OWNER)</strong> mới có quyền chỉnh
            sửa thông tin ngân hàng. Nhân viên (STAFF) chỉ thao tác xác nhận thu
            tiền tại quầy.
          </p>
        </div>

        {/* Visual Bank Card Preview */}
        <div
          className="rounded-2xl p-5 text-white flex flex-col justify-between shadow-sm"
          style={{
            background:
              'linear-gradient(135deg, #329DD2 0%, #248EC4 58%, #166C9E 100%)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-bold uppercase tracking-wider text-white/85">
              VietQR 247 · Napas
            </span>
            <span className="rounded-lg bg-white/15 px-2.5 py-1 text-[12px] font-extrabold">
              {selectedBankInfo?.shortName ||
                bankConfig?.bankShortName ||
                (watchedBin ? `BIN ${watchedBin}` : 'Chưa chọn')}
            </span>
          </div>

          <div className="my-4">
            <p className="text-[11px] uppercase tracking-wider text-white/75">
              Số tài khoản
            </p>
            <p className="mt-0.5 font-mono text-[20px] font-extrabold tracking-wider">
              {watchedAccountNo?.trim()
                ? watchedAccountNo.replace(/\s+/g, '').toUpperCase()
                : '•••• •••• ••••'}
            </p>
          </div>

          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-white/75">
                Chủ tài khoản
              </p>
              <p className="mt-0.5 text-[14px] font-bold tracking-wide uppercase">
                {watchedAccountName?.trim() || 'CHƯA CẬP NHẬT'}
              </p>
            </div>
            <span className="text-[11.5px] font-semibold text-white/80">
              {watchedBin?.trim() || '------'}
            </span>
          </div>
        </div>
      </div>

      {/* Configuration Form */}
      <form
        onSubmit={handleSubmit(handleSave)}
        noValidate
        className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6 space-y-5"
      >
        {saveError && (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] font-semibold text-[#B91C1C]"
          >
            {saveError}
          </div>
        )}

        {saveSuccess && (
          <div
            role="status"
            className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-[13px] font-semibold text-[#047857]"
          >
            {saveSuccess}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label
              htmlFor="venue-bank-bin"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Ngân hàng (mã BIN Napas) <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="venue-bank-bin"
              {...register('bankBin')}
              className={inputClass(Boolean(errors.bankBin))}
            >
              <option value="">-- Chọn ngân hàng nhận chuyển khoản --</option>
              {banks.map(bank => (
                <option key={bank.bin} value={bank.bin}>
                  {bank.shortName} · {bank.fullName} ({bank.bin})
                </option>
              ))}
            </select>
            {errors.bankBin && (
              <p
                role="alert"
                className="mt-1 text-[12px] font-semibold text-[#B91C1C]"
              >
                {errors.bankBin.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="venue-bank-account-no"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Số tài khoản ngân hàng <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="venue-bank-account-no"
              type="text"
              placeholder="Ví dụ: 462005492005"
              {...register('bankAccountNo')}
              className={inputClass(Boolean(errors.bankAccountNo))}
            />
            {errors.bankAccountNo && (
              <p
                role="alert"
                className="mt-1 text-[12px] font-semibold text-[#B91C1C]"
              >
                {errors.bankAccountNo.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="venue-bank-account-name"
              className="block text-[13px] font-semibold text-[#0F172A] mb-1.5"
            >
              Tên chủ tài khoản (không dấu in hoa){' '}
              <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="venue-bank-account-name"
              type="text"
              placeholder="Ví dụ: LE ANH QUAN"
              {...register('bankAccountName')}
              className={`${inputClass(Boolean(errors.bankAccountName))} uppercase`}
            />
            {errors.bankAccountName && (
              <p
                role="alert"
                className="mt-1 text-[12px] font-semibold text-[#B91C1C]"
              >
                {errors.bankAccountName.message}
              </p>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div>
            {bankConfig?.configured &&
              (confirmClear ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isClearing}
                    onClick={() => void handleClear()}
                    className="h-[40px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] px-4 text-[13px] font-bold text-white cursor-pointer disabled:opacity-60"
                  >
                    {isClearing ? 'Đang gỡ...' : 'Xác nhận gỡ tài khoản'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="h-[40px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[13px] font-semibold text-[#475569] cursor-pointer"
                  >
                    Hủy
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="h-[40px] rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-4 text-[13px] font-semibold text-[#B91C1C] cursor-pointer"
                >
                  Gỡ tài khoản ngân hàng
                </button>
              ))}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-[44px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-6 text-[14px] font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? 'Đang lưu...' : 'Lưu tài khoản ngân hàng'}
          </button>
        </div>
      </form>
    </div>
  );
}
