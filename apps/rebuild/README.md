# Rebuild-App

Standalone React + Vite frontend for the lifesaving.team rebuild. It currently has no database or backend connection.

## Local development

Requires Node.js 20.19+ and pnpm.

```sh
pnpm install
pnpm dev
```

Then open http://localhost:5173.

## Quality checks

```sh
pnpm lint
pnpm test:logic
pnpm build
```

This app is intentionally separate from the existing Next.js app at the repository root.

The demo entry opens a local workspace with no organization. Creating an organization adds it to the central organization and membership model in `src/features/organizations/model.ts` and activates it in memory. Athletes use an organization-scoped model in `src/features/athletes/model.ts`. State resets on reload; no account or backend session is created.

## UI components

Use shadcn/ui components as the default for application UI: navigation, forms, tables, dialogs, confirmations, menus, and feedback. Keep generated components in `src/components/ui` and customize their variants/tokens to fit the design system. Use `Dialog` for forms and details, `AlertDialog` for destructive or consequential confirmations, and the mounted Sonner `Toaster` for short-lived success/error feedback. Do not add a competing modal or toast system.

## Streamline gate

At the end of every slice, remove disabled future actions, placeholder screens, duplicate labels, and explanatory copy the flow does not need. Keep each screen focused on its available actions and data. Add abstractions or dependencies only for an existing use case or repeated code.
