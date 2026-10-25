import { compassTicks, runwayHeadings } from "@/constants/home";

// A heading-indicator ruler with the two runway headings marked. Decorative,
// so it always reads left to right.
export default function CompassStrip() {
  return (
    <div aria-hidden="true" dir="ltr" className="border-t border-foreground/16">
      <div className="relative h-7 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="absolute inset-x-0 top-0 h-3.5 bg-[repeating-linear-gradient(90deg,rgba(243,231,211,0.32)_0_1px,transparent_1px_24px)]" />
        <div className="absolute inset-x-0 top-0 h-6 bg-[repeating-linear-gradient(90deg,rgba(243,231,211,0.85)_0_1px,transparent_1px_120px)]" />
      </div>
      <div className="mt-1 mb-5 flex justify-between font-big-shoulders text-[15px] leading-none text-foreground-2/80">
        {compassTicks.map((tick, index) => (
          <span key={index} className="font-light">
            {tick}
            {runwayHeadings[tick] && (
              <span className="ms-1.5 font-semibold text-primary">
                {runwayHeadings[tick]}
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
