import Link from 'next/link';

export default function Branding() {
  return (
    <Link href="/">
      <span className="text-blue-main-950 font-semibold text-2xl mr-[5px]">
        Lao
      </span>
      <span className="bg-blue-main-950 text-white text-xl font-semibold px-[6px] py-[3px] rounded-[5px]">
        ADS
      </span>
    </Link>
  );
}
