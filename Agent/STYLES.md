
## Before writing
Briefly check `package.json`, `globals.css`, and `components/ui` to see which font, colors, and UI library are already used. Document what exists. Do not assume anything is installed.

**General feel:** Clean, minimal, calm, professional SaaS dashboard. Comfortable for long daily use. No decorative gradients, heavy shadows, or heavy animation.

**Colors (use existing CSS variables/tokens if they exist):**
- Primary `#2563EB` · Page background `#F8FAFC` · Cards `#FFFFFF`
- Text `#0F172A` · Secondary text `#64748B` · Borders `#E2E8F0`
- Success `#16A34A` · Error `#DC2626` · Warning `#D97706`
- Use semantic colors only for status. Keep text readable on its background.

**Text:**
- Use the project's existing font (Geist Sans if confirmed), with system fonts as fallback (including Arabic support).
- Simple sizes: page title large and bold, section titles medium and semibold, body text 14px, small text 12px.
- Comfortable line height. No new fonts.

**Elements:**
- Spacing in multiples of 4px. Generous, even spacing. Page padding 16px mobile / 24px desktop.
- Rounded corners: inputs and buttons 8px, cards 12px, dialogs 16px.
- Prefer thin borders over shadows. Soft shadow only for dropdowns and dialogs.
- Buttons, inputs, cards, tables, badges, and dialogs look the same everywhere. Always reuse the existing `components/ui` components.
- Clear hover, focus (visible ring), and disabled states. Short, subtle transitions.

**Responsive:** Works on desktop, tablet, and mobile. Tables scroll inside their own container. No page-level horizontal overflow.

**RTL:** If the UI shows Arabic, support RTL using logical classes (`ms/me/ps/pe`).