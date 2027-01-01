import { z } from "zod";

const publicEnv = z.object({
  url: z.url(),
  key: z.string().min(1),
});

export function getPublicEnv() {
  // Each variable is named in full so that Next.js can put it in the browser bundle.
  const result = publicEnv.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  if (!result.success) throw new Error("Supabase is not configured. See README.md.");
  return result.data;
}
