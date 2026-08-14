import Link from "next/link";
import { MovieNightForm } from "@/components/MovieNightForm";
import { requireUser } from "@/lib/auth";

export default async function NewMovieNightPage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-lg">
      <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
        ← Back to dashboard
      </Link>

      <h1 className="mt-4 text-2xl font-bold tracking-tight">Create a movie night</h1>
      <p className="mt-1 text-sm text-muted">
        You can add the movies once it exists.
      </p>

      <div className="mt-6">
        <MovieNightForm submitLabel="Create movie night" />
      </div>
    </div>
  );
}
