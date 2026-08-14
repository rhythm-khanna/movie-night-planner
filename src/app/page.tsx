import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ButtonLink } from "@/components/ui";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-2xl py-16 text-center">
      <p className="text-6xl" aria-hidden>
        🍿
      </p>
      <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">
        Stop arguing about what to watch.
      </h1>
      <p className="mt-4 text-lg text-muted">
        Create a movie night, add the films you&apos;re considering, and let everyone
        vote. Most votes wins.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <ButtonLink href="/register">Get started</ButtonLink>
        <ButtonLink href="/login" variant="secondary">
          Log in
        </ButtonLink>
      </div>
    </div>
  );
}
