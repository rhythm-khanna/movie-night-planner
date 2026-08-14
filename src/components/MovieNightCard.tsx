import Link from "next/link";
import { Card, StatusBadge } from "@/components/ui";
import { formatDate, relativeDay } from "@/lib/utils";

export function MovieNightCard({
  night,
}: {
  night: {
    id: string;
    title: string;
    description: string | null;
    date: Date;
    status: string;
    movieCount: number;
    voteCount: number;
  };
}) {
  return (
    <Link href={`/movie-nights/${night.id}`} className="block">
      <Card className="h-full p-4 transition-colors hover:border-accent">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold leading-tight">{night.title}</h3>
          <StatusBadge status={night.status} />
        </div>

        <p className="mt-1 text-xs text-muted">
          {formatDate(night.date)} · {relativeDay(night.date)}
        </p>

        {night.description && (
          <p className="mt-2 line-clamp-2 text-sm text-muted">{night.description}</p>
        )}

        <p className="mt-3 text-xs text-muted">
          🎬 {night.movieCount} {night.movieCount === 1 ? "movie" : "movies"} · ⭐{" "}
          {night.voteCount} {night.voteCount === 1 ? "vote" : "votes"}
        </p>
      </Card>
    </Link>
  );
}
