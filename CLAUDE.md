# CLAUDE.md

This file provides guidance to Claude Code when working with this repository.

## Project Overview

Manzel (منزل) — Bilingual (Arabic RTL + English LTR) public website for a construction, interior design, and building materials company based in Kirkuk, Iraq. Displays products catalog (from Flask API) and project portfolio (file-based, from `src/data/projects.json`).

**Two-system architecture:**
- **Internal app** (Flask + SQLite): `C:\Users\msi-pc\Desktop\APP TEST\manzel_split\mobile_web` — manages products, invoices, customers (private)
- **This project** (Next.js): Public-facing website — products via Flask API, portfolio via local JSON data

## Tech Stack

- Next.js 16.4 (App Router, TypeScript)
- Tailwind CSS v4 (CSS-first config via `@theme` in globals.css)
- next-intl (i18n — URL-prefix routing `/ar/...`, `/en/...`)
- Framer Motion (scroll animations)
- yet-another-react-lightbox (project gallery)
- lucide-react (category icons)
- Fonts: Khalid Art Bold (Arabic headings, local), Tajawal (Arabic body, Google), Poppins (English, Google)

## Commands

```bash
npm run dev      # Dev server on localhost:3000
npm run build    # Production build — MUST pass with 0 errors
npm run start    # Production server
npm run lint     # ESLint check
```

## Build-Test-Verify Cycle

**CRITICAL: Follow this cycle for every change. Never skip step 2.**

1. **BUILD**: Write/modify code
2. **TEST**: Run `npm run build` — must complete with 0 errors
3. **VERIFY**: Open in browser, confirm page renders correctly in both `/ar` and `/en`

A feature is NOT complete until all 3 steps pass. Do not mark tasks as done based on code alone.

## Architecture

### i18n (Internationalization)

**Locales:** Arabic (`ar`, default, RTL) and English (`en`, LTR)
**Library:** `next-intl` with URL-prefix routing

```
/ar/...          → Arabic (RTL)
/en/...          → English (LTR)
/                → Redirects based on browser language (default: ar)
```

**Key i18n files:**
| File | Purpose |
|------|---------|
| `src/i18n/routing.ts` | Locale definitions (`['ar', 'en']`, defaultLocale: `'ar'`) |
| `src/i18n/request.ts` | Server-side getRequestConfig, loads messages |
| `src/i18n/navigation.ts` | Locale-aware `Link`, `redirect`, `usePathname`, `useRouter` |
| `src/proxy.ts` | Locale detection and redirect (Next 16 "proxy", formerly middleware) — matches every page path, so `/about` redirects to `/ar/about` |
| `src/messages/ar.json` | Arabic translations |
| `src/messages/en.json` | English translations |

**Translation usage:**
- Server components: `const t = await getTranslations("namespace")` from `next-intl/server`
- Client components: `const t = useTranslations("namespace")` from `next-intl`
- Metadata: `getTranslations` in `generateMetadata()`
- Links: ALWAYS use `Link` from `@/i18n/navigation`, NOT from `next/link`

### File Structure

```
src/
├── app/
│   ├── globals.css                     (Tailwind @theme, fonts, utilities)
│   └── [locale]/
│       ├── layout.tsx                  (locale-aware root: dir, lang, fonts, NextIntlClientProvider)
│       ├── page.tsx                    (Home)
│       ├── not-found.tsx, error.tsx
│       ├── [...rest]/page.tsx          (unknown paths → the translated not-found inside the layout)
│       ├── products/page.tsx           (Products listing)
│       ├── products/[id]/page.tsx      (Product detail)
│       ├── portfolio/page.tsx                    (Portfolio — 5 category cards)
│       ├── portfolio/[category]/page.tsx          (Category — projects grid)
│       ├── portfolio/[category]/[project]/page.tsx (Project detail — gallery, videos)
│       ├── contact/page.tsx                       (Contact)
│       ├── booking/page.tsx                       (Booking consultation)
│       ├── calculator/page.tsx                    (Cost calculator)
│       ├── testimonials/page.tsx                  (Client testimonials)
│       ├── about/page.tsx                         (About Us — story, timeline, team, values)
│       └── board/page.tsx                         («لوحتي» — saved products/projects; dynamic, rendered from `?i=`)
├── app/
│   ├── sitemap.ts                                 (Auto-generated sitemap — all routes, both locales)
│   ├── robots.ts                                  (Robots.txt — allow all crawlers)
│   └── api/board-card/route.ts                    (og:image of a «لوحتي» link — JPEG drawn with sharp)
├── components/
│   ├── SiteHeader.tsx      (client — fixed header: links, Tools dropdown, «لوحتي» heart, search, language,
│   │                        booking CTA; transparent only over a `data-header-overlay` hero, solid otherwise)
│   ├── MobileBottomNav.tsx (client — app-style bottom tab bar on < lg: home, products, «احسب الكلفة» (accent, middle — V17, instead of
│   │                        an extra sticky bar), portfolio, More; the "More" sheet has booking, contact, tools, about)
│   ├── ui/                 (design-system primitives for the 2026 redesign)
│   │   ├── PageHero.tsx     (server — rounded green top panel for every inner page; optional photo/breadcrumb)
│   │   ├── SectionHeader.tsx (server — badge + title + description + optional action)
│   │   ├── Button.tsx       (ButtonLink / buttonClasses — rounded-full primary|accent|outline|light…)
│   │   └── Surface.tsx      (surfaceClasses — rounded-3xl white/cream card with hover lift)
│   ├── home/               (homepage sections — also reused on inner pages)
│   │   ├── homeData.ts      (getHomeData: hero slides, steps, story, materials, featured 3, design/build pairs, testimonials, FAQ; getStats(page) — the one source of the counters)
│   │   ├── HomeHero.tsx (+ HeroSlides, HeroCaption), QuickAccessBar.tsx, ImageTile.tsx
│   │   ├── RenderToReality.tsx («صمّمناه، ثم بنيناه»), FeaturedWork.tsx, ProcessSteps.tsx, StoryStrip.tsx,
│   │   │   MaterialsSection.tsx, MiniCalculator.tsx, TeamSection.tsx — the Oct 2026 redesign (see "Home page" below)
│   │   ├── TrustSection.tsx (green stats + testimonials band — renders nothing when both are empty)
│   │   ├── OpenBooksSection.tsx («تعاقد مفتوح الدفاتر»: estimate vs actual of the sample house — home + portfolio; figures in src/data/showcase.ts)
│   │   ├── VisitSection.tsx (FAQ + map), ClosingCTA.tsx (accepts title/description)
│   │   └── CountUp.tsx      (client — animated "+500" style counters)
│   ├── portfolio/
│   │   └── ProjectsBrowser.tsx (client — category grid with its type / area filters behind one "Filter" button)
│   ├── board/              («لوحتي» — see its section below)
│   │   ├── SaveButton.tsx   (client — the heart: `overlay` on cards, `inline` on detail pages)
│   │   ├── BoardLink.tsx    (client — header heart with the saved count)
│   │   └── BoardActions.tsx (client — send on WhatsApp, share, clear / "save all"; keeps the link on my board)
│   ├── GlobalSearch.tsx    (client — Ctrl+K search overlay, products/portfolio/pages search)
│   ├── GlobalSearchLazy.tsx (client — lazy loader: imports GlobalSearch only on first open intent)
│   ├── Footer.tsx          (server — translated links, contact info)
│   ├── Logo.tsx            (server — dark/light logo variants)
│   ├── LanguageToggle.tsx  (client — AR/EN switch)
│   ├── AnimatedSection.tsx (client — Framer Motion scroll animations)
│   ├── FAQ.tsx             (client — accordion component, Framer Motion expand/collapse)
│   ├── ShareButtons.tsx    (client — social sharing: WhatsApp, Facebook, Telegram, copy link)
│   ├── ContactForm.tsx     (client — form with translated labels)
│   ├── MasonryProductCard.tsx / MasonryProjectCard.tsx (server — grid cards, overlay always visible on touch)
│   ├── ProductsFilter.tsx  (client — translated search/filter UI)
│   ├── ProjectGallery.tsx  (client — lightbox)
│   ├── VideoSection.tsx    (client — YouTube/local video embeds)
│   ├── ScrollToTop.tsx     (client — scroll-to-top button, appears after 400px)
│   ├── WhatsAppButton.tsx  (client)
│   └── Timeline.tsx        (client — interactive scroll-animated vertical timeline)
├── fonts/
│   └── khalid-art-bold.ttf (local Arabic display font)
├── i18n/                   (next-intl config)
├── data/
│   ├── projects.json       (the 5 portfolio categories; `projects` is empty — projects come from the internal app)
│   └── about.json          (About page data — timeline, team, values)
├── lib/
│   ├── api.ts              (Flask API calls for products, categories, contact, client-side search)
│   ├── portfolio.ts        (Portfolio data helpers — internal app API; unreachable = no projects)
│   ├── portfolioFilters.ts (areaRangeIndex, filterProjects, projectSpecs — pure, no data imports)
│   ├── board.ts            («لوحتي» entries: parseBoard, boardHref, toggleEntry, resolveBoard, boardMessage — pure)
│   ├── boardStore.ts       (client — useBoard / toggleSaved / writeBoard over localStorage)
│   ├── boardCard.ts        (server — cardSlots, renderBoardCard: the share-preview JPEG)
│   ├── about.ts            (getAboutContent(locale) — internal app, fallback about.json)
│   ├── pageMeta.ts         (pageMeta(): canonical + hreflang + openGraph image + twitter card for every page)
│   ├── jsonLd.ts           (businessLd / faqLd / projectLd — schema.org)
│   ├── stats.ts            (parseStat / visibleStats — counters, pure)
│   ├── phone.ts            (normalizeIraqiPhone)
│   ├── productAudit.ts     (checks used by scripts/audit-products.ts)
│   └── utils.ts            (cn, initials, stripTatweel)
├── messages/
│   ├── ar.json             (Arabic translations)
│   └── en.json             (English translations)
└── proxy.ts                 (next-intl locale routing — Next 16 name for middleware)
```

