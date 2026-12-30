import Image, { type StaticImageData } from "next/image";
import { Plane } from "lucide-react";

// The printed paper voucher shown in the hero stack and the builder preview.
export default function VoucherCard({
  title,
  code,
  logoLabel,
  logoSrc,
  voucherLabel,
  image,
}: {
  title: string;
  code: string;
  logoLabel: string;
  // The customer's own logo (the package builder's live preview); the dashed
  // placeholder shows without one.
  logoSrc?: string | null;
  voucherLabel: string;
  // The flight photo; a plane icon stands in without one.
  image?: StaticImageData;
}) {
  return (
    <div className="relative flex aspect-8/5 w-full flex-col gap-2 overflow-hidden rounded-[18px] bg-paper p-3 text-ink shadow-[0_24px_50px_rgba(0,0,0,0.38)] md:p-3.5">
      <div className="flex items-center justify-between gap-2 text-[12px] leading-none">
        {logoSrc ? (
          <Image
            src={logoSrc}
            alt={logoLabel}
            width={96}
            height={28}
            unoptimized
            className="h-7 w-auto max-w-[45%] object-contain"
          />
        ) : (
          <span className="rounded-md border border-dashed border-ink/40 px-2 py-1 text-ink-2">
            {logoLabel}
          </span>
        )}
        <span className="font-bold text-ember">{voucherLabel}</span>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[12px]">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="340px"
            placeholder="blur"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-linear-to-br from-ink/10 to-ink/5">
            <Plane className="size-9 text-ink-2" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <p className="font-big-shoulders text-[18px] font-extrabold leading-none md:text-[20px] rtl:leading-[1.3]">
          {title}
        </p>
        <span dir="ltr" className="text-[12px] leading-none text-ink-2">
          {code}
        </span>
      </div>
    </div>
  );
}
