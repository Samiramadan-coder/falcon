"use client";

import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/lib/utils";

const SIZE = 200;

// The link that opens a voucher, as a QR code. Not BoardingPassQr: that one
// shows a URL as a picture instead of encoding it.
export default function VoucherQr({
  url,
  label,
  size = SIZE,
  className,
}: {
  url: string;
  // What the code is, for screen readers.
  label: string;
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("max-w-full rounded-[14px] bg-white p-3", className)}
      style={{ width: size + 24 }}
    >
      <QRCodeSVG
        value={url}
        size={size}
        level="M"
        bgColor="#ffffff"
        fgColor="#000000"
        role="img"
        aria-label={label}
        className="size-full"
      />
    </div>
  );
}