### Server vs Client Components

**Server Components by default.** Use `"use client"` ONLY for:
- `SiteHeader` — scroll detection, tools dropdown, `useTranslations`
- `MobileBottomNav` — active tab, "More" sheet state
- `AnimatedSection` — Framer Motion intersection observer
- `ProductsFilter` — URL param updates via `useRouter()`
- `ContactForm` — form state, submission, validation, `useTranslations`
- `ProjectGallery` — lightbox interaction
- `WhatsAppButton` — client-side interaction, `useTranslations`
- `LanguageToggle` — locale switching
- `ShareButtons` — Web Share API detection, clipboard, `useTranslations`
- `ScrollToTop` — scroll detection, Framer Motion
- `Timeline` — Framer Motion scroll-triggered animations, RTL detection
- `GlobalSearch` — Ctrl+K overlay, debounced search, keyboard navigation, recent searches
- `ProjectsBrowser` — portfolio category filters (type / area), state read from the URL
- `HeroSlides`, `RenderToReality`, `BeforeAfterSlider`, `StoryStrip`, `MiniCalculator` — home page interaction
- `SaveButton`, `BoardLink`, `BoardActions` — «لوحتي»: the visitor's board lives in their browser (`useBoard`)

### Data Flow

**Products (Flask API):**
```
Flask API (localhost:5000) → src/lib/api.ts → Server Component → props → Client Component
```

**Portfolio (internal app, «الموقع» → مشاريع المعرض):**
```
Flask /api/public/website/portfolio → src/lib/portfolio.ts (async, ISR 1h, tag site-content) → Server Component
                                   ↳ API unreachable: no projects (never the old sample projects) — empty categories hide themselves
```

- Product pages call typed fetch functions from `api.ts` (ISR, `revalidate: 3600`)
- Portfolio pages use synchronous helpers from `portfolio.ts` (static JSON, no API needed)
- All fetch functions return empty arrays or null on failure (graceful degradation)
- Client components receive data as props, never fetch directly
- Data (product names, project names) stays in Arabic regardless of locale

### URL-Driven Filtering

Products pages use `searchParams` for state:
- `/ar/products?category=3&subcategory=5&search=بلاط`

Portfolio uses category-based URL segments instead of query params:
- `/ar/portfolio/interior-design` (category page)
- `/ar/portfolio/interior-design/cafeteria-karbala` (project detail)

### Portfolio Structure

5 categories with file-based project data:
- `interior-design` — التصميم الداخلي
- `exterior-design` — التصميم الخارجي
- `execution` — التنفيذ
- `floor-plan` — الخرائط
- `finishing` — التشطيبات

Images stored in `public/portfolio/{category-id}/{project-id}/` (cover.jpg, 1.jpg, etc.)

Data managed in `src/data/projects.json`, accessed via `src/lib/portfolio.ts` helpers:
- `getCategories()`, `getCategory(id)`, `getProjects(categoryId?)`, `getProject(id)`
- `getFeaturedProjects()`, `getProjectImageUrl(cat, proj, file)`, `getProjectsByCategory()`, `getPortfolioFilters()`

### Portfolio Filters (`/portfolio/<category>`)

