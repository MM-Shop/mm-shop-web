# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

This is the **public storefront** for mm-shop. Sibling repos: `mm-shop-api` (backend), `mm-shop-back-office` (admin panel).

## What this app is — and isn't

A **read-only product catalog SPA**. It lists products, shows detail pages, and lets the user select variants by criteria. There is **no cart, no checkout, no auth, no user account**. "Add to cart" `console.log`s and fires a toast — it's a placeholder, not a TODO that's almost done. Don't wire up cart Redux state without checking with the user first.

## Stack

React 19 + TypeScript, Vite 8, Tailwind 4 (via `@tailwindcss/vite`), Redux Toolkit with RTK Query, react-router 7, axios, zod. Tests use Vitest with `@testing-library/react` and `jsdom`. Package manager: pnpm.

## Commands

```bash
pnpm dev          # vite dev server (proxies /api → http://localhost:3000)
pnpm build        # tsc -b && vite build
pnpm lint         # eslint .
pnpm preview      # serve dist/
pnpm test         # vitest run
pnpm test:watch   # vitest watch
```

Single test file: `pnpm test path/to/file.test.ts` or `pnpm test -t "name"`.

## Environment

`VITE_API_BASE_URL` (default empty). In dev, `vite.config.ts` proxies `/api` to `http://localhost:3000`, so the default empty base URL works locally.

## Architecture

### Routes
`src/router.tsx` defines four routes inside one `AppLayout`:
- `/` → `HomePage`
- `/catalog` and `/catalog/:categorySlug` → `CatalogPage`
- `/product/:slug` → `ProductDetailPage`
- `*` → `NotFoundPage`

### State: RTK Query only
`src/store/index.ts` registers only `apiSlice`. There are no domain slices. `src/store/api/catalogApi.ts` injects `getProducts` (paginated, optional category filter) and `getProductBySlug`. `axiosBaseQuery.ts` bridges RTK Query → axios. Cache tags: `Products`, `Product`.

### Data pipeline (this is the important part)
Server responses are **not** consumed directly. The pipeline is:

1. axios fetches raw JSON
2. `src/api/schemas.ts` — zod parses into typed listing/detail shapes
3. `src/api/normalize.ts` — transforms into the normalized shape the UI uses

`normalize.ts` does two notable things:

- **Criteria valueType heuristics**: the listing endpoint omits `criteriaConfig` to save payload, so `normalize.ts` infers each criterion's type from raw values — hex strings → color, booleans → toggle, numbers → numeric, otherwise string. The detail endpoint carries the real config, which is preferred when present.
- **Discriminated-union `CriteriaValue`**: all downstream UI consumes this normalized shape, so changes to the server response usually only touch `schemas.ts` + `normalize.ts`.

When the API shape changes, fix it here — don't sprinkle conditionals into components.

### Variants & criteria
`useVariantSelection` (in `src/hooks/`) handles SKU resolution with a three-step fallback when the user clicks a criterion value: exact match → any active variant carrying that value → partial selection. This avoids dead-end states. Selection state is reflected in URL params and history is `replace`d on each change so back-button behaviour stays sane.

`useCatalogParams` manages `sort` + `page` query params, safe-coerces invalid values, and resets `page` to 1 on sort change.

### Product imagery
Product images are **procedurally generated** — there is no image CDN. `src/utils/productImage.ts` hashes the slug into HSL gradient + glyph code. `ProductImage` renders the gradient as the fallback/default. Don't add an `<img src={...}>` from the API unless you've checked whether the backend actually serves binaries.

### Components
Custom Tailwind primitives in `src/components/ui/` (Button, Badge, Icon, Input, Select, ProductImage, Toast, ErrorBlock, Skeleton, ButtonLink). `Icon.tsx` is a registry of inline SVGs — add new glyphs there rather than pulling in an icon font. Button variants: `primary | accent | secondary | ghost | outline | danger | danger-outline`. `cn()` from `src/utils/classNames.ts` is the clsx alias.

Feature folders: `layout/` (Header with mobile drawer, Footer, AppLayout, Breadcrumb), `catalog/` (filter UI), `product/` (CriterionSelector, StockBadge, VariantTable, ProductDetailSkeleton).

### Testing
`vitest.config.ts` uses jsdom and `@` → `src/` alias. `src/test/setup.ts` imports `@testing-library/jest-dom/vitest`. There is no MSW or shared fixture library — tests mock axios/fetch manually if needed.

### Toast
`ToastProvider` wraps `RouterProvider` in `App.tsx`. `useToast()` is the only notification mechanism — no library.
