import type { Metadata } from 'next';
import { AdminConsole } from '@/features/super-admin/components/AdminConsole';

export const metadata: Metadata = {
  title: 'Quản trị hệ thống | ĐặtChỗ',
  description:
    'Khu vực quản trị nền tảng ĐặtChỗ dành cho Super Admin: quản lý tổ chức, gói dịch vụ, loại tài nguyên hệ thống và nhật ký kiểm toán.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SuperAdminPage() {
  return <AdminConsole />;
}
