import { z } from "zod";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
} | null;

export function toFormState(error: z.ZodError): NonNullable<FormState> {
  return {
    error: "Please fix the errors below.",
    fieldErrors: z.flattenError(error).fieldErrors as Record<string, string[]>,
  };
}
