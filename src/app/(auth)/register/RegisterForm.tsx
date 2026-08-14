"use client";

import { useActionState } from "react";
import { register } from "@/actions/auth";
import { SubmitButton } from "@/components/SubmitButton";
import { FieldError, FormError, Label, inputStyles } from "@/components/ui";

export function RegisterForm() {
  const [state, formAction] = useActionState(register, null);

  return (
    <form action={formAction} className="space-y-4">
      <FormError>{state?.error}</FormError>

      <div>
        <Label htmlFor="name">Name</Label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          className={inputStyles}
          placeholder="Ada Lovelace"
        />
        <FieldError messages={state?.fieldErrors?.name} />
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputStyles}
          placeholder="you@example.com"
        />
        <FieldError messages={state?.fieldErrors?.email} />
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className={inputStyles}
          placeholder="At least 8 characters"
        />
        <FieldError messages={state?.fieldErrors?.password} />
      </div>

      <SubmitButton pendingText="Creating account…" className="w-full">
        Create account
      </SubmitButton>
    </form>
  );
}
