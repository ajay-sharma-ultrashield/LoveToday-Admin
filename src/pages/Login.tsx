import { LoginForm } from "../components/common/LoginForm";
import { AuthPageLayout } from "../components/common/AuthPageLayout";

export function Login() {
  return (
    <AuthPageLayout title="Admin Login" subtitle="Secure access to the admin dashboard.">
        <LoginForm />
    </AuthPageLayout>
  );
}
