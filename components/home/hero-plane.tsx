import Image from "next/image";
import * as motion from "motion/react-client";
import { float } from "@/lib/motion";
import planeBody from "@/public/images/efa-aircraft-noprop.png";
import spinner from "@/public/images/efa-aircraft-spinner.png";
import propBlur from "@/public/images/efa-prop-blur.svg";

const tone = "brightness(0.9) saturate(1.05)";

// The hero aircraft: flies in from the side, then bobs gently while the
// propeller blur spins behind the spinner cap. Decorative only. In Arabic the
// wrapper mirrors it all, entrance included, so it flies right to left.
export default function HeroPlane() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-1 my-3 me-6 w-[62vw] self-end md:absolute md:inset-s-[46%] md:top-32 md:m-0 md:w-95 lg:top-47.5 lg:w-110 rtl:-scale-x-100"
    >
      <motion.div
        // Visible from the server HTML; only its place is animated (EFA-324).
        initial={{ x: "-35%" }}
        animate={{ x: "0%" }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      >
        <motion.div {...float()} className="relative">
          <Image
            src={planeBody}
            alt=""
            sizes="(min-width: 1024px) 440px, (min-width: 768px) 380px, 62vw"
            className="h-auto w-full"
            style={{
              filter: `drop-shadow(0 24px 30px rgba(20,10,0,0.35)) ${tone}`,
            }}
            preload
          />
          {/* The blur disc is squashed to sit in perspective on the nose. */}
          <div
            className="absolute aspect-square w-[27.6%]"
            style={{
              left: "73.3%",
              top: "5.9%",
              transform: "rotate(-4deg) scaleX(0.56)",
              filter: tone,
            }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 0.18, ease: "linear", repeat: Infinity }}
              className="size-full"
            >
              <Image src={propBlur} alt="" unoptimized className="size-full" />
            </motion.div>
          </div>
          <Image
            src={spinner}
            alt=""
            sizes="(min-width: 1024px) 440px, (min-width: 768px) 380px, 62vw"
            className="absolute inset-0 h-auto w-full"
            style={{ filter: tone }}
            preload
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
