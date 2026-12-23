import Link from "next/link";
import clsx from "clsx";

interface BookingBrandMarkProps {
  href?: string;
  variant?: "legacy" | "commercial";
  tone?: "dark" | "light";
}

export default function BookingBrandMark({
  href = "/",
  tone = "dark",
}: BookingBrandMarkProps) {
  const isLight = tone === "light";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 select-none group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#329DD2] rounded-lg"
    >
      <span
        className={clsx(
          "relative w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.03]",
          isLight
            ? "bg-white shadow-sm"
            : "bg-[#329DD2] shadow-sm shadow-[#329DD2]/25",
        )}
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="2.5"
            y="3.5"
            width="15"
            height="13.5"
            rx="3"
            stroke={isLight ? "#1E7EB0" : "#FFFFFF"}
            strokeWidth="1.8"
          />
          <path
            d="M6.5 2V5M13.5 2V5M2.5 8H17.5"
            stroke={isLight ? "#1E7EB0" : "#FFFFFF"}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <rect
            x="6"
            y="10.8"
            width="3.6"
            height="3.2"
            rx="1"
            fill={isLight ? "#329DD2" : "#FFFFFF"}
          />
          <circle cx="13" cy="12.4" r="1.9" fill="#EB2F33" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={clsx(
            "text-[19px] font-extrabold tracking-[-0.03em] transition-colors",
            isLight ? "text-white" : "text-[#0F172A]",
          )}
        >
          Đặt
          <span className={isLight ? "text-white" : "text-[#329DD2]"}>Chỗ</span>
        </span>
      </span>
    </Link>
  );
}
