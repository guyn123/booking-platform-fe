import { defaultHeaderHeight } from '@/app/(auth)/config';

function Header() {
  return (
    <section
      className="Header absolute h-[60px] inset-3 bg-white/20 flex justify-center items-center rounded"
      style={{ height: defaultHeaderHeight }}
    >
      <h1 className="text-white font-medium text-2xl">Welcome</h1>
    </section>
  );
}

export default Header;
