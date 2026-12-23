// CHỈ DÙNG scss hoặc TAILWIND! component này bọc toàn bộ app

import { FallbackProps, getErrorMessage } from 'react-error-boundary';

interface ErrorBoundaryFallbackProps extends FallbackProps {
  title?: string;
}

export default function ErrorBoundaryFallback({
  title,
  error,
  resetErrorBoundary,
}: ErrorBoundaryFallbackProps) {
  const errorMessage = getErrorMessage(error) ?? 'Đã xảy ra lỗi không mong muốn.';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-5 py-12">
      <div
        role="alert"
        className="w-full max-w-[480px] rounded-2xl bg-white border border-[#E2E8F0] shadow-sm p-7 text-center"
      >
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#B91C1C]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M12 7.5V13M12 16.5H12.01"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h1 className="mt-4 text-[20px] font-extrabold text-[#0F172A]">
          {title || 'Đã có sự cố xảy ra'}
        </h1>

        <pre className="mt-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-[12.5px] text-[#B91C1C] text-wrap text-left overflow-x-auto">
          {errorMessage}
        </pre>

        <button
          type="button"
          className="mt-5 inline-flex h-[44px] items-center justify-center rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] text-white px-6 text-[14px] font-bold shadow-xs transition-colors cursor-pointer"
          onClick={resetErrorBoundary}
        >
          Thử tải lại
        </button>
      </div>
    </div>
  );
}
