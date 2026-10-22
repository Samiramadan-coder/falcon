import AuthCard from "@/components/auth/auth-card";

export async function generateMetadata() {
  return {
    title: "Forgot Password",
    description: "Recover your account password",
  };
}

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Reset your password"
      subtitle="Account Recovery"
      description="Enter your email and we'll send you a demo reset link."
    >
      Sign In Page
    </AuthCard>
  );
}
