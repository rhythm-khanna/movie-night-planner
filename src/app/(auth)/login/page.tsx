import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "./LoginForm";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-1 text-sm text-muted">Log in to plan your next movie night.</p>

      <div className="mt-6">
        <LoginForm />
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-accent hover:underline">
          Sign up
        </Link>
      </p>

      <div className="mt-8 rounded-lg border border-dashed border-line bg-surface/50 p-4 text-xs text-muted">
        <p className="font-semibold text-foreground">Demo account</p>
        <p className="mt-1">
          <code>ada@example.com</code> · <code>password123</code>
        </p>
      </div>
    </div>
  );
}
