# Plus

Plus is a print-production workflow demo built with Next.js, TypeScript, Tailwind CSS, and Zod.
It demonstrates order intake, designer handoff, print-operator queues, and CEO workspace controls.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use **Preview the workspace** to explore
the role-specific views. From the workspace, change the preview role to see CEO, manager,
designer, and operator workflows.

## Demo behavior

- Managers and the CEO can create print jobs for flyers, stickers, and banners.
- Orders capture customer, size and unit, material, quantity, unit price, due date, and designer.
- Totals are calculated from quantity and unit price; input is validated with Zod.
- Designers can start design, request clarification, or pass a job to print.
- Operators can start and complete print jobs.
- The CEO can preview team-role changes and account status in Team & settings.

The workspace uses in-memory sample data. It does not include sign-in, a database, file storage,
or server-side authorization. The role selector and controls are for UI preview only and must not
be used as production access control. Connect an identity provider, persistent data store, and
server-side permission checks before using this with real customer or production data.

## Checks

```bash
npm run lint
npm run build
```
