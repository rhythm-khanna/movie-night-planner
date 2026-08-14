import { cn } from "@/components/ui";

export function MoviePoster({
  src,
  title,
  className,
}: {
  src: string | null;
  title: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-surface-2 to-line",
          className,
        )}
      >
        <span className="text-3xl font-bold text-muted/60" aria-hidden>
          {title.charAt(0).toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Poster for ${title}`}
      loading="lazy"
      className={cn("object-cover", className)}
    />
  );
}
