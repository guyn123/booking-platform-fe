"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as UserApi from "@/api/UserApi";
import BookingBrandMark from "@/components/common/BookingBrandMark";
import { useTokenStore } from "@/stores/tokenStore";
import { useUserStore } from "@/stores/userStore";

export default function LoginPage() {
  const router = useRouter();
  const { user } = useUserStore();
  const { loginUser, logoutUser } = useTokenStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (
      user?.email === "tina@tinasoft.com.vn" ||
      user?.fullName === "Tinasoft"
    ) {
      logoutUser();
    }
  }, [user, logoutUser]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    try {
      const loginResponse = await UserApi.loginUser({ email });
      loginUser(loginResponse);
      router.push("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FA] flex flex-col">
      <header className="bg-[#F4F8FB] border-b-2 border-[#14213D]">
        <div className="max-w-[1224px] mx-auto h-[64px] md:h-[70px] px-5 sm:px-6 flex items-center justify-between">
          <BookingBrandMark />
          <Link
            href="/"
            className="text-[14px] font-semibold text-[#14213D] hover:text-[#2446D8] transition-colors"
          >
            Quay lại trang chủ
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[440px] bg-white border-2 border-[#14213D] shadow-[8px_8px_0_#14213D] p-6 sm:p-8">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <span
              className="inline-block w-6 h-[2px] bg-[#2446D8]"
              aria-hidden="true"
            />
            <span className="text-[12px] font-bold text-[#2446D8]">
              Dành cho chủ cơ sở
            </span>
          </div>

          <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-[#14213D]">
            Đăng nhập ĐặtChỗ
          </h1>
          <p className="mt-2 text-[14px] text-[#4F5F75]">
            Quản lý lịch sân, giờ trống và lượt đặt của cơ sở tại một nơi.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-[13px] font-bold text-[#14213D] mb-1.5"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="quanly@cosocuaban.vn"
                className="w-full h-[46px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[13px] font-bold text-[#14213D] mb-1.5"
              >
                Mật khẩu
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-[46px] px-3.5 border-2 border-[#14213D] bg-white text-[14px] text-[#14213D] focus:outline-none focus:border-[#2446D8]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-[48px] bg-[#2446D8] hover:bg-[#1D39B8] text-white border-2 border-[#14213D] shadow-[4px_4px_0_#14213D] text-[14px] font-bold transition-all cursor-pointer disabled:opacity-60"
            >
              {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
