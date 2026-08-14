import Link from "next/link";
import { logout } from "@/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { ButtonLink } from "@/components/ui";

export async function Nav() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-background/85 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href={user ? "/dashboard" : "/"}
          className="flex items-center gap-2 text-base font-semibold tracking-tight"
        >
          <span aria-hidden>🍿</span>
          <span>Movie Night Planner</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted sm:inline">{user.name}</span>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-lg px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
              >
                Log out
              </button>
            </form>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <ButtonLink href="/login" variant="ghost">
              Log in
            </ButtonLink>
            <ButtonLink href="/register">Sign up</ButtonLink>
          </div>
        )}
      </nav>
    </header>
  );
}
