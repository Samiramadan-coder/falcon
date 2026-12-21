import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import { CourseRule } from "./course-heading";
import CourseChecklist from "./course-checklist";

const tagClassName =
  "rounded-2xl border border-primary/20 bg-primary/8 px-2.5 py-1 text-[14px] text-foreground/65";

// One half of the syllabus (theory or practical): "Part N", the title, an
// intro, the modules, then tags for the hours and how they're taught.
export default function CoursePart({
  part,
  title,
  intro,
  modules,
  note,
  tags,
}: {
  // e.g. "Part 1".
  part: string;
  title: string;
  intro: string;
  modules: string[];
  // A line under the modules, e.g. about the final checkride.
  note?: string;
  // e.g. ["15 hours", "Online video lessons + quiz"].
  tags: string[];
}) {
  return (
    <motion.section {...fadeUp()}>
      <p className="mb-1.5 flex items-center gap-3.5 text-[14px] font-semibold text-primary">
        <CourseRule />
        {part}
      </p>
      <h2 className="mb-3 font-big-shoulders text-[26px] font-extrabold text-foreground">
        {title}
      </h2>
      <p className="mb-5 text-[15px] font-light leading-[1.7] text-foreground-2">
        {intro}
      </p>

      {modules.length > 0 && (
        <CourseChecklist items={modules} className="mb-5.5" />
      )}
      {note && (
        <p className="mb-3.5 text-[14px] font-light italic leading-relaxed text-muted-foreground">
          {note}
        </p>
      )}

      <ul className="flex flex-wrap gap-2.5">
        {tags.map((tag) => (
          <li key={tag} className={tagClassName}>
            {tag}
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
