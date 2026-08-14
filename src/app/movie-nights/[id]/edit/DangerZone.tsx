"use client";

import { useState, useTransition } from "react";
import { deleteMovieNight, setMovieNightStatus } from "@/actions/movie-nights";
import { Button, Card } from "@/components/ui";

export function DangerZone({
  movieNightId,
  status,
}: {
  movieNightId: string;
  status: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const completed = status === "COMPLETED";

  function toggleStatus() {
    setError(null);
    startTransition(async () => {
      const result = await setMovieNightStatus(
        movieNightId,
        completed ? "PLANNED" : "COMPLETED",
      );
      if (result?.error) setError(result.error);
    });
  }

  function handleDelete() {
    if (
      !confirm(
        "Delete this movie night? Its movies and votes will be deleted too. This cannot be undone.",
      )
    ) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await deleteMovieNight(movieNightId);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <Card className="space-y-4 p-4">
      <h2 className="font-semibold">Manage</h2>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">
            {completed ? "Reopen this movie night" : "Mark as completed"}
          </p>
          <p className="text-xs text-muted">
            {completed
              ? "Reopening lets people vote and add movies again."
              : "Locks voting and freezes the line-up."}
          </p>
        </div>
        <Button variant="secondary" onClick={toggleStatus} disabled={isPending}>
          {completed ? "Reopen" : "Mark completed"}
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <div>
          <p className="text-sm font-medium">Delete this movie night</p>
          <p className="text-xs text-muted">
            Removes its movies and votes as well. Cannot be undone.
          </p>
        </div>
        <Button variant="danger" onClick={handleDelete} disabled={isPending}>
          Delete
        </Button>
      </div>
    </Card>
  );
}
