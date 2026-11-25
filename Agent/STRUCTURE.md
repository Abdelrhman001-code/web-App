# Project Structure Rules

Stack: Next.js (App Router), TypeScript, Tailwind, shadcn/ui, Supabase. Import alias: `@/` = `src/`.

Principle: Simple, feature-based, reusable, consistent. Do not add folders, files, or abstractions unless actually needed. If unsure, or a request conflicts with these rules, ask before proceeding.

## Structure (reference only, create folders when needed)

```text
src/
├── app/            # routes and layouts only
│   ├── (dashboard)/example/page.tsx
│   ├── layout.tsx, page.tsx, globals.css
├── components/
│   ├── ui/         # primitives (shadcn: Button, Input, Dialog)
│   ├── layout/     # Header, Sidebar, Footer, PageContainer
│   └── shared/     # reusable across features (DataTable, EmptyState, ConfirmDialog)
├── features/
│   └── example/
│       ├── components/   # UI + the page implementation
│       ├── hooks/
│       ├── services/     # data operations (Supabase calls)
│       ├── types.ts
│       └── index.ts      # public exports
├── hooks/          # hooks shared by 2+ features
├── lib/            # Supabase client, helpers, shared utilities
└── types/          # types shared by 2+ features
```

## Rules

**Routing (`app/`)**
- `page.tsx` is a thin entry point: import and render the feature page. No UI or business logic inside it.
  ```tsx
  import { CustomersPage } from "@/features/customers";
  export default function Page() { return <CustomersPage />; }
  ```
- Real page implementation lives in `features/[feature]/components/`. Never duplicate it in `app/`.
- No unnecessary route groups or nested layouts.

**Features**
- Each feature owns its components, hooks, services, and types.
- Feature-specific code never goes in global folders.
- Small features may have only the files they need. No empty folders.
- Do not create a feature per component.
- Cross-feature imports only through `index.ts`. Avoid circular dependencies.

**Shared code**
- Move code to shared only when 2+ features actually need it, not for possible future reuse.
- Data operations stay in feature `services/`, not in components.

**Placement**
| Type | Location |
|---|---|
| UI primitive | `components/ui/` |
| App layout | `components/layout/` |
| Reused across features | `components/shared/` |
| Used by one feature / page | `features/[feature]/components/` |

A component gets its own folder only if it has multiple related files.

**Naming**
- Folders and component files: kebab-case (`customer-form.tsx`)
- Components, types, interfaces: PascalCase
- Hooks: `use-customers.ts` (file), `useCustomers` (function)
- Functions and variables: camelCase
- No unnecessary abbreviations.

**General**
- Before creating anything: inspect the existing structure and check if it already exists (component, hook, service, utility).
- Follow existing patterns. Don't move or rename files without a clear reason.
- Add `"use client"` only when required.
- Keep files focused and reasonably sized.
- Preserve existing functionality when editing.
- No new dependencies unless necessary.