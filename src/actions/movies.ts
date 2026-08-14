"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { type FormState, toFormState } from "@/lib/form";
import { prisma } from "@/lib/prisma";
import { movieSchema } from "@/lib/validation";

export async function addMovie(
  movieNightId: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  const night = await prisma.movieNight.findUnique({ where: { id: movieNightId } });
  if (!night) return { error: "That movie night no longer exists." };
  if (night.status === "COMPLETED") {
    return { error: "This movie night is completed, so it can't be changed." };
  }

  const parsed = movieSchema.safeParse({
    title: formData.get("title"),
    year: formData.get("year"),
    description: formData.get("description"),
    posterUrl: formData.get("posterUrl"),
  });

  if (!parsed.success) return toFormState(parsed.error);

  try {
    await prisma.movie.create({
      data: { ...parsed.data, movieNightId, addedById: user.id },
    });
  } catch (error) {
    console.error("addMovie failed:", error);
    return { error: "Could not add that movie. Please try again." };
  }

  revalidatePath(`/movie-nights/${movieNightId}`);
  return null;
}

export async function removeMovie(movieId: string) {
  const user = await requireUser();

  const movie = await prisma.movie.findUnique({
    where: { id: movieId },
    include: { movieNight: true },
  });

  if (!movie) return { error: "That movie no longer exists." };

  if (movie.movieNight.status === "COMPLETED") {
    return { error: "This movie night is completed, so it can't be changed." };
  }

  const canRemove =
    movie.addedById === user.id || movie.movieNight.creatorId === user.id;

  if (!canRemove) {
    return { error: "You can only remove movies you added." };
  }

  await prisma.movie.delete({ where: { id: movieId } });

  revalidatePath(`/movie-nights/${movie.movieNightId}`);
  return { success: true };
}
