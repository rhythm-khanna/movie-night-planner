"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { type FormState, toFormState } from "@/lib/form";
import { prisma } from "@/lib/prisma";
import { movieNightSchema } from "@/lib/validation";

async function getOwnedMovieNight(movieNightId: string, userId: string) {
  const night = await prisma.movieNight.findUnique({ where: { id: movieNightId } });
  if (!night || night.creatorId !== userId) return null;
  return night;
}

export async function createMovieNight(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  const parsed = movieNightSchema.safeParse({
    title: formData.get("title"),
    date: formData.get("date"),
    description: formData.get("description"),
  });

  if (!parsed.success) return toFormState(parsed.error);

  let id: string;
  try {
    const night = await prisma.movieNight.create({
      data: { ...parsed.data, creatorId: user.id },
    });
    id = night.id;
  } catch (error) {
    console.error("createMovieNight failed:", error);
    return { error: "Could not create the movie night. Please try again." };
  }

  revalidatePath("/dashboard");
  redirect(`/movie-nights/${id}`);
}

export async function updateMovieNight(
  movieNightId: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  if (!(await getOwnedMovieNight(movieNightId, user.id))) {
    return { error: "You don't have permission to edit this movie night." };
  }

  const parsed = movieNightSchema.safeParse({
    title: formData.get("title"),
    date: formData.get("date"),
    description: formData.get("description"),
  });

  if (!parsed.success) return toFormState(parsed.error);

  try {
    await prisma.movieNight.update({
      where: { id: movieNightId },
      data: parsed.data,
    });
  } catch (error) {
    console.error("updateMovieNight failed:", error);
    return { error: "Could not save your changes. Please try again." };
  }

  revalidatePath(`/movie-nights/${movieNightId}`);
  revalidatePath("/dashboard");
  redirect(`/movie-nights/${movieNightId}`);
}

export async function setMovieNightStatus(
  movieNightId: string,
  status: "PLANNED" | "COMPLETED",
) {
  const user = await requireUser();

  if (!(await getOwnedMovieNight(movieNightId, user.id))) {
    return { error: "You don't have permission to change this movie night." };
  }

  await prisma.movieNight.update({ where: { id: movieNightId }, data: { status } });

  revalidatePath(`/movie-nights/${movieNightId}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteMovieNight(movieNightId: string) {
  const user = await requireUser();

  if (!(await getOwnedMovieNight(movieNightId, user.id))) {
    return { error: "You don't have permission to delete this movie night." };
  }

  await prisma.movieNight.delete({ where: { id: movieNightId } });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
