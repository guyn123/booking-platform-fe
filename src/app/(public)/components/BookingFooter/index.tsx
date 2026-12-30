import Link from "next/link";
import BookingBrandMark from "@/components/common/BookingBrandMark";
import "./index.scss";

export default function BookingFooter() {
  return (
    <footer className="booking-footer px-5 sm:px-6 pt-14 pb-10">
      <div className="max-w-[1240px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <BookingBrandMark variant="commercial" tone="dark" />
            <p className="mt-4 text-[13.5px] leading-[1.7] text-[#475569] max-w-[300px]">
              Nền tảng đặt lịch trực tuyến giúp người chơi tìm sân thể thao,
              phòng học nhóm còn trống và giúp chủ cơ sở vận hành gọn gàng.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#EAF6FC] px-3 py-1 text-[12px] font-semibold text-[#1E7EB0]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
              Hỗ trợ đặt lịch 24/7 tại Hà Nội & TP.HCM
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#0F172A]">
              Khám phá
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#475569]">
              <li>
                <Link href="/tim-san" className="hover:text-[#1E7EB0] transition-colors">
                  Tìm sân hoặc phòng trống
                </Link>
              </li>
              <li>
                <Link href="/#kham-pha" className="hover:text-[#1E7EB0] transition-colors">
                  Cơ sở đang có giờ trống
                </Link>
              </li>
              <li>
                <Link href="/#dat-thu" className="hover:text-[#1E7EB0] transition-colors">
                  Đặt thử khung giờ
                </Link>
              </li>
              <li>
                <Link href="/#tinh-nang" className="hover:text-[#1E7EB0] transition-colors">
                  Cách hoạt động
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#0F172A]">
              Dành cho đối tác
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#475569]">
              <li>
                <Link href="/register" className="hover:text-[#1E7EB0] transition-colors">
                  Mở trang đặt lịch miễn phí
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#1E7EB0] transition-colors">
                  Đăng nhập quản lý cơ sở
                </Link>
              </li>
              <li>
                <a href="#doi-tac" className="hover:text-[#1E7EB0] transition-colors">
                  Lợi ích cho chủ sân & phòng
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#0F172A]">
              Liên hệ
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#475569]">
              <li>
                <a
                  href="mailto:hello@datcho.vn"
                  className="hover:text-[#1E7EB0] transition-colors"
                >
                  hello@datcho.vn
                </a>
              </li>
              <li>
                <a href="#tinh-nang" className="hover:text-[#1E7EB0] transition-colors">
                  Trung tâm hỗ trợ
                </a>
              </li>
              <li>
                <a href="#cach-hoat-dong" className="hover:text-[#1E7EB0] transition-colors">
                  Câu hỏi thường gặp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4 text-[12.5px] text-[#64748B]">
          <span>© 2026 ĐặtChỗ. Nền tảng đặt lịch sân thể thao & phòng học nhóm.</span>
          <div className="flex items-center gap-6">
            <a href="#cach-hoat-dong" className="hover:text-[#0F172A] transition-colors">
              Điều khoản sử dụng
            </a>
            <a href="#tinh-nang" className="hover:text-[#0F172A] transition-colors">
              Chính sách bảo mật
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
