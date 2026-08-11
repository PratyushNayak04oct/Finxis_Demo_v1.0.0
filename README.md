# FINXIS Demo Website (Test / Customer Preview)

Lightweight interactive demo that mirrors the FINXIS desktop ERP (JavaFX) look and main flows. Mock data only — no database, SMTP, CSV import, or filesystem.

## Stack

- Next.js App Router (JavaScript / JSX)
- Tailwind CSS (FINXIS amber-glass tokens)
- GSAP (page enter + splash fade)
- shadcn/Radix primitives restyled to FINXIS
- Zustand (in-memory tyre-shop seed data)

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — splash plays, then the Home workspace.

## Demo areas

Home · Transactions · Accounts · Customer Detail · Credit · Inventory · Purchase Info · Reports · Alerts · Company

Theme toggle persists in `localStorage`. Mutations update UI + toasts only.
