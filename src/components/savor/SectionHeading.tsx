import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  id?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  id,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <Reveal className={cn("max-w-2xl", centered && "mx-auto text-center")}>
      <p className={cn("eyebrow flex items-center gap-4", centered && "justify-center")}>
        <span className="gold-rule" aria-hidden />
        {eyebrow}
        {centered && <span className="gold-rule" aria-hidden />}
      </p>
      <h2 id={id} className="mt-5 text-4xl leading-[1.1] text-foreground sm:text-5xl lg:text-6xl">
        {title}
      </h2>
      {description && (
        <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
      )}
    </Reveal>
  );
}
