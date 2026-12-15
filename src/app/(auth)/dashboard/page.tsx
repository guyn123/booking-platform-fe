"use client";

import { useEffect } from "react";
import Link from "next/link";
import BookingBrandMark from "@/components/common/BookingBrandMark";
import { useTokenStore } from "@/stores/tokenStore";
import { useUserStore } from "@/stores/userStore";

export default function DashboardPage() {
  const { user } = useUserStore();
  const { logoutUser } = useTokenStore();

  useEffect(() => {
    if (
      user?.email === "tina@tinasoft.com.vn" ||
      user?.fullName === "Tinasoft"
    ) {
      logoutUser();
    }
  }, [user, logoutUser]);

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F4F7FA] px-5 sm:px-6 py-10">
      <div className="max-w-[1100px] mx-auto">
        <div className="bg-white border-2 border-[#14213D] shadow-[6px_6px_0_#14213D] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <BookingBrandMark />
            <h1 className="mt-4 text-[24px] font-extrabold text-[#14213D]">
              Bảng quản lý lịch cơ sở
            </h1>
            <p className="mt-1 text-[14px] text-[#4F5F75]">
              {user
                ? `Đang đăng nhập với ${user.email || user.fullName}`
                : "Chưa có phiên đăng nhập đang hoạt động."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-[44px] items-center justify-center border-2 border-[#14213D] bg-white px-5 text-[14px] font-semibold text-[#14213D] hover:bg-[#EEF2F6]"
            >
              Về trang chủ
            </Link>
            {user ? (
              <button
                type="button"
                onClick={logoutUser}
                className="inline-flex h-[44px] items-center justify-center bg-[#14213D] px-5 text-[14px] font-semibold text-white cursor-pointer"
              >
                Đăng xuất
              </button>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-[44px] items-center justify-center bg-[#2446D8] border-2 border-[#14213D] px-5 text-[14px] font-semibold text-white"
              >
                Đăng nhập
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
