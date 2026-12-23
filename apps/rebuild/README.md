# Rebuild-App

Single React + Vite application backed by Convex. The sidebar, lists, forms, and detail views use one UI; Convex provides authentication, persistence, and file storage. The new deployment starts empty and does not import legacy/demo records.

## Local development

Requires Node.js 20.19+ and pnpm. Run both commands from `apps/rebuild` in separate terminals:

```sh
pnpm exec convex dev
```

```sh
pnpm dev
```

Open http://localhost:5173. Convex writes `VITE_CONVEX_URL` to ignored `.env.local`.

## Email

Magic links use the Brevo SMTP credentials configured on the local Convex deployment. The runtime variables are `EMAIL_SERVER_HOST`, `EMAIL_SERVER_PORT`, `EMAIL_SERVER_USER`, and `EMAIL_SERVER_PASSWORD`; set them with `convex env set` and pass secret values through stdin. The sender defaults to `app@lifesaving.team` and can be changed with `SENDER_EMAIL` and `SENDER_NAME`.

## Quality checks

```sh
pnpm lint
pnpm test:logic
pnpm test:browser
pnpm build
pnpm exec tsc --noEmit -p convex/tsconfig.json
```

`test:browser` runs a headless Chrome smoke test with Playwright and starts Vite on port 4174. Set `CHROME_PATH` to select another Chrome executable. It checks the public sign-in screen and keyboard form behavior without sending email.

The app stays separate from the existing Next.js app at the repository root. Shared DLRG values live in `src/domain`; Convex is the only application data source.

## UI components and Streamline gate

Use the existing shadcn/ui components for navigation, forms, tables, dialogs, confirmations, menus, and feedback. Keep generated components in `src/components/ui` and customize their variants/tokens to fit the design system. Use `Dialog` for forms and details, `AlertDialog` for destructive or consequential confirmations, and the mounted Sonner `Toaster` for short-lived feedback. Do not add a competing modal or toast system.

Remove disabled future actions, placeholder screens, duplicate labels, and explanatory copy the flow does not need. Keep each screen focused on its available actions and data. Add abstractions or dependencies only for an existing use case or repeated code.
