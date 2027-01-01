# Plus

Plus is a print-production workflow app built with Next.js, TypeScript, Tailwind CSS, Zod
and Supabase. It covers order intake, designer handoff, print-operator queues and CEO
team controls.

## Run locally

You need Docker running, and Node 22.18 or later.

```bash
npm install
npx supabase start          # first run downloads the Supabase images
cp .env.example .env.local  # fill in the values from `npx supabase status`
npm run dev
```

Open <http://localhost:3000/signup> and create your account. Confirmation emails do not leave
your machine: read them at <http://127.0.0.1:54324>. Then make yourself the first CEO as
described under Accounts.

## Set up a hosted project

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the database: `npx supabase link`, then `npx supabase db push`.
3. In Authentication settings, keep **Allow new users to sign up** and **Confirm email** on.
   Set the minimum password length to 12 and require lowercase and uppercase letters, digits
   and symbols. The local setting does not carry over to a hosted project by itself.
4. Under URL Configuration, set the Site URL to your app's address and add
   `https://your-address/workspace` and `https://your-address/update-password` to the redirect URLs.
5. Set up your own SMTP server under Authentication. Supabase's built-in email is for testing
   and will not reach people outside your Supabase team.
6. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` where you host
   the app. Never put the secret or service-role key in a `NEXT_PUBLIC_` variable.

## Accounts

1. A person signs up with their first name, last name, email and password, typing the password
   twice. There is no role to choose. The
   password needs at least 12 characters, with an uppercase letter, a lowercase letter, a
   number and a special character.
2. They confirm their email address.
3. They wait. Nothing about them is added to the workspace, and they can see nothing.
4. The CEO opens **Team & settings**, chooses their role, and approves or rejects them.
   Rejecting deletes the sign-up.

While someone waits, Supabase Auth holds their name, email and hashed password. That is needed
so they can sign in once approved.

There is exactly one CEO, and the database refuses a second. Create that account once, after
applying the migrations:

```bash
npm run create-ceo
```

It asks for the project's secret (service role) key, then the CEO's email, name and password.
It uses the project in `.env.local`; set `SUPABASE_URL` to target another. Nothing is saved to
disk, and the secret key must never go in a `NEXT_PUBLIC_` variable or in git. If the email has
already signed up, that account becomes the CEO and keeps its password.

After that, the CEO approves everyone else, and only the CEO changes roles and accounts.
Managers can see the team but not change it. When someone leaves, deactivate the account
instead of deleting it: their jobs still refer to it.

Approval news appears as a message in the app, checked every 15 seconds while it is open. The
waiting person sees their account activate, and managers are told who joined, including people
approved since their last visit in the same browser. No email is sent.

## Who can do what

The database enforces these rules (`supabase/migrations`), so they hold even if someone calls
the API without the app.

| Role     | Sees                                        | Can change                              |
| -------- | ------------------------------------------- | --------------------------------------- |
| CEO      | Everything                                  | Orders, assignments, team, approvals    |
| Manager  | All jobs, activity, team members and roles  | Orders, assignments                     |
| Designer | Jobs assigned to them                       | Design status of their jobs             |
| Operator | Print-ready work and jobs they are printing | Print status of those jobs              |

## Project structure

```
src/
  app/            routes only: each page composes components
  components/
    ui/           generic building blocks (Button, Panel, Field, Dialog, Table, Avatar)
    auth/         sign-in and sign-up
    marketing/    home page
    workspace/    the signed-in app, one folder per feature
      navigation/ overview/ jobs/ orders/ team/ workload/ activity/ customers/
  store/          workspace state and actions
  server/         Server Actions: every change is checked here before it is saved
  lib/            types, Zod schemas and logic with no React, plus the Supabase connection
```

Code depends in one direction: `app` → `components` → `store` → `server` → `lib`. `components/ui` knows
nothing about print jobs. Feature components read what they need from the store, and the
small pieces below them take props. Put rules that can be tested in `lib/`.

## Validation

Zod schemas in `src/lib` check forms in the browser, every Server Action on the server, and
every record read from the database. Add a schema for any new input. Server Actions call the
database as the signed-in person, so the database rules below still apply. Someone who calls
Supabase directly skips Zod but not those rules. Sign-in and sign-up go straight to Supabase,
which enforces the password rule itself.

## Checks

```bash
npm run lint
npm test            # job lists, totals, queue and password rules
npx supabase test db # database permissions, needs the local stack
npm run build
# With a local stack and E2E_SUPABASE_URL / E2E_SUPABASE_SERVICE_ROLE_KEY set:
npm run test:e2e    # sign-in, order creation and password recovery
```

The browser tests create and remove uniquely named local test users and orders. They refuse
non-local Supabase URLs and start the built app on port 3100. Build with the same local Supabase
URL and publishable key first. Install Chromium with `npx playwright install chromium` before running them.

After changing the database, regenerate the types:

```bash
npx supabase gen types typescript --local > src/lib/database.types.ts
```

## Not included yet

File uploads and a price list.
