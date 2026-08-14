import { ButtonLink } from "@/components/ui";

export default function MovieNightNotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-5xl" aria-hidden>
        🎞️
      </p>
      <h1 className="mt-4 text-2xl font-bold">Movie night not found</h1>
      <p className="mt-2 text-muted">
        It may have been deleted, or the link might be wrong.
      </p>
      <div className="mt-6">
        <ButtonLink href="/dashboard">Back to dashboard</ButtonLink>
      </div>
    </div>
  );
}
