import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-5xl" aria-hidden>
        🔦
      </p>
      <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted">
        We looked everywhere. Nothing playing at this address.
      </p>
      <div className="mt-6">
        <ButtonLink href="/dashboard">Back to dashboard</ButtonLink>
      </div>
    </div>
  );
}
