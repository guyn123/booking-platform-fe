import { AuthPageShell } from '@/features/auth/components/AuthPageShell';
import { RegisterForm } from '@/features/auth/components/RegisterForm';

export default function RegisterPage() {
  return (
    <AuthPageShell mode="register">
      <RegisterForm />
    </AuthPageShell>
  );
}
