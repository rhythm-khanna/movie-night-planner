"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { voteSchema } from "@/lib/validation";

export async function castVote(movieId: string) {
  const user = await requireUser();

  const parsed = voteSchema.safeParse({ movieId });
  if (!parsed.success) return { error: "Invalid movie." };

  const movie = await prisma.movie.findUnique({
    where: { id: parsed.data.movieId },
    include: { movieNight: true },
  });

  if (!movie) return { error: "That movie no longer exists." };

  if (movie.movieNight.status === "COMPLETED") {
    return { error: "Voting has closed for this movie night." };
  }

  try {
    await prisma.vote.upsert({
      where: {
        userId_movieNightId: {
          userId: user.id,
          movieNightId: movie.movieNightId,
        },
      },
      create: {
        userId: user.id,
        movieId: movie.id,
        movieNightId: movie.movieNightId,
      },
      update: { movieId: movie.id },
    });
  } catch (error) {
    console.error("castVote failed:", error);
    return { error: "Something went wrong recording your vote. Please try again." };
  }

  revalidatePath(`/movie-nights/${movie.movieNightId}`);
  return { success: true };
}
