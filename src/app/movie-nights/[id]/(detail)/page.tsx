import Link from "next/link";
import { notFound } from "next/navigation";
import { AddMovieForm } from "@/components/AddMovieForm";
import { MovieList } from "@/components/MovieList";
import type { MovieCardData } from "@/components/MovieCard";
import { ButtonLink, Card, StatusBadge } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, relativeDay } from "@/lib/utils";

export default async function MovieNightPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  const night = await prisma.movieNight.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, name: true } },
      movies: {
        include: {
          addedBy: { select: { name: true } },
          _count: { select: { votes: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!night) notFound();

  const myVote = await prisma.vote.findUnique({
    where: { userId_movieNightId: { userId: user.id, movieNightId: night.id } },
    select: { movieId: true },
  });

  const isCreator = night.creatorId === user.id;
  const votingClosed = night.status === "COMPLETED";

  const movies: MovieCardData[] = night.movies.map((movie) => ({
    id: movie.id,
    title: movie.title,
    year: movie.year,
    description: movie.description,
    posterUrl: movie.posterUrl,
    addedByName: movie.addedBy.name,
    voteCount: movie._count.votes,
    canRemove: !votingClosed && (movie.addedById === user.id || isCreator),
  }));

  const topVotes = Math.max(0, ...movies.map((m) => m.voteCount));
  const winnerIds =
    topVotes > 0 ? movies.filter((m) => m.voteCount === topVotes).map((m) => m.id) : [];
  const totalVotes = movies.reduce((sum, m) => sum + m.voteCount, 0);

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
        ← Back to dashboard
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{night.title}</h1>
            <StatusBadge status={night.status} />
          </div>
          <p className="mt-2 text-sm text-muted">
            {formatDate(night.date)} · {relativeDay(night.date)} · created by{" "}
            {isCreator ? "you" : night.creator.name}
          </p>
          {night.description && (
            <p className="mt-3 max-w-2xl text-muted">{night.description}</p>
          )}
        </div>

        {isCreator && (
          <ButtonLink href={`/movie-nights/${night.id}/edit`} variant="secondary">
            Edit
          </ButtonLink>
        )}
      </header>

      {votingClosed ? (
        <Card className="bg-surface-2 p-4 text-sm text-muted">
          This movie night is completed. Voting is closed and the line-up is locked.
        </Card>
      ) : (
        <AddMovieForm movieNightId={night.id} />
      )}

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">
            {night.movies.length} {night.movies.length === 1 ? "movie" : "movies"}
          </h2>
          <p className="text-sm text-muted">
            {totalVotes} {totalVotes === 1 ? "vote" : "votes"} cast
            {myVote ? " · you have voted" : ""}
          </p>
        </div>

        <MovieList
          movies={movies}
          winnerIds={winnerIds}
          myVoteMovieId={myVote?.movieId ?? null}
          votingClosed={votingClosed}
        />
      </section>
    </div>
  );
}
