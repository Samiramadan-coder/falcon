"use client";

import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/lib/utils";

// The API's boarding_pass.qr, as an image to show: a picture it drew (a URL,
// a data: URL or SVG markup), or null when it is the text to encode.
function qrImageSrc(qr: string) {
  const value = qr.trim();
  if (/^(https?:\/\/|data:image\/)/i.test(value)) return value;
  if (value.startsWith("<svg")) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(value)}`;
  }
  return null;
}

// The boarding pass QR the reception scans. Always dark on white, in either
// theme, so every scanner reads it.
export default function BoardingPassQr({
  qr,
  label,
  size = 200,
  className,
}: {
  qr: string;
  // What the code is, for screen readers.
  label: string;
  size?: number;
  className?: string;
}) {
  const src = qrImageSrc(qr);

  return (
    <div
      className={cn("max-w-full rounded-[14px] bg-white p-3", className)}
      style={{ width: size + 24 }}
    >
      {src ? (
        <Image
          src={src}
          alt={label}
          width={size}
          height={size}
          unoptimized
          className="size-full object-contain"
        />
      ) : (
        <QRCodeSVG
          value={qr}
          size={size}
          level="M"
          bgColor="#ffffff"
          fgColor="#000000"
          role="img"
          aria-label={label}
          className="size-full"
        />
      )}
    </div>
  );
}
