import AuthCard from "@/components/auth/auth-card";
import ResetPasswordForm from "@/components/auth/reset-password-form";

export async function generateMetadata() {
  return {
    title: "Reset Password",
    description: "Reset your account password",
  };
}

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Set a new password"
      subtitle="Account Recovery"
      description="Choose a new password for your Falcon account."
    >
      <div>
        <ResetPasswordForm />
      </div>
    </AuthCard>
  );
}
