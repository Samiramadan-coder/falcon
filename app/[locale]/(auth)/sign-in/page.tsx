import AuthCard from "@/components/auth/auth-card";
import SignInForm from "@/components/auth/sign-in-form";
import SignInSignUpSwitcher from "@/components/auth/sign-in-sign-up-switcher";
import { Link } from "@/i18n/navigation";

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
      <div>
        <SignInSignUpSwitcher />

        <SignInForm />

        <p className="text-center text-[15px] mt-4.5">
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="text-primary">
            Register
          </Link>
        </p>

        <p className="text-center text-[15px] mt-4.5">
          Received a gift?{" "}
          <Link href="/sign-up" className="text-primary">
            Redeem a gift
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
