'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { toShortTime } from '@/features/pricing-policy/utils/pricingHelpers';
import { operationsCalendarApi } from '../api/operationsCalendarApi';
import { ManageBookingItemResponse } from '../types';
import { extractBookingCode } from '../utils/scheduleHelpers';

interface QuickCheckInBarProps {
  onLookupFound: (booking: ManageBookingItemResponse) => void;
  onCheckedIn: (booking: ManageBookingItemResponse) => void;
}

interface BarcodeDetectorLike {
  detect(source: ImageBitmapSource): Promise<Array<{ rawValue?: string }>>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
}

function getBarcodeDetectorCtor(): BarcodeDetectorCtor | null {
  if (typeof window === 'undefined') return null;
  const candidate = (
    window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
  ).BarcodeDetector;
  return typeof candidate === 'function' ? candidate : null;
}

export function QuickCheckInBar({
  onLookupFound,
  onCheckedIn,
}: QuickCheckInBarProps) {
  const [rawCode, setRawCode] = useState('');
  const [busyAction, setBusyAction] = useState<'lookup' | 'checkin' | null>(
    null,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] =
    useState<ManageBookingItemResponse | null>(null);

  const [cameraSupported, setCameraSupported] = useState(false);
  const [isScanningQr, setIsScanningQr] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const supported =
      Boolean(getBarcodeDetectorCtor()) &&
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia);
    setCameraSupported(supported);
  }, []);

  const stopCamera = useCallback(() => {
    if (rafRef.current != null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanningQr(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const runLookup = useCallback(
    async (inputValue: string) => {
      const code = extractBookingCode(inputValue);
      if (!code) {
        setErrorMsg('Vui lòng nhập hoặc quét mã đơn đặt chỗ (VD: DC-AB12CD34).');
        return;
      }
      setErrorMsg(null);
      setSuccessInfo(null);
      setBusyAction('lookup');
      try {
        const found = await operationsCalendarApi.lookupByCode(code);
        setRawCode(found.code);
        onLookupFound(found);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Không tìm thấy đơn đặt chỗ theo mã đã nhập.',
        );
      } finally {
        setBusyAction(null);
      }
    },
    [onLookupFound],
  );

  const runCheckIn = async (event?: FormEvent) => {
    event?.preventDefault();
    const code = extractBookingCode(rawCode);
    if (!code) {
      setErrorMsg('Vui lòng nhập hoặc quét mã đơn đặt chỗ (VD: DC-AB12CD34).');
      return;
    }
    setErrorMsg(null);
    setSuccessInfo(null);
    setBusyAction('checkin');
    try {
      const checked = await operationsCalendarApi.checkInByCode(code);
      setRawCode('');
      setSuccessInfo(checked);
      onCheckedIn(checked);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Không thể check-in đơn đặt chỗ này.',
      );
    } finally {
      setBusyAction(null);
    }
  };

  const startCameraScan = async () => {
    const DetectorCtor = getBarcodeDetectorCtor();
    if (!DetectorCtor || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Trình duyệt hiện tại chưa hỗ trợ quét QR bằng camera. Bạn có thể dùng máy quét mã vạch USB hoặc nhập tay mã đơn.',
      );
      return;
    }
    setCameraError(null);
    setErrorMsg(null);
    setIsScanningQr(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      const detector = new DetectorCtor({ formats: ['qr_code'] });

      const scanFrame = async () => {
        const currentVideo = videoRef.current;
        if (!currentVideo || !streamRef.current) return;
        if (currentVideo.readyState >= 2) {
          try {
            const barcodes = await detector.detect(currentVideo);
            const firstValue = barcodes.find(item => item.rawValue)?.rawValue;
            if (firstValue) {
              const extracted = extractBookingCode(firstValue);
              stopCamera();
              setRawCode(extracted);
              void runLookup(extracted);
              return;
            }
          } catch {
            // Continue scanning next frame
          }
        }
        rafRef.current = window.requestAnimationFrame(() => {
          void scanFrame();
        });
      };

      rafRef.current = window.requestAnimationFrame(() => {
        void scanFrame();
      });
    } catch {
      stopCamera();
      setCameraError(
        'Không thể truy cập camera. Hãy cấp quyền camera cho trình duyệt hoặc nhập mã đơn trực tiếp.',
      );
    }
  };

  return (
    <section
      aria-label="Tra cứu và Check-in nhanh tại quầy"
      className="rounded-2xl bg-white border border-[#E2E8F0] p-4 sm:p-5 shadow-xs space-y-3"
    >
      <form
        onSubmit={runCheckIn}
        className="flex flex-col lg:flex-row lg:items-center gap-3"
      >
        <div className="flex-1 min-w-0">
          <label
            htmlFor="quick-checkin-code-input"
            className="block text-[12px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5"
          >
            Check-in nhanh bằng mã đơn hoặc quét QR
          </label>
          <div className="relative">
            <input
              id="quick-checkin-code-input"
              type="text"
              value={rawCode}
              onChange={e => {
                setRawCode(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Nhập hoặc quét mã vé (VD: DC-8K2M9X1Q) rồi nhấn Enter..."
              autoComplete="off"
              className="w-full h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white pl-4 pr-10 text-[14px] font-semibold text-[#0F172A] placeholder:font-normal placeholder:text-[#94A3B8] focus:outline-none focus:border-[#329DD2] focus:ring-2 focus:ring-[#329DD2]/20 transition-all"
            />
            {rawCode && (
              <button
                type="button"
                aria-label="Xóa mã đang nhập"
                onClick={() => {
                  setRawCode('');
                  setErrorMsg(null);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#0F172A] flex items-center justify-center cursor-pointer"
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:pt-5">
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void runLookup(rawCode)}
            className="h-[44px] rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-4 text-[13.5px] font-bold text-[#0F172A] transition-colors cursor-pointer disabled:opacity-60"
          >
            {busyAction === 'lookup' ? 'Đang tìm...' : 'Tra cứu đơn'}
          </button>

          <button
            type="submit"
            disabled={busyAction !== null}
            className="h-[44px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {busyAction === 'checkin' ? 'Đang check-in...' : 'Check-in ngay'}
          </button>

          {cameraSupported && (
            <button
              type="button"
              onClick={isScanningQr ? stopCamera : () => void startCameraScan()}
              className="h-[44px] rounded-xl border border-[#329DD2]/40 bg-[#EAF6FC] hover:bg-[#D8EFFB] px-3.5 text-[13px] font-bold text-[#1E7EB0] transition-colors cursor-pointer"
            >
              {isScanningQr ? 'Đóng camera' : 'Quét QR camera'}
            </button>
          )}
        </div>
      </form>

      {isScanningQr && (
        <div className="rounded-xl border border-[#329DD2]/40 bg-[#0F172A] p-3 flex flex-col sm:flex-row items-center gap-4">
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full sm:w-[260px] h-[180px] rounded-lg object-cover bg-black"
          />
          <div className="text-white space-y-2 text-[13px]">
            <p className="font-bold">Đưa mã QR trên vé khách vào khung camera</p>
            <p className="text-white/75">
              Hệ thống sẽ tự động nhận diện mã <code>DC-...</code> và mở chi tiết đơn để lễ tân xác nhận check-in.
            </p>
            <button
              type="button"
              onClick={stopCamera}
              className="h-[36px] rounded-lg bg-white/15 hover:bg-white/25 px-3.5 text-[12.5px] font-bold text-white cursor-pointer"
            >
              Dừng quét
            </button>
          </div>
        </div>
      )}

      {(errorMsg || cameraError) && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]"
        >
          {errorMsg || cameraError}
        </div>
      )}

      {successInfo && (
        <div
          role="status"
          className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#065F46]"
        >
          <div>
            <strong>Check-in thành công:</strong>{' '}
            <code className="font-extrabold">{successInfo.code}</code> ·{' '}
            {successInfo.customerName || 'Khách đặt lịch'} ·{' '}
            <strong>{successInfo.resourceName}</strong> (
            {toShortTime(successInfo.startTime)} –{' '}
            {toShortTime(successInfo.endTime)})
          </div>
          <button
            type="button"
            onClick={() => onLookupFound(successInfo)}
            className="font-bold text-[#047857] underline cursor-pointer"
          >
            Xem chi tiết
          </button>
        </div>
      )}
    </section>
  );
}
