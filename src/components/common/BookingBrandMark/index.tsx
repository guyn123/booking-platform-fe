import Link from "next/link";

interface BookingBrandMarkProps {
  href?: string;
}

export default function BookingBrandMark({
  href = "/",
}: BookingBrandMarkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 select-none group"
    >
      <span
        className="w-[32px] h-[32px] bg-[#A8E6D1] border-2 border-[#14213D] rounded-[2px] inline-flex items-center justify-center gap-[3px] shrink-0"
        aria-hidden="true"
      >
        <span className="w-[5px] h-[16px] bg-[#14213D] rounded-[1px]" />
        <span className="w-[5px] h-[16px] bg-[#2446D8] rounded-[1px]" />
      </span>
      <span className="text-[19px] font-extrabold tracking-[-0.025em] text-[#14213D] leading-none">
        ĐặtChỗ
      </span>
    </Link>
  );
}
