import { useState, type ChangeEvent, type FocusEvent } from "react";
import type { z } from "zod";

/**
 * Inline errors from a Zod schema: a field is checked when you leave it, rechecked
 * as you fix it, and every field is checked on submit.
 *
 * `dependents` names a field to recheck when another changes, such as a
 * confirmation that must match.
 */
export function useFieldErrors<Shape extends z.ZodRawShape>(
  schema: z.ZodObject<Shape>,
  dependents: Partial<Record<keyof Shape & string, keyof Shape & string>> = {},
) {
  type Name = keyof Shape & string;
  const [errors, setErrors] = useState<Partial<Record<Name, string>>>({});

  /** Reads the form and returns the parsed values, or the first message per field. */
  function parse(form: HTMLFormElement) {
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    const found: Partial<Record<Name, string>> = {};
    for (const issue of result.error?.issues ?? []) {
      found[issue.path[0] as Name] ??= issue.message;
    }
    return { data: result.data, found };
  }

  function recheck(input: HTMLInputElement, name: Name, showNew: boolean) {
    const form = input.form!;
    const { found } = parse(form);
    const names = [name];
    const dependent = dependents[name];
    // Leave the other field alone until something has been typed in it.
    if (dependent && (form.elements.namedItem(dependent) as HTMLInputElement).value) {
      names.push(dependent);
    }
    setErrors((current) => {
      const next = { ...current };
      for (const each of names) {
        if (showNew || current[each]) next[each] = found[each] ?? "";
      }
      return next;
    });
  }

  return {
    setError: (name: Name, message: string) =>
      setErrors((current) => ({ ...current, [name]: message })),
    clear: () => setErrors({}),
    /** The props that connect one input to the schema. */
    field: (name: Name) => ({
      name,
      error: errors[name],
      onBlur: (event: FocusEvent<HTMLInputElement>) => {
        // Tabbing past an empty field is not yet a mistake.
        if (event.target.value) recheck(event.target, name, true);
      },
      onChange: (event: ChangeEvent<HTMLInputElement>) => recheck(event.target, name, false),
    }),
    /** Shows every problem and moves to the first. Returns the values when there are none. */
    validate(form: HTMLFormElement) {
      const { data, found } = parse(form);
      setErrors(found);
      const first = Object.keys(schema.shape).find((name) => found[name as Name]);
      if (first) (form.elements.namedItem(first) as HTMLInputElement).focus();
      return data;
    },
  };
}
