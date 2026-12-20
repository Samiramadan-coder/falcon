// What went wrong with a form or an action, announced when it appears.
// Nothing while there's no message.
export default function FormError({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <p role="alert" className="text-[14px] text-destructive">
      {message}
    </p>
  );
}
