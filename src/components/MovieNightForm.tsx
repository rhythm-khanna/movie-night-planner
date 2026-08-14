"use client";

import { useActionState, useMemo } from "react";
import { createMovieNight, updateMovieNight } from "@/actions/movie-nights";
import { SubmitButton } from "@/components/SubmitButton";
import { FieldError, FormError, Label, inputStyles } from "@/components/ui";

export function MovieNightForm({
  movieNightId,
  defaults,
  submitLabel,
}: {
  movieNightId?: string;
  defaults?: { title: string; date: string; description: string };
  submitLabel: string;
}) {
  const action = useMemo(
    () =>
      movieNightId ? updateMovieNight.bind(null, movieNightId) : createMovieNight,
    [movieNightId],
  );

  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-4">
      <FormError>{state?.error}</FormError>

      <div>
        <Label htmlFor="title">Title</Label>
        <input
          id="title"
          name="title"
          required
          defaultValue={defaults?.title}
          className={inputStyles}
          placeholder="Friday Movie Night"
        />
        <FieldError messages={state?.fieldErrors?.title} />
      </div>

      <div>
        <Label htmlFor="date">Date</Label>
        <input
          id="date"
          name="date"
          type="date"
          required
          defaultValue={defaults?.date}
          className={inputStyles}
        />
        <FieldError messages={state?.fieldErrors?.date} />
      </div>

      <div>
        <Label htmlFor="description">Description (optional)</Label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={defaults?.description}
          className={inputStyles}
          placeholder="Something fun to watch with friends."
        />
        <FieldError messages={state?.fieldErrors?.description} />
      </div>

      <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
    </form>
  );
}