- A project can carry a `type` (id of one of its category's types) and specs: `area` (m² — the plot area for floor plans), `frontage` × `depth` (m), `floors` (1.5 = a floor and a half), `bedrooms`. They are entered in the internal app's project form; 0 / empty = not set, and `toProject` drops unset ones. In the app they are columns on `website_projects`, added by their own migration (`website_portfolio_specs_v1`) — `run_migration` never re-runs a recorded name, so a new column needs a new migration name, not a line in an old function.
- `/api/public/website/portfolio` returns `{ projects, filters: { types: [{id, category, name_ar, name_en}], area_bounds: [100, 150, 200, 300] } }`. Bounds `[100, 150]` mean: up to 100, 101–150, over 150. `getPortfolioFilters()` reads them; an API without `filters` (or the bundled fallback) gives no types and `DEFAULT_AREA_BOUNDS`, so no filter shows.
- Types and bounds are edited in the app: «الموقع» → مشاريع المعرض → «الأنواع ونطاقات المساحة» (`website_admin.project_filters`; types are the `project_types` list in `core/db/website_sections.py` — default ids are fixed because projects point at them — and bounds the `website_area_bounds` setting).
- `ProjectsBrowser` keeps the filters behind one "Filter" button (native `<details>` — the owner asked for a single button). A chip exists only if a project carries it, a row only if it offers a choice (≥ 2 options), and the button only if a row does: a category with nothing entered in the app shows the plain grid. A chip that would give no result with the other filter is disabled.
- Filter state lives in the URL (`?type=cafe&area=200`; `area` = the range's upper bound, `more` for the open range) through `history.replaceState` + `useSyncExternalStore` on `window.location.search`, so "back" from a project keeps it and a filtered view can be shared. Don't switch to `useSearchParams`: on these static pages it takes the grid out of the server HTML.
- Projects can also carry `kind` (built / design): a «منفّذ / تصميم» filter row (`?kind=`) and a badge on the card. Covers are `SiteImage` — never a fade-in that starts at opacity 0 (the old `BlurImage` hid every cover until JS).
- Project page = case study (V14): full-width cover with the title (`data-header-overlay`), info bar, brief / solution, design-vs-build sliders, `ProjectGallery` (wide-two-wide + lightbox), showroom materials (`ProductCard`), the client's verified testimonial (`project` slug), similar projects.
- Specs show on the card (`MasonryProjectCard`: area badge always visible, the rest in the overlay) and in the project page's info box; the labels come from `projectSpecs()`. Numbers are passed to the translator as strings so they stay Western digits.
- Every portfolio image (covers, gallery, before/after) is watermarked by the app at upload (`watermark_image` in `core/image_shrink.py`, `watermark_style(category)` in `website_admin.py`; owner's request Oct 2026 — ownership of designs, plans and built work): floor plans = centred logo up to 50% of the image at 15% opacity; designs / built work = centred logo up to 30% at 25%, dark logo on a bright photo, light logo on a dark one. Home «واجهة الموقع» images are not marked. At upload only; images already uploaded are not re-processed.
- Home `QuickAccessBar`: the last tile links to `/portfolio/floor-plan` (it used to be booking) and looks like the other five — the owner asked for no red accent tile. The booking CTA stays in the header, mobile nav, tools grid, closing CTA and footer.

### Key Files

| File | Purpose |
|------|---------|
| `src/lib/api.ts` | Flask API calls for products, categories, contact |
| `src/lib/portfolio.ts` | Portfolio data helpers (reads from projects.json) |
| `src/data/projects.json` | Portfolio categories and projects data |
| `src/lib/utils.ts` | `cn()` (classname merge), `initials()`, `stripTatweel()` |
| `src/app/globals.css` | Tailwind v4 `@theme` color/font definitions, custom CSS utilities |
| `src/app/[locale]/layout.tsx` | Root layout: locale, dir, fonts, NextIntlClientProvider |
| `src/app/sitemap.ts` | Auto-generated sitemap with all routes and both locales |
| `src/app/robots.ts` | Robots.txt configuration |
| `next.config.ts` | next-intl plugin + remote image patterns |
| `.env.local` | `NEXT_PUBLIC_API_URL=http://localhost:5000` |

## API Contract (Flask Backend)

All endpoints under `NEXT_PUBLIC_API_URL/api/public/` — used for **products only** (portfolio is file-based):

| Method | Path | Returns |
|--------|------|---------|
| GET | `/products` | Product[] (supports ?category_id, ?subcategory_id, ?search) — each with `colors: [{id, name, hex, image_path, available}]` |
| GET | `/products/<id>` | Product |
| GET | `/products/images/<path>` | Image file |
| GET | `/categories` | Category[] with nested subcategories |
| GET | `/calculator-pricing` | {pricing} — cost-calculator prices edited at `/admin/calculator-pricing` in the internal app |
| POST | `/contact` | 201 {ok, id} — accepts {name, phone, email, message}. `submitContact`/`submitBooking` treat HTTP 2xx as success |

**NEVER exposed by API:** price_cost, price_wholesale, quantity, min_quantity, customer_phone, contract_value, financial data.
Colour stock is reduced to `available: boolean` by the API (products with `track_stock=0` are always available) — never a quantity. Deployments without the colours change omit `colors`; `mapProduct` treats that as `[]`.

### Website management in the internal app («الموقع» menu, admin only)

- Sidebar group «الموقع» (`blueprints/website_admin.py`, `NAV_WEBSITE` in base.html): لوحة الموقع (site URL, publish key, «انشر الآن»), مشاريع المعرض (CRUD + images / YouTube videos / before-after pairs; tables `website_projects`, `website_project_media`), حاسبات الموقع, رسائل التواصل. Phase 2 adds النصوص والعناوين (90 marketing texts, AR+EN, catalogue generated from the translation files into `core/db/website_texts_catalog.py`), معلومات التواصل, الصور الرئيسية. Phase 3 adds آراء العملاء and صفحة من نحن (timeline / team / values) — flat items with `<field>_ar` / `<field>_en`, stored in `settings.website_sections` (`core/db/website_sections.py`, shared row editor `templates/_website_rows.html`). The About story/mission/vision and section headings are in النصوص والعناوين.
- Portfolio functions in `src/lib/portfolio.ts` are **async** (`getProjects`, `getProject`, `getFeaturedProjects`, `getProjectsByCategory`); categories stay static. Images are full URLs (ImgBB / `/api/public/website/media/…`) or `/portfolio/…` site paths — `getProjectImageUrl` passes both through. An empty list from a healthy API is respected (no fallback resurrection).
- «انشر الآن» → `POST {site}/api/revalidate` with header `x-revalidate-secret` (= env `REVALIDATE_SECRET` on the website host = «مفتاح النشر» in the app) → `revalidateTag(SITE_CONTENT_TAG)` + `revalidatePath("/", "layout")`. All API fetches carry the `site-content` tag (`src/lib/cacheTags.ts` — kept separate so client bundles don't pull portfolio data).
- **Texts / contact / images overrides:** `src/lib/siteContent.ts` fetches `/api/public/website/content` (`{texts:{ar,en}:{"ns.key": text}, site:{…}}`, ISR 1h, tag site-content) and `getSiteMessages(locale)` merges it over the bundled translation files — used by BOTH `src/i18n/request.ts` and `[locale]/layout.tsx`. Only existing string keys are overridden. Contact details and main images live in the `site` namespace (`site.phone_1`, `site.whatsapp`, `site.email`, `site.facebook`, `site.instagram`, `site.map_url`, `site.map_embed`, `site.hero_image`, `site.products_image`) — **never hardcode them**; use `t("site.…")` / `telHref()`.
- **Testimonials / About lists** arrive in the same content response as `sections: {testimonials, timeline, team, values}`. `getTestimonials(locale)` (`src/lib/testimonials.ts`) and `getAboutContent(locale)` (`src/lib/about.ts`) are **async** and localize with `localized(item, field, locale)` (blank English → Arabic). `sections` missing (API down / older API) → no testimonials at all (there is no bundled fallback — template quotes must never show) / `about.json` + `about.value_N_*` keys for the values only (team and timeline fallbacks are empty — unconfirmed milestones must not show). **Only testimonials with `verified` (true/1/"1"/"true") are shown**; `project` (slug) adds a «شاهد المشروع» link. No verified testimonials → `/testimonials` is noindex, out of the sitemap, and unlinked (footer, More sheet, search — `hasTestimonials` from the layout). An emptied list is respected: the testimonials band / About section is hidden. Value icons: `iconMap` in the About page must match `VALUE_ICONS` in the internal app.
- GlobalSearch reads projects from `/api/portfolio-index` (cached route) instead of bundling projects.json.
- Tests: `npm test` (vitest) — `src/__tests__/portfolio.test.ts` covers API / empty-list / fallback / image URLs / filter fields; `portfolioFilters.test.ts` the area ranges, filtering and spec labels.
- Project types, area ranges and the portfolio watermark: see "Portfolio Filters" above.

### Cost Calculator (`/calculator`)

- Prices live in the internal app (`core/db/calculator_pricing.py`, admin page `/admin/calculator-pricing`, stored as JSON in `settings.website_calculator_pricing`) and are served by `/api/public/calculator-pricing` (ISR 1h). `src/lib/calculator.ts` holds `DEFAULT_PRICING` (mirror of the Python defaults) used if the API is unreachable, and the pure `computeEstimate()`.
- Formula: built area = plot × coverage% × floors; turnkey = built × level rate — **all-inclusive** (kitchens, bathrooms, rooms; nothing is added on top); structure/finishing = share% of turnkey; plans = ($100 up to 200 m² of plot + $1 per m² above) × usd_rate; interior design = built × $/m² × usd_rate; exterior (facade) = facade length (linear m) × IQD/m. `usd_rate` is the internal app's exchange-rate setting (fallback 1500). Surcharges (renovation 15% / outside Kirkuk 10% / commercial 15%) multiply every line and are not shown as a note. Company/supervision fee (`company_fee`, 10%) is added as its own line on the execution cost only (turnkey/structure/finishing, after surcharges) — not on plans/design. Lines ≥5M round to 100k, smaller to 5k; totals in millions, small lines in thousands, Western digits.
- Floors: 1, **1.5**, 2, 3, 4 (`FLOOR_OPTIONS`) — 1.5 is a full ground floor + half an upper floor, i.e. built area × 1.5.
- **The per-m² rate is never shown to the visitor** — level cards carry only name + description; only the total range and breakdown appear. Don't bring the rate back into the UI.
- Built for people who don't know construction: "Where are you starting from?" presets (`PRESETS` — land → turnkey + plans, structure → finishing, design only) set the services in one tap; the plot area has common-size chips and a length × width helper; `Explain` (`CalcUI.tsx`, native `<details>`) gives plain-language help from the `help_*` keys; a "What does the price include?" section lists `includes_<build>` / `excludes` (newline-separated strings — these are commitments to the customer, change them only with the owner).
- Build time: `estimateDuration(build, builtArea, pricing.duration)` → months range shown in the result card (construction only). The factors (`duration.structure|finishing.{base_months, m2_per_month}`, `duration.spread_pct`) come from the internal app's pricing JSON / admin page like the prices; `DEFAULT_PRICING.duration` mirrors the Python defaults (owner's reference: 200 m² plot, two floors, turnkey = 7 – 9 months).
- A total with no range (design services only, low === high) is shown as one number — in thousands when under a million ("155 ألف دينار"), never "2.3 – 2.3".
- Editable from the internal app («الموقع» → النصوص والعناوين → «حاسبة التكلفة — الشرح والقوائم»): `help_services`, `help_level`, `s_includes`, `includes_*`, `excludes`, `includes_note`, `s_next`, `next_N_*`. Multi-line ones are split with `textLines()` (blank lines dropped). `help_size` is not editable there because it carries the `{coverage}` placeholder. A new editable key must be added to `core/db/website_texts_catalog.py` in the app.
- Level comparison: under the level cards, the same project's total at each level with a bar (only when a construction service is chosen — level doesn't affect plans/design).
- Budget (optional, in millions): `budgetFit()` tags the current estimate and each level within / close / over (within = even the top of the range fits); `maxPlotAreaForBudget()` finds the largest plot that fits and "Use this area" applies it.
- "What happens after the estimate?" — three steps from the `next_N_title` / `next_N_desc` keys.
- Single page, live update: sticky result card on lg, fixed `.calc-mobile-bar` above `MobileBottomNav` on mobile (globals.css lifts the floating buttons). "Accurate quote" form posts to `/contact`, landing in the internal app's contact messages.

### Area Calculator (`/area-calculator`)

- Factors (pieces per box per tile size, waste %, adhesive/grout kg per m² and bag sizes, silicone per wet room, paint coverage/coats, door/window m², bathroom/kitchen tiling heights) live under `area` in the same internal-app pricing JSON / admin page and `/api/public/calculator-pricing`; defaults mirrored in `DEFAULT_PRICING.area`.
- `src/lib/areaCalculator.ts` `computeArea()`: rooms (type room/bathroom/kitchen, L×W, doors, windows) → floor tiles (all floors), wall tiles (bathroom: perimeter × tile height − openings; kitchen: perimeter × backsplash height), adhesive/grout bags on tiled area, silicone per wet room, paint = ceilings + untiled walls − openings. Zero divisors fall back to defaults.
- Each material links to the catalogue: the page matches the porcelain category and its size subcategory ("60*60", "60 في 120 سم" → `60x60`, `60x120`) and the adhesives subcategory by name; paint links to a search. Shared UI (`Section`, `Segmented`, `OptionCard`, `OfferForm`) is in `src/components/calc/CalcUI.tsx`.

### Products Catalogue (`/products`)

- The page fetches **all** products once (`getProducts()`, ISR-cached, ~200 KB) and filters / searches / paginates in `src/lib/catalog.ts` — no per-filter API calls, so filters never wait on Render's cold start.
- URL state: `?category=<id>&subcategory=<id>&search=<q>&page=<n>` (24 per page). `catalogHref()` builds links; `{ anchor: true }` jumps to `#catalog`.
- Order: photographed products first, then `?sort=` (newest by default, name, or category). Empty categories/subcategories are hidden.
- Search is Arabic-normalised (diacritics, alef/ya/ta-marbuta variants) across name, details, category and colour names; every word must match.
- Components in `src/components/products/`: `CategoryNav` (sidebar on lg, chips below), `CatalogSearch`, `ProductCard`, `ProductImage` (falls back to a category placeholder if the file 404s), `ColorDots`, `CatalogPagination`, `ProductDetailView` (colour picker swaps photo + WhatsApp text), `categoryIcon`.
- Product images use optimized `next/image`. The product page has a 1:1 photo that opens a zoomable full-screen viewer (lightbox `Zoom` plugin) and thumbnails when the product and its colours have more than one photo (V22).
- While prices are off, `mapProduct` also drops description lines that quote a price (`withoutPriceLines`: `$`, دولار, دينار, اسعار…) — V19. The catalogue reads `?q=` as well as `?search=` (V23).

### «لوحتي» — the visitor's board (`/board`)

The last feature before development stopped (Oct 2026): a heart saves products, projects and floor plans; the board is sent to Manzel in one WhatsApp message or shared as a link.

- **The link is the board**, and the same text is what the browser stores (`localStorage` key `manzel-board`): `/board?i=p12.3~jcafeteria-karbala~p45` — `p<id>` product, `p<id>.<colour id>` product in a colour, `j<slug>` project. Newest first, at most `BOARD_MAX` (60). Only URL-safe characters, nothing encoded; `parseBoard` drops anything else. All of it is in `src/lib/board.ts` (pure).
- **Nothing is stored on a server and the internal app is not involved** — deliberately: a board kept in the app would open slowly whenever the app sleeps. The page is rendered by the server from the link with the same cached `getProducts()` / `getProjects()` requests, so it is dynamic (like the products pages), `noindex`, and not in the sitemap.
- **Mine or someone's?** There is no "shared" mark in the link, so a link copied from the address bar works. `BoardActions` compares the link with the browser's board: equal = mine (removing a heart replaces the URL; "Clear the board" shows); otherwise it is shown as it is, hearts add to mine, and "Save all" / "Open my board" show. `/board` with no items opens the visitor's own board. Never prune the stored board from what the server resolved — an unreachable API would wipe it; unresolved items just show the `some_unavailable` note.
- Hearts: `SaveButton` on `ProductCard` and `MasonryProjectCard` (beside the card's link, never inside it), and as a labelled button in `ProductDetailView` (saves the colour selected at that moment) and the project page. A product counts as saved whatever colour it was saved in; to change the colour, remove and save again.
- Page layout: one grid, product = `ProductCard`, project = `ImageTile` two cards wide. The 3:2 height comes from a spacer inside the `<li>`, not `aspect-ratio` on it — stretched to a row of product cards, that grew sideways into the next card.
- Share preview: `og:image` = `/api/board-card?i=…` (`src/lib/boardCard.ts`, sharp): 1200×630 JPEG, up to five photos + the logo, no text (no Arabic font needed on the server); no photos → logo card. `sharp` is therefore a runtime dependency. Drawn per request, no cache.
- WhatsApp text: `boardMessage()` cuts the names to a budget measured on the encoded text (Arabic is 6 characters a letter in a wa.me link); the link is always last.
- Counts use the `{count, plural, … {n} …}` pattern (number for the plural, string for Western digits). GA4 events: `board_save`, `board_send`.
- Tests: `board.test.ts`, `boardCard.test.ts`.

### Home page (Oct 2026 redesign, `manzel-redesign-tasks.md`)

- Selected projects drift sideways continuously (`FeaturedSlider`, every «مميّز» project — no limit, owner's request — else the newest 8; owner: smooth, not manual, landscape 16:9 photos, full width edge to edge on desktop — never portrait). Pure CSS marquee (`.featured-marquee`): the row is drawn twice (copy `aria-hidden` + `inert`) and slides by one copy, pauses on hover/focus, plain swipeable row under reduced motion. `useSnapCarousel` (`src/lib`) drives `StoryStrip` — it scrolls the row only, never the page.
- The project gallery includes the cover (the owner re-uploaded covers when the gallery skipped them).
- Order: hero → QuickAccessBar → numbers (TrustSection, ≥ 2 numbers) → design vs build → selected projects → how we work → (furniture scroll section, off unless `site.scroll_section` = "1") → open-book contract + the house month by month (dark band) → materials → mini calculator → team (members with a photo) → FAQ + map → closing CTA.
- **Every photo and list comes from the internal app** («الموقع» → واجهة الموقع: `hero_slides`, `process_steps`, `build_story`, `materials`; projects' «قبل/بعد» pairs; «مميّز»), never from files in this repo. A section with nothing entered is not rendered. Owner guide: `docs/how-to-add-photos.md`.
- Renders are never shown as built work: hero slides and projects carry `kind` (`design` default / `built`) → «تصميم» / «منفّذ» badge.
- `site.hero_video` empty = no video. The old gym clip and poster are gone (originals in `_media-originals/`); the default poster is `/images/hero-home.jpg` (a new name so no cache serves the old one).
- Project case-study fields from the app (`nameEn`, `locationEn`, `kind`, `duration`, `cost`, `challenge*`, `solution*`, `materials`) — `projectName()` / `projectLocation()` fall back to Arabic with `lang="ar"`.
- Pure selection logic in `src/lib/homeSections.ts` (`pickFeatured`, `pickPairs`, `cumulativePct`), tested.
- `BeforeAfterSlider` is a real `role="slider"` (arrow keys follow the screen in RTL, Home/End); the "before" image (design) sits on the start side.
- Only the hero and the open-book title are display-size; other home headings are `text-3xl md:text-4xl` without a badge (badges: open book, materials, closing CTA).

## Styling Rules

### Color Palette

Config is CSS-first via `@theme` block in `globals.css` — NOT in `tailwind.config.ts`.

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | #153C38 | Dark green (main brand), buttons, links |
| `primary-light` | #1E5650 | Hover states, secondary green |
| `primary-dark` | #0E2A27 | Footer bg, hero gradient dark end |
| `secondary` | #F1E9E8 | Cream backgrounds |
| `secondary-light` | #F7F2F1 | Very light cream |
| `secondary-dark` | #E0D3D1 | Cream borders |
| `accent` | #933928 | Red/brown accent, CTAs, highlights |
| `accent-light` | #B04A38 | Hover on accent |
| `accent-dark` | #7A2E20 | Darker accent |
| `surface` | #F7F2F1 | Page surface backgrounds |

### Fonts

- **Arabic headings:** Khalid Art Bold (local font, `--font-arabic`)
- **Arabic body:** Tajawal (Google Fonts, `--font-arabic-body`)
- **English:** Poppins (Google Fonts, `--font-english`)

Font selection is automatic via `[lang="ar"]` and `[lang="en"]` CSS selectors in globals.css.

### RTL/LTR Layout

- `<html lang={locale} dir={isRTL ? 'rtl' : 'ltr'}>` set dynamically in layout
- Use Tailwind logical properties: `ps-` `pe-` `ms-` `me-` instead of `pl-` `pr-` `ml-` `mr-`
- Arrow icons: `rotate-180` only needed in RTL mode
- Text alignment: default is already right in RTL, use `text-start` / `text-end`

### Custom CSS Classes

- `.bg-geometric` — subtle geometric pattern overlay
- `.accent-shimmer` / `.gold-shimmer` — animated accent gradient effect
- `.noise-overlay` — texture via `::before` pseudo-element
- `.skeleton` — loading shimmer animation

### Logo Component

- `<Logo variant="dark" />` — dark green logo for light backgrounds
- `<Logo variant="light" />` — cream/light logo for dark backgrounds
- Logo files in `public/images/logo-dark.png` and `public/images/logo-light.png`

## SEO & Structured Data

- All pages have `generateMetadata()` with OpenGraph tags
- Site address `https://www.manzel360.com` lives in `src/lib/siteUrl.ts` (`SITE_URL`) — used by `metadataBase`, sitemap, robots, JSON-LD and share links. Never hardcode the domain.
- Home page includes JSON-LD: Organization + LocalBusiness (HomeAndConstructionBusiness)
- `/sitemap.xml` auto-generated from portfolio data + static routes (both locales, hreflang)
- `/robots.txt` allows all crawlers
- Project detail pages use `openGraph.type: "article"` with cover image

## Marketing Features

### FAQ Section (Home Page)
- `FAQ.tsx` — server component, native `<details name="faq">`: answers are in the server HTML, one open at a time
- 6 Q&A items from the `faq` namespace (editable in the app); a question without an answer is hidden and left out of `faqLd`

### Social Sharing (Project Detail Page)
- `ShareButtons.tsx` in project info sidebar
- WhatsApp, Facebook, Telegram, Copy Link buttons
- Uses Web Share API on mobile, fallback buttons on desktop
- Translation namespace: `share`

### Loading Skeletons
- Only `products/loading.tsx` (live Flask data). Do NOT add `loading.tsx` to statically generated routes (or `[locale]/`): it wraps the page in a Suspense boundary, so the first HTML shows the spinner and the real content stays hidden until the whole document has streamed — it cost ~2s LCP on mobile.
- Uses `.skeleton` CSS class for shimmer animation

## Conventions

### Translations
- ALL UI text must use translation keys — NEVER hardcode Arabic or English strings
- Server components: `const t = await getTranslations("namespace")`
- Client components: `const t = useTranslations("namespace")`
- Add new keys to BOTH `src/messages/ar.json` and `src/messages/en.json`
- Translation namespaces: `nav`, `brand`, `home`, `stats`, `products`, `portfolio`, `contact`, `form`, `footer`, `common`, `errors`, `whatsapp`, `metadata`, `testimonials`, `calculator`, `booking`, `faq`, `share`, `about`, `search`, `board`

### Links
- ALWAYS use `Link` from `@/i18n/navigation`, NOT from `next/link`
- This ensures locale prefix is automatically added to all links

### Prices
- There is no `formatPrice` helper: amounts use `n.toLocaleString("en-US")` inside a translation key (`home.openbooks_amount`, `products.price_IQD`) so digits stay Western.
- Product prices: the API sends `price_retail` + `currency` for nearly every product; `mapProduct` reads them into `price / priceUnit / currency`, but only with `NEXT_PUBLIC_SHOW_PRICES=true` — off, `mapPrice` drops them so they don't even reach the page source. The pricing policy is the owner's decision.
- Never show cost or wholesale prices

### Next.js Patterns
- Page props use async params: `params: Promise<{ locale: string; id: string }>` and `searchParams: Promise<{...}>`
- Images via `next/image` with `getProductImageUrl()` (products) / `getProjectImageUrl()` (portfolio) helpers
- Handle missing images: always show a placeholder/fallback

### Error Handling
- API failures: show fallback UI, never crash the page
- Empty data: show translated "no results" message, not a blank page
- Loading states: use spinner (language-agnostic)

## Design System (September 2026 redesign — "Model A")

- Cream page (`body` = `surface`), white rounded-3xl cards, green (`primary`) bands as inset rounded panels, accent for CTAs. Soft rounded corners everywhere.
- Every inner page starts with `<PageHero badge title description [imageUrl] [breadcrumb] />`. Pages without a dark hero (product detail, project detail) start with a breadcrumb at `pt-24 md:pt-28` — SiteHeader then stays solid automatically.
- Any new dark top section must carry `data-header-overlay`, otherwise the header renders solid white over it.
- Reuse `SectionHeader`, `ButtonLink`, `ImageTile`, `TrustSection`, `ClosingCTA` instead of hand-rolling section headers/CTA bands.
- Hover-only UI must also work on touch: show overlays by default and hide them only under `[@media(hover:hover)]`.

## Performance Rules (iOS Safari)

Hard-won rules from the July 2026 iPhone performance fix — do not regress these:

- **Device detection:** `src/lib/device.ts` (`useDevice()` → `desktop | ios | android | mobile` + `constrained` for Save-Data/low-memory) and `src/lib/deviceScript.ts` (inline head script setting `html[data-device]` before paint). Gate platform-specific CSS with `html[data-device=…]` — width queries miss iPad Pro. Touch devices get no `backdrop-filter` and no `.noise-overlay`.
- **HeroVideo:** poster is a real `<Image priority>`; the video fades in only on `playing`, is dropped if autoplay is refused (iOS Low Power Mode → poster stays), is skipped on `constrained` devices, is skipped under `prefers-reduced-motion` (poster only), and pauses when the hero leaves the viewport so it never decodes alongside the furniture video. Video and poster paths are `site.hero_video` / `site.hero_image`.
- **Horizontal overflow:** `body { overflow-x: clip }` plus `overflow-x-clip` on components with sideways entrance animations (Timeline). Overflow makes iOS zoom the whole page out. Use `clip`, never `hidden` (breaks `position: sticky`).

- **Media budgets:** videos in `public/` ≤ 1.5 MB (H.264, CRF 28, no audio, `+faststart`); images ≤ 300 KB. Originals are backed up in `_media-originals/` (gitignored). Compress with `ffmpeg-static` (devDependency) + `sharp`.
- **Videos:** always `preload="metadata"` (or `"none"` + IntersectionObserver) with a `poster` image — NEVER `preload="auto"`. Two videos decoding at once exceed iOS Safari's media memory budget and one silently fails to render (this was the original "video not showing" bug).
- **R2 images bypass `/_next/image`:** images from `img.manzel360.com` load straight from Cloudflare via `loaderFor(src)` in `src/lib/imageLoader.ts` — the 640px `<stem>.thumb.webp` (made by the app for every upload) for widths ≤ 640, the full image above. `/_next/image` on Render isn't edge-cached (`cf-cache-status: DYNAMIC`), resizes on first request (0.4–0.7s each) and loses its cache on every deploy — that was the slow first load. Any component showing app-supplied images uses `SiteImage` (`@/components/SiteImage`, works from server components) or passes `loaderFor`; never `next/image` directly. Don't set a global `images.loaderFile` — it would take the optimizer away from local images. `ProductImage` retries a failed thumb full-size before the category placeholder.
- **Scroll scrubbing** (`ScrollVideoSection`): `scrubMode(useDevice())` in `src/lib/scrubFrames.ts` picks the experience — every device scrubs still frames (`useFrameScrub` draws `public/scrub-frames/<size>/NNN.webp` on the canvas; `scrubFrameSize()`: 1440 desktop, 1080 phones/tablets; no video, no seeking, no autoplay — so it works in iOS Low Power Mode), Save-Data/low-end phones → poster only. There is no scrub video any more: the 960px all-intra desktop video looked blurry, and a sharp 1440 one is 4 MB against 1.9 MB of WebP frames. Mode is `"pending"` until hydration, so the server HTML is identical for every device and carries no frames. The section height is CSS (`.scrub-section` in globals.css: 500vh desktop, 300vh per `html[data-device]` phones) — never set it from React, or the page jumps when hydration changes it (it used to: 3320px → 1195px). Frames load when the section is one screen away, every 8th first. HeroVideo attaches its video only after the window `load` event.
- **Scrub poster:** `public/images/furniture-poster.jpg` is the video's **last** frame (finished room) and sits under the canvas in the server HTML. Never the first frame — it is blank white, and on the white section that read as an empty box (the Sept 2026 "video doesn't show on phones" bug). A test asserts it has dark pixels.
- **Scrub frames:** every 2nd frame from frame 4 (frames 0–3 are blank), square WebP q72, 59 frames per size: `1080/` ≈ 1.4 MB (phones), `1440/` ≈ 1.9 MB (desktop, the original's size) — `SCRUB_FRAME_COUNT` and `SCRUB_FRAME_SIZES` must match (tests check count, size and budgets: 1.5 MB / 2 MB). Not smaller: 640px frames looked blurry on 3× phones (the 3:4 phone box crops the square, so ~75% of the width is shown), and the 960px desktop video looked blurry too. Keep them square — tablets show a square box. Regenerate each size `S` from the original: `node_modules/ffmpeg-static/ffmpeg.exe -i _media-originals/furniture-scrub.mp4 -vf "select='gte(n\,4)*not(mod(n-4\,2))',scale=S:-1:flags=lanczos" -vsync vfr -c:v libwebp -quality 72 -compression_level 6 -start_number 0 public/scrub-frames/S/%03d.webp`; poster: `-vf "select='eq(n\,120)',scale=1080:-1:flags=lanczos" -vsync vfr -frames:v 1 -q:v 4 public/images/furniture-poster.jpg`.
- **Expensive effects are desktop-only:** large-radius `blur-[100px+]` layers, `.noise-overlay` (feTurbulence), `backdrop-blur` on fixed elements, and infinite `background-position` shimmers are all gated behind `md:` / `@media (hover: hover)` / `html[data-device]`. Do not add new ones over video or fixed elements on mobile. SiteHeader and MobileBottomNav use solid backgrounds.
- **Scroll/resize listeners:** rAF-throttle them (see `SiteHeader.tsx`, `ScrollVideoSection.tsx`). iOS fires `resize` continuously while the URL bar collapses during scroll. Prefer IntersectionObserver where possible.
- **API fetches:** every fetch in `api.ts` has `AbortSignal.timeout(...)` (5s reads / 30s writes). The Flask API on Render free tier cold-starts for 30-60s — never let a fetch block without a timeout.
- **Static rendering:** `[locale]/layout.tsx` has `generateStaticParams` + `setRequestLocale(locale)` (also in the home page). Call `setRequestLocale` in new pages that should prerender; without it the page renders dynamically on every request.
- **GlobalSearch** is mounted via `GlobalSearchLazy` — its bundle (projects.json + framer + icons) loads only on first open (Ctrl+K or navbar button event `open-global-search`). Don't import `GlobalSearch` directly in the layout.
- **SplashScreen** is a server component + pure CSS (`.splash` in globals.css), ~1s, painted with the first frame. `SPLASH_BOOT_SCRIPT` (`deviceScript.ts`, in `<head>`) adds `html.no-splash` on repeat visits and lets a tap skip it. Never make it client-mounted again: appearing after hydration pushed LCP to ~5s.
- **Nothing visible may ship `opacity:0` in the server HTML.** framer-motion `initial={{opacity:0}}` keeps content hidden until JavaScript loads (~4–5s on a slow phone). `AnimatedSection` is a CSS scroll-driven reveal (`.reveal`, `animation-timeline: view()`, visible where unsupported), `PageTransition` is a CSS fade (`.page-fade`), `.hero-rise` is CSS and moves only (no opacity — Oct 2026: starting transparent, the hero title only became visible when the busy main thread ran the animation, ~5 s LCP on a throttled phone). Use these instead of framer entrance animations for content.
- **Fonts:** Playfair (English `.font-display` only) has `preload: false`; Tajawal loads `arabic` + `latin` (digits inside Arabic text) in weights 400/500/700.
- **LCP on the home page is the hero title text** (a full-viewport photo is not an LCP candidate in Chrome), so it waits for the Thmanyah Display Bold face; the six preloaded Thmanyah faces (~480 KB) share the bandwidth with it. Not preloading the four body faces cut the throttled-trace LCP 5.1 → 3.8 s but raised Lighthouse's simulated FCP — left as is pending a decision (Oct 2026).
- **Lighthouse (mobile, Sept 2026):** perf 76–87, accessibility 95–100, best practices 96–100, SEO 100. Measure with `npx lighthouse@12 <url> --throttling-method=devtools` too — the default simulated mode over-weights JS.
- **Static rendering:** all pages except `/products`, `/products/[id]` (live Flask data) and `/board` (rendered from its link) are SSG — keep `setRequestLocale(locale)` in new pages.

## Review pass (Nov 2026, branch `claude/review-improvements`)

- `next` 16.4.3 (security fixes), `next-intl` 4.14, `sharp` 0.35.5; `npm audit --omit=dev` = 0. The lock file is in sync again (`npm ci` failed before).
- The stricter `react-hooks/set-state-in-effect` rule of eslint-config-next 16.4 is on: reset state while rendering (see `GlobalSearch`) instead of in an effect.
- Sitemap: one `<url>` per locale with ar / en / x-default (`src/lib/sitemapEntries.ts`).
- Layout has a "skip to content" link (`common.skip_to_content`) → `<main id="main-content">`; breadcrumbs are `<nav aria-label={common.breadcrumb}>`, the header nav `nav.main_nav`.
- `PORTAL_DEMO_URL` is empty without `NEXT_PUBLIC_API_URL` and the open-books button hides.

## Common Pitfalls — Do NOT

- Do NOT use `pl-` `pr-` `ml-` `mr-` — use logical `ps-` `pe-` `ms-` `me-` for RTL
- Do NOT use `Link` from `next/link` — use `Link` from `@/i18n/navigation`
- Do NOT hardcode Arabic or English text — use translation keys
- Do NOT fetch data in client components — fetch in server components, pass as props
- Do NOT hardcode `localhost:5000` — always use `NEXT_PUBLIC_API_URL`
- Do NOT skip `npm run build` test before considering a feature done
- Do NOT show products/projects without images as broken — show placeholder
- Do NOT use `tailwind.config.ts` for colors — use `@theme` in `globals.css`
- Do NOT forget `revalidate: 3600` on fetch calls (ISR)
- Do NOT use dynamic `import()` with template literals for messages — use static imports with a map

## Dependencies on Flask Backend

The Flask app MUST be running for:
- `npm run build` (fetches product/category data at build time)
- `npm run dev` (fetches product/category data on each request)
- Product images (served from Flask)

Portfolio pages read from Flask; when it is unreachable they show no projects (the old sample projects were removed from `src/data/projects.json` before launch; their images — gym shots and placeholders — were deleted from `public/portfolio/` on the owner's word, Oct 2026; copies in `_media-originals/portfolio-samples/`).

If Flask is down, product pages render with empty/fallback content (no crash). Portfolio pages work normally.

## Maintenance

After major changes, update this CLAUDE.md file to reflect:
- New pages or components added
- API contract changes
- New conventions or patterns
- New translation namespaces or keys
- Resolved pitfalls worth documenting

## Important Note

After major changes, please update this file (CLAUDE.md) — keep this file up-to-date with project status.

## Pre-launch fixes (Oct 2026, branch `pre-launch-fixes`)

The owner's checklist is `docs/pre-launch-tasks.md`; the plan `docs/superpowers/plans/2026-10-22-pre-launch-fixes.md`; what the internal app still needs `docs/internal-app-todo.md` and `docs/portal-todo.md`.

- **No invented content, empty hides.** Team, testimonials, timeline and counters come from the internal app; a section with nothing real in it disappears (team / timeline / testimonials band / counter band). Bundled fallbacks no longer contain template people or quotes.
- **Empty portfolio categories** (`getActiveCategories()`) are hidden from the bento, the category cards, the filter buttons, the QuickAccessBar and the sitemap; their page shows "coming soon" + booking and is noindex. Adding a project shows the category again automatically.
- **Counters** (`getStats(page)`): products = live product count, sections = active categories, years / projects / clients = `stats.*_count` texts (empty in the bundled files — the owner fills them in from the app). The number is in the server HTML; `CountUp` only animates it (not under reduced motion). `stats.products_count` was removed so the computed count can't be overridden.
- **Tatweel:** the app's H1 text has «شريـــكك»; `HomeHero` renders it `aria-hidden` with the plain word (`stripTatweel`) in `sr-only`.
- **Calculator:** `kitchen` (with/without — takes `pricing.kitchen[level]` off turnkey/finishing; the toggle shows only where that price is > 0, `kitchenOption()`, so it never appears without changing the total) and `based_on_projects` («مبنية على كلفة N مشروع», hidden at 0) live in the pricing JSON. The WhatsApp message ends with a link that reopens the calculator with the same choices (`estimateToQuery` / `queryToEstimate`, read from `window.location` after hydration). The calibration test for the portal house is `it.skip` until the owner's new prices.
- **Products:** `productTitle()` uses the first line of `details` as the title when the name is a supplier code and that line is a short Arabic name (not colours, numbers or prices) — the code shows underneath. Sort `?sort=newest|name|category` (photographed products still first). `hidden` products (once the API sends the flag) are left out. `node scripts/audit-products.ts` writes `reports/products-audit.csv` + summary — read-only.
- **SEO:** every page's metadata goes through `pageMeta()` (canonical, hreflang ar/en/x-default=ar, og image, twitter `summary_large_image`); the layout sets defaults without a canonical. Share images `public/og-*.jpg` are drawn by `node scripts/make-og-images.ts` (sharp/Pango — request-time rendering doesn't join Arabic letters); rerun after changing the hero/CTA texts. JSON-LD: one `HomeAndConstructionBusiness` (no `geo` until the owner confirms coordinates) + `FAQPage` on home, `CreativeWork` on project pages. `NEXT_PUBLIC_ALLOW_INDEXING=false` (staging) closes robots.txt and noindexes every page; unset = indexed. The sitemap includes visible product pages.
- **Scroll section kept:** T12 replaced it with a «كيف نعمل» cards section; the owner asked to bring the scroll-scrubbed furniture section back (Oct 2026), so it is on the home page again and «كيف نعمل» was removed. Don't remove it again without asking.

## Launch fixes (Dec 2026, branch `launch-fixes`)

- **Booking calendar** counts days in `Asia/Baghdad` (`src/lib/bookingDate.ts`): "today" is read in the browser after hydration (`useSyncExternalStore`, server snapshot = null → every day disabled), because `/booking` is prerendered and a build-time "today" left past days open. The date is checked again on submit (`booking.date_unavailable`).
- **Counts use ICU plural** with a `n` string for Western digits: `portfolio.projects_count`, `portfolio.images_count`, `home.materials_count` (`plurals.test.ts`).
- **Project `kind`** defaults to `design` in `toProject` — anything not marked «منفّذ» shows «تصميم».
- **Privacy page** `/privacy` (namespace `privacy`), footer link, and `PrivacyNote` (`common.privacy_note`) under the contact, booking and quote forms. Its text describes the real data flow — change it with the data flow, and only with the owner.
- **Analytics** (`src/lib/analytics.ts`, `AnalyticsEvents.tsx`, mounted by `Analytics` only when an ID is set): `trackLead(form)` = GA4 `generate_lead` + Pixel `Lead` on every sent form; one capture-phase click listener sends GA4 `contact_click` + Pixel `Contact` for any `wa.me/<number>` or `tel:` link (don't add per-link tracking); `calculator_estimate` once per visit; Pixel `PageView` on client navigation. IDs live only in Render env.
- **ClosingCTA** takes `whatsapp={{ label, message }}` to show one WhatsApp button (products banner).
- **Product JSON-LD** (`productLd`): no `offers` while prices are off, no `brand` (Manzel sells, doesn't make).
- **Open-books card** carries «مثال توضيحي» (`home.openbooks_example*`) — the 250 m² house is illustrative.
- **Publishing:** `/api/revalidate` refreshes `/ar` and `/en` at once (checked on a local build against a mock API). Stale `/en` came from saving in the panel without publishing; the app now publishes on every save. Panel text defaults are checked against `src/messages` by the app's `tools/sync_site_texts.py` — run it after changing a panel-editable key here.
