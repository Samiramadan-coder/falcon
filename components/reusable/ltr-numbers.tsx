import { Fragment } from "react";

// Digits with the separators times and scores use: "6:00", "15/33", "1.5".
const NUMBER = /(\d(?:[\d:.,/]*\d)?)/;

// Free text (e.g. from the dashboard) with every number or time wrapped in
// an LTR span, so "6:00" doesn't flip to "00:6" inside Arabic text.
export default function LtrNumbers({ text }: { text: string }) {
  return text.split(NUMBER).map((part, index) =>
    // split() with a capture group puts the matches at the odd indexes.
    index % 2 === 1 ? (
      <span key={index} dir="ltr" className="inline-block">
        {part}
      </span>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}
