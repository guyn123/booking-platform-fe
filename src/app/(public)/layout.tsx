import { Plus_Jakarta_Sans as PlusJakartaSans } from "next/font/google";
import type { Metadata } from "next";

const plusJakartaSans = PlusJakartaSans({
  variable: "--font-plus-jakarta",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "ĐặtChỗ — Lịch trực tuyến cho sân thể thao và phòng học nhóm",
  description:
    "Thấy giờ trống. Chạm là giữ chỗ. Một lịch trực tuyến cho sân thể thao và phòng học nhóm.",
};

export default function PublicRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${plusJakartaSans.variable} min-h-screen bg-[#F8FAFC] text-[#0F172A] font-[family-name:var(--font-plus-jakarta),sans-serif]`}
    >
      {children}
    </div>
  );
}
