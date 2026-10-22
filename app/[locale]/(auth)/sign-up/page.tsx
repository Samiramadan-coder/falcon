import AuthCard from "@/components/auth/auth-card";

export async function generateMetadata() {
  return {
    title: "Sign Up",
    description: "Create a new account",
  };
}

export default function SignUpPage() {
  return (
    <AuthCard
      title="Create Account"
      subtitle="Join the Club"
      description="Sign up to book flights, track training, and manage your membership"
    >
      Sign In Page
    </AuthCard>
  );
}
