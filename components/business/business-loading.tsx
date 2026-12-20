// While the draft or a stored quote is read: session storage is only readable
// in the browser.
export default function BusinessLoading() {
  return (
    <div
      aria-busy="true"
      className="h-96 animate-pulse rounded-[28px] border border-border bg-card"
    />
  );
}
