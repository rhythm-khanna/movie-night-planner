"use client";

import { useState, useTransition } from "react";
import { removeMovie } from "@/actions/movies";

export function RemoveMovieButton({
  movieId,
  movieTitle,
}: {
  movieId: string;
  movieTitle: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    if (!confirm(`Remove “${movieTitle}” from this movie night?`)) return;

    setError(null);
    startTransition(async () => {
      const result = await removeMovie(movieId);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-label={`Remove ${movieTitle}`}
        title="Remove this movie"
        className="absolute right-2 top-2 rounded-full bg-background/80 px-2 py-1 text-xs text-muted backdrop-blur transition-colors hover:bg-danger hover:text-white disabled:opacity-50"
      >
        {isPending ? "…" : "✕"}
      </button>
      {error && (
        <p role="alert" className="px-4 pb-2 text-xs text-danger">
          {error}
        </p>
      )}
    </>
  );
}
