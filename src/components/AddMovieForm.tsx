"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { addMovie } from "@/actions/movies";
import { SubmitButton } from "@/components/SubmitButton";
import {
  Button,
  Card,
  FieldError,
  FormError,
  Label,
  inputStyles,
} from "@/components/ui";

export function AddMovieForm({ movieNightId }: { movieNightId: string }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useActionState(addMovie.bind(null, movieNightId), null);

  useEffect(() => {
    if (state === null) formRef.current?.reset();
  }, [state]);

  if (!open) {
    return (
      <Button variant="secondary" onClick={() => setOpen(true)}>
        + Add a movie
      </Button>
    );
  }

  return (
    <Card className="p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">Add a movie</h3>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>

      <form ref={formRef} action={formAction} className="space-y-3">
        <FormError>{state?.error}</FormError>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Label htmlFor="movie-title">Title</Label>
            <input
              id="movie-title"
              name="title"
              required
              className={inputStyles}
              placeholder="Interstellar"
            />
            <FieldError messages={state?.fieldErrors?.title} />
          </div>

          <div>
            <Label htmlFor="movie-year">Year (optional)</Label>
            <input
              id="movie-year"
              name="year"
              type="number"
              inputMode="numeric"
              className={inputStyles}
              placeholder="2014"
            />
            <FieldError messages={state?.fieldErrors?.year} />
          </div>
        </div>

        <div>
          <Label htmlFor="movie-description">Short description (optional)</Label>
          <input
            id="movie-description"
            name="description"
            className={inputStyles}
            placeholder="A team travels through a wormhole…"
          />
          <FieldError messages={state?.fieldErrors?.description} />
        </div>

        <div>
          <Label htmlFor="movie-poster">Poster URL (optional)</Label>
          <input
            id="movie-poster"
            name="posterUrl"
            type="url"
            className={inputStyles}
            placeholder="https://…"
          />
          <FieldError messages={state?.fieldErrors?.posterUrl} />
        </div>

        <SubmitButton pendingText="Adding…">Add movie</SubmitButton>
      </form>
    </Card>
  );
}
