# Rebuild-App

Standalone React + Vite frontend for the lifesaving.team rebuild. The local demo remains the default; set `VITE_DATA_MODE=convex` to use the persistent Convex path.

## Local development

Requires Node.js 20.19+ and pnpm. Run both commands from `apps/rebuild` in separate terminals:

```sh
pnpm exec convex dev
```

```sh
pnpm dev
```

Then open http://localhost:5173. Convex writes the local deployment URL to the ignored `.env.local`. Add `VITE_DATA_MODE=convex` there to select persistent mode. Leave it as `demo` to use the existing mock workspace.

The Convex path includes email magic-link authentication, organization creation, paginated athlete lists, athlete create/edit/archive/restore, and server-side organization membership checks. It does not import data from the legacy app.

## Email setup

The magic-link path uses the Convex Auth email component with Resend. Add the values to the Convex deployment environment; never put the Resend key in Vite variables or source files:

```sh
pnpm exec convex env set --deployment local RESEND_API_KEY "replace-with-key"
pnpm exec convex env set --deployment local SENDER_EMAIL "verified-sender@your-domain.example"
pnpm exec convex env set --deployment local SENDER_NAME "lifesaving.team"
pnpm exec convex env set --deployment local SITE_URL "http://localhost:5173"
```

Convex Auth's current magic-link method uses a fixed English email text. The UI is German, so the outgoing message needs a deliberate template/provider decision before real users are invited. Keep real email testing in a controlled deployment and recipient set.

## Quality checks

```sh
pnpm lint
pnpm test:logic
pnpm build
pnpm exec convex dev --once --typecheck enable
```

The app stays separate from the existing Next.js app at the repository root. Shared domain values live in `src/domain`; frontend state and Convex persistence use separate adapters and models.

## UI components and Streamline gate

Use the existing shadcn/ui components for navigation, forms, tables, dialogs, confirmations, menus, and feedback. Keep generated components in `src/components/ui` and customize their variants/tokens to fit the design system. Use `Dialog` for forms and details, `AlertDialog` for destructive or consequential confirmations, and the mounted Sonner `Toaster` for short-lived feedback. Do not add a competing modal or toast system.

Remove disabled future actions, placeholder screens, duplicate labels, and explanatory copy the flow does not need. Keep each screen focused on its available actions and data. Add abstractions or dependencies only for an existing use case or repeated code.
