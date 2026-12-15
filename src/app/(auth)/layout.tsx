"use client";

import BookingBrandMark from "@/components/common/BookingBrandMark";
import { useTokenStore } from "@/stores/tokenStore";
import { useUserStore } from "@/stores/userStore";

export default function AuthRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user } = useUserStore();
  const { logoutUser } = useTokenStore();

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#14213D] flex flex-col">
      <header className="bg-[#F4F8FB] border-b-2 border-[#14213D]">
        <div className="max-w-[1224px] mx-auto h-[64px] md:h-[70px] px-5 sm:px-6 flex items-center justify-between">
          <BookingBrandMark />
          {user && (
            <div className="flex items-center gap-4 text-[13px]">
              <span className="font-semibold text-[#14213D]">
                {user.email || user.fullName}
              </span>
              <button
                type="button"
                onClick={logoutUser}
                className="border-2 border-[#14213D] bg-white px-3.5 py-1.5 font-semibold text-[#14213D] cursor-pointer hover:bg-[#EEF2F6]"
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
