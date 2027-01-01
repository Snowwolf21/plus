// Creates the workspace's one CEO account. Nothing secret is stored: values come from
// the environment or are typed when asked.
//   npm run create-ceo
import { Writable } from "node:stream";
import { createInterface } from "node:readline/promises";
import { createClient } from "@supabase/supabase-js";
import { passwordProblem } from "../src/lib/password.ts";

let hidden = false;
const output = new Writable({
  write(chunk, encoding, done) {
    if (!hidden) process.stdout.write(chunk, encoding);
    done();
  },
});

async function ask(name, label, { secret = false } = {}) {
  if (process.env[name]) return process.env[name].trim();
  const prompt = createInterface({ input: process.stdin, output, terminal: true });
  const answer = prompt.question(`${label}: `);
  hidden = secret;
  const value = (await answer).trim();
  hidden = false;
  prompt.close();
  if (secret) process.stdout.write("\n");
  return value;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function must({ data, error }) {
  if (error) fail(error.message);
  return data;
}

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!url) fail("Set SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL.");
console.log(`Supabase project: ${url}`);

const key = await ask("SUPABASE_SECRET_KEY", "Secret (service role) key", { secret: true });
if (!key) fail("The secret key is required.");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const existing = must(await db.from("profiles").select("email").eq("role", "ceo").maybeSingle());
if (existing) fail(`A CEO already exists: ${existing.email}. Only one is allowed.`);

const email = (await ask("CEO_EMAIL", "CEO email")).toLowerCase();
const name = (await ask("CEO_NAME", "CEO full name")).slice(0, 80);
if (!email || !name) fail("Email and name are required.");

// Someone who has already signed up keeps their password and is made CEO.
let user;
for (let page = 1; !user; page += 1) {
  const { users } = must(await db.auth.admin.listUsers({ page, perPage: 200 }));
  user = users.find((item) => item.email === email);
  if (users.length < 200) break;
}

if (user) {
  if (!user.email_confirmed_at) fail("That person signed up but has not confirmed their email yet.");
} else {
  const password = await ask("CEO_PASSWORD", "CEO password", { secret: true });
  const problem = passwordProblem(password);
  if (problem) fail(problem);
  user = must(await db.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: { name },
  })).user;
}

must(await db.from("profiles").upsert({ id: user.id, email, name, role: "ceo", active: true }));
console.log(`${name} (${email}) is now the CEO.`);
