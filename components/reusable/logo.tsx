import { Link } from "@/i18n/navigation";
import Image from "next/image";

export default function Logo({ size = 100 }: { size?: number }) {
  return (
    <Link href="/">
      <Image
        src="/logo.png"
        alt="Falcon"
        width={size}
        height={size}
        priority
        className="h-auto w-auto"
      />
    </Link>
  );
}
