"use client";

import { useState, useTransition } from "react";
import { castVote } from "@/actions/votes";
import { Button } from "@/components/ui";

export function VoteButton({
  movieId,
  isMyVote,
  disabled,
}: {
  movieId: string;
  isMyVote: boolean;
  disabled?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await castVote(movieId);
      if (result?.error) setError(result.error);
    });
  }

  if (isMyVote) {
    return (
      <div className="w-full">
        <Button
          variant="secondary"
          disabled
          className="w-full border-accent text-accent opacity-100"
        >
          ✓ Your vote
        </Button>
        {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      </div>
    );
  }

  return (
    <div className="w-full">
      <Button
        onClick={handleClick}
        disabled={isPending || disabled}
        variant={disabled ? "secondary" : "primary"}
        className="w-full"
      >
        {isPending ? "Voting…" : "Vote"}
      </Button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
