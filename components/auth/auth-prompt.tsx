import { Link } from "@/i18n/navigation";

type AuthPromptProps = {
  text: string;
  linkLabel: string;
  href: React.ComponentProps<typeof Link>["href"];
};

// "Don't have an account? Register" style line under auth forms.
export default function AuthPrompt({ text, linkLabel, href }: AuthPromptProps) {
  return (
    <p className="text-center text-[15px] text-muted-foreground">
      {text}{" "}
      <Link href={href} className="text-primary hover:underline">
        {linkLabel}
      </Link>
    </p>
  );
}
