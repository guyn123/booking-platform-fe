import BookingBrandMark from "@/components/common/BookingBrandMark";
import "./index.scss";

export default function BookingFooter() {
  return (
    <footer className="booking-footer px-5 sm:px-6 pt-14 pb-10">
      <div className="booking-footer-inner">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <BookingBrandMark />
            <p className="mt-4 text-[13px] leading-[1.65] text-[#4F5F75] max-w-[270px]">
              Một lịch chung để sân thể thao và phòng học nhóm nhận đặt chỗ
              chính xác.
            </p>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-[13px] font-bold text-[#14213D]">Khám phá</h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#4F5F75]">
              <li>
                <a
                  href="#cach-hoat-dong"
                  className="hover:text-[#14213D] transition-colors"
                >
                  Cách hoạt động
                </a>
              </li>
              <li>
                <a
                  href="#dat-thu"
                  className="hover:text-[#14213D] transition-colors"
                >
                  Đặt thử
                </a>
              </li>
              <li>
                <a
                  href="#tinh-nang"
                  className="hover:text-[#14213D] transition-colors"
                >
                  Dành cho chủ cơ sở
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[13px] font-bold text-[#14213D]">Liên hệ</h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#4F5F75]">
              <li>
                <a
                  href="#cach-hoat-dong"
                  className="hover:text-[#14213D] transition-colors"
                >
                  GitHub dự án
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@datcho.vn"
                  className="hover:text-[#14213D] transition-colors"
                >
                  hello@datcho.vn
                </a>
              </li>
              <li>
                <a
                  href="#tinh-nang"
                  className="hover:text-[#14213D] transition-colors"
                >
                  Trung tâm hỗ trợ
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="booking-footer-bottom mt-12 pt-6 flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#4F5F75]">
          <span>© 2025 ĐặtChỗ</span>
          <div className="flex items-center gap-6">
            <a href="#cach-hoat-dong" className="hover:text-[#14213D]">
              Điều khoản sử dụng
            </a>
            <a href="#tinh-nang" className="hover:text-[#14213D]">
              Quyền riêng tư
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
