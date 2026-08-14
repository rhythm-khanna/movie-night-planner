"use server";

import { redirect } from "next/navigation";
import {
  createSession,
  destroySession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { type FormState, toFormState } from "@/lib/form";
import { prisma } from "@/lib/prisma";
import { loginSchema, registerSchema } from "@/lib/validation";

export async function register(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) return toFormState(parsed.error);

  const { name, email, password } = parsed.data;
  const passwordHash = await hashPassword(password);

  let userId: string;
  try {
    const user = await prisma.user.create({ data: { name, email, passwordHash } });
    userId = user.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { fieldErrors: { email: ["An account with that email already exists."] } };
    }
    console.error("register failed:", error);
    return { error: "Something went wrong creating your account. Please try again." };
  }

  await createSession(userId);
  redirect("/dashboard");
}

export async function login(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) return toFormState(parsed.error);

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  const invalid = { error: "Invalid email or password." };

  if (!user) return invalid;

  const passwordMatches = await verifyPassword(password, user.passwordHash);
  if (!passwordMatches) return invalid;

  await createSession(user.id);
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}
