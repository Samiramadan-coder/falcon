// One column of the course breakdown: a label with its hours, then topics.
export default function CourseTopics({
  label,
  hours,
  topics,
}: {
  label: string;
  hours: string;
  topics: string[];
}) {
  return (
    <div>
      <p className="flex items-baseline gap-2 text-[14px]">
        <span className="font-semibold text-primary">{label}</span>
        <span className="text-foreground-2/80">· {hours}</span>
      </p>
      <ul className="mt-2.5 flex flex-col gap-1.75">
        {topics.map((topic) => (
          <li
            key={topic}
            className="flex items-baseline gap-2.25 text-[14px] font-light leading-normal text-foreground-2"
          >
            <span
              aria-hidden="true"
              className="mt-1.75 size-1 shrink-0 rounded-full bg-primary"
            />
            {topic}
          </li>
        ))}
      </ul>
    </div>
  );
}
