# Rebuild-App

Standalone React + Vite frontend for the lifesaving.team rebuild. It currently has no database or backend connection.

## Local development

Requires Node.js 20.19+ and pnpm.

```sh
pnpm install
pnpm dev
```

Then open http://localhost:5173.

This app is intentionally separate from the existing Next.js app at the repository root.

The current sign-in control only opens a local demo view. Its state is held in React and resets on reload; no account or backend session is created. The organization selector likewise switches between local sample organizations only.

## UI components

Use shadcn/ui components as the default for application UI: navigation, forms, tables, dialogs, confirmations, menus, and feedback. Keep generated components in `src/components/ui` and customize their variants/tokens to fit the design system. Use `Dialog` for forms and details, `AlertDialog` for destructive or consequential confirmations, and the mounted Sonner `Toaster` for short-lived success/error feedback. Do not add a competing modal or toast system.

## Streamline gate

At the end of every slice, remove disabled future actions, placeholder screens, duplicate labels, and explanatory copy the flow does not need. Keep each screen focused on its available actions and data. Add abstractions or dependencies only for an existing use case or repeated code.
