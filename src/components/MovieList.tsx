"use client";

import { useMemo, useState } from "react";
import { MovieCard, type MovieCardData } from "@/components/MovieCard";
import { EmptyState, inputStyles } from "@/components/ui";

type SortKey = "votes" | "title" | "year";

export function MovieList({
  movies,
  winnerIds,
  myVoteMovieId,
  votingClosed,
}: {
  movies: MovieCardData[];
  winnerIds: string[];
  myVoteMovieId: string | null;
  votingClosed: boolean;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("votes");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const filtered = needle
      ? movies.filter((m) => m.title.toLowerCase().includes(needle))
      : movies;

    return [...filtered].sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "year") return (b.year ?? 0) - (a.year ?? 0);
      return b.voteCount - a.voteCount || a.title.localeCompare(b.title);
    });
  }, [movies, query, sort]);

  if (movies.length === 0) {
    return (
      <EmptyState
        icon="🎬"
        message="No movies yet. Add a few options for everyone to vote on."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search movies by title…"
          aria-label="Search movies by title"
          className={inputStyles}
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label="Sort movies"
          className={`${inputStyles} sm:w-48`}
        >
          <option value="votes">Most votes</option>
          <option value="title">Title (A–Z)</option>
          <option value="year">Newest first</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon="🔍" message={`No movies match “${query}”.`} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isWinner={winnerIds.includes(movie.id)}
              isMyVote={movie.id === myVoteMovieId}
              votingClosed={votingClosed}
            />
          ))}
        </div>
      )}
    </div>
  );
}
