import { MoviePoster } from "@/components/MoviePoster";
import { RemoveMovieButton } from "@/components/RemoveMovieButton";
import { VoteButton } from "@/components/VoteButton";
import { Card, cn } from "@/components/ui";

export type MovieCardData = {
  id: string;
  title: string;
  year: number | null;
  description: string | null;
  posterUrl: string | null;
  addedByName: string;
  voteCount: number;
  canRemove: boolean;
};

export function MovieCard({
  movie,
  isWinner,
  isMyVote,
  votingClosed,
}: {
  movie: MovieCardData;
  isWinner: boolean;
  isMyVote: boolean;
  votingClosed: boolean;
}) {
  return (
    <Card
      className={cn(
        "relative flex flex-col overflow-hidden transition-shadow hover:shadow-lg",
        isWinner && "border-accent ring-1 ring-accent",
      )}
    >
      {movie.canRemove && (
        <RemoveMovieButton movieId={movie.id} movieTitle={movie.title} />
      )}

      {isWinner && (
        <span className="absolute left-2 top-2 rounded-full bg-accent px-2 py-1 text-xs font-bold text-accent-foreground">
          👑 Winner
        </span>
      )}

      <MoviePoster
        src={movie.posterUrl}
        title={movie.title}
        className="aspect-[2/3] w-full"
      />

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          <h3 className="font-semibold leading-tight">{movie.title}</h3>
          <p className="text-xs text-muted">
            {movie.year ?? "Year unknown"} · added by {movie.addedByName}
          </p>
        </div>

        {movie.description && (
          <p className="line-clamp-3 text-sm text-muted">{movie.description}</p>
        )}

        <p className="mt-auto pt-2 text-sm font-medium">
          <span aria-hidden>⭐</span> {movie.voteCount}{" "}
          {movie.voteCount === 1 ? "vote" : "votes"}
        </p>

        <VoteButton
          movieId={movie.id}
          isMyVote={isMyVote}
          disabled={votingClosed}
        />
      </div>
    </Card>
  );
}
