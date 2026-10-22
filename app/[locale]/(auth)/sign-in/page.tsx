import AuthCard from "@/components/auth/auth-card";

export async function generateMetadata() {
  return {
    title: "Sign In",
    description: "Sign in to your account",
  };
}

export default function SignInPage() {
  return (
    <AuthCard
      title="Welcome Back"
      subtitle="Welcome Back"
      description="Enter your details to continue to your Falcon dashboard."
    >
      Sign In Page
    </AuthCard>
  );
}
