import AuthCard from "@/components/auth/auth-card";
import SignInSignUpSwitcher from "@/components/auth/sign-in-sign-up-switcher";
import SignUpForm from "@/components/auth/sign-up-form";
import { Link } from "@/i18n/navigation";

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
      <div>
        <SignInSignUpSwitcher />

        <SignUpForm />

        <p className="text-center text-[15px] mt-4.5">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-primary">
            Sign In
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
