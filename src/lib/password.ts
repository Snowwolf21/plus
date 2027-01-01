// Supabase enforces this rule (see supabase/config.jsonc). This copy tells people what is
// missing before they submit, so it must accept the same characters.
const requirements = [
  { pattern: /^.{12,}$/, missing: "12 or more characters" },
  { pattern: /[A-Z]/, missing: "an uppercase letter" },
  { pattern: /[a-z]/, missing: "a lowercase letter" },
  { pattern: /[0-9]/, missing: "a number" },
  { pattern: /[!@#$%^&*()_+\-=[\]{};'\\:"|<>?,./`~]/, missing: "a special character like ! or #" },
];

export const passwordRule =
  "At least 12 characters, with an uppercase letter, a lowercase letter, a number and a special character.";

export const passwordRequirementCount = requirements.length;

/** How many of the requirements the password meets. */
export function passwordStrength(password: string): number {
  return requirements.filter(({ pattern }) => pattern.test(password)).length;
}

/** What the password still needs, or an empty string when it is strong enough. */
export function passwordProblem(password: string): string {
  const missing = requirements
    .filter(({ pattern }) => !pattern.test(password))
    .map((requirement) => requirement.missing);
  if (missing.length === 0) return "";
  return `Your password still needs ${new Intl.ListFormat("en-US").format(missing)}.`;
}
