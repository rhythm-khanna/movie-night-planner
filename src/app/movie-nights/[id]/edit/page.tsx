import Link from "next/link";
import { notFound } from "next/navigation";
import { DangerZone } from "./DangerZone";
import { MovieNightForm } from "@/components/MovieNightForm";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toDateInputValue } from "@/lib/utils";

export default async function EditMovieNightPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  const night = await prisma.movieNight.findUnique({ where: { id } });

  if (!night || night.creatorId !== user.id) notFound();

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <Link
        href={`/movie-nights/${night.id}`}
        className="text-sm text-muted hover:text-foreground"
      >
        ← Back to movie night
      </Link>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit movie night</h1>
        <div className="mt-6">
          <MovieNightForm
            movieNightId={night.id}
            defaults={{
              title: night.title,
              date: toDateInputValue(night.date),
              description: night.description ?? "",
            }}
            submitLabel="Save changes"
          />
        </div>
      </div>

      <DangerZone movieNightId={night.id} status={night.status} />
    </div>
  );
}
