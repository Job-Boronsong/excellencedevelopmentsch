# Torrential EduBase — Multi-Tenant SaaS Platform

A **multi-tenant SaaS platform** for Ghanaian schools: Django REST + React/Vite/TypeScript/Tailwind. Schools get a hosted school website and optional TSOS operational modules. Torrential Academy is Tenant 1.

## Architecture

| Layer | Tech | Port |
|---|---|---|
| Backend API | Python 3.12 + Django 6.0 + DRF + django-tenants | 8000 |
| Frontend SPA | React 19 + Vite 8 + Tailwind v4 | 5000 (dev webview) |
| Database | PostgreSQL (schema-per-tenant via django-tenants) | — |

## Multi-Tenancy Model

- **django-tenants** with PostgreSQL schema-per-tenant
- `public` schema: platform-level data (tenants, billing, plans, super-admin)
- Each school gets its own schema (e.g. `torrentialacademy`)
- Routing: `PUBLIC_SCHEMA_URLCONF` (`urls_public.py`) for platform routes; `ROOT_URLCONF` (`urls.py`) for tenant routes
- Subdomains: `schoolname.edubase.replit.app` → that school's Django schema

## Project Structure

```
excellencedevelopmentsch/           # Django project
├── manage.py
├── excellencedevelopmentsch/       # Settings, URLs, WSGI
│   ├── settings.py                 # SHARED_APPS / TENANT_APPS split
│   ├── urls.py                     # Tenant-level routes (school API + auth)
│   └── urls_public.py              # Platform routes (register, admin, plans, billing)
├── tenants/                        # Client + Domain models, onboarding API
│   ├── models.py                   # Client (tenant), Domain
│   └── api.py                      # SchoolRegisterView, SchoolAuthView, SchoolMeView
├── billing/                        # Subscription plans + Paystack
│   ├── models.py                   # Plan, Subscription (trial/cancel/months/discounts), PaymentRecord
│   └── api.py                      # Plans, PricingCalculator, PaystackInit/Verify/Webhook, Cancel, SetDiscount, GetSubscription
├── superadmin/                     # Platform owner management
│   └── api.py                      # Overview, SchoolList, SchoolDetail, Revenue
└── core/                           # Tenant-level school website content
    ├── models.py                   # HeroSlide, HomepageSection, News, Gallery, etc.
    ├── api.py                      # All school website API views
    └── serializers.py

frontend/src/
├── App.tsx                         # Multi-tenant routing (platform vs school mode)
├── api.ts                          # Axios client: platform API + tenant-aware school API
├── contexts/TenantContext.tsx      # Detect platform vs school mode from hostname/params
├── pages/
│   ├── platform/                   # Platform marketing site
│   │   ├── PlatformHome.tsx        # Landing page (hero, features, pricing preview)
│   │   ├── Pricing.tsx             # Full pricing page
│   │   └── Register.tsx            # School signup form
│   ├── superadmin/                 # Super-admin dashboard
│   │   ├── SuperAdminLogin.tsx
│   │   ├── SuperAdminApp.tsx       # Sidebar + nested routes
│   │   ├── Overview.tsx            # Stats, MRR, recent signups
│   │   ├── Schools.tsx             # All schools list + search/filter
│   │   ├── SchoolDetail.tsx        # School info + suspend/activate + payments
│   │   └── Revenue.tsx             # Monthly revenue bar chart
│   ├── schooladmin/                # School admin panel
│   │   ├── SchoolAdminLogin.tsx
│   │   └── SchoolDashboard.tsx     # Quick links to Django admin + upgrade CTA
│   └── [school website pages]      # Home, About, Academics, Gallery, News, etc.
└── components/                     # Layout, Navbar, Footer (all tenant-aware)
```

## Tenants in Database

| Schema | School | Domain | Status |
|---|---|---|---|
| `public` | Torrential EduBase (Platform) | localhost | active |
| `torrentialacademy` | Torrential Academy | torrentialacademy.edubase.replit.app | active |

## Plans

| Tier | Price (GHS/mo) | Key Features |
|---|---|---|
| Starter | 150 | School website, gallery, admissions, news |
| Growth | 350 | + Student records, attendance, fees, feeding |
| Pro | 600 | + Report cards, analytics, priority support |

## URL Routing

### Platform (public schema) — `urls_public.py`
- `POST /api/auth/login/` — Platform superadmin login (JWT)
- `POST /api/register/` — Register a new school (auto-provisions schema)
- `GET /api/plans/` — List subscription plans
- `POST /api/billing/pricing/` — Calculate pricing breakdown (months, discounts, Paystack fee)
- `POST /api/billing/inline-init/` — Initialize Paystack payment for registration popup
- `POST /api/billing/verify/` — Verify Paystack payment reference
- `POST /api/billing/webhook/` — Paystack webhook handler
- `GET  /api/billing/subscription/` — Get current subscription details (via SchoolAPIGateway)
- `POST /api/billing/cancel/` — Cancel subscription (via SchoolAPIGateway)
- `POST /api/platform/schools/<pk>/set-discount/` — Set special per-school discount (super-admin)
- `GET/POST /api/platform/overview/` — Super-admin stats
- `GET /api/platform/schools/` — All schools list
- `GET /api/platform/schools/<pk>/` — School detail
- `POST /api/platform/schools/<pk>/suspend/` — Suspend school
- `POST /api/platform/schools/<pk>/activate/` — Activate school
- `GET /api/platform/revenue/` — Monthly revenue

### Tenant (per-schema) — `urls.py`
- `GET /api/homepage/`, `/api/about/`, `/api/academics/`, etc. — School website API
- `GET /api/footer/`, `/api/news/`, `/api/gallery/` — Content API
- `POST /api/auth/login/` — School admin login (JWT)
- `GET /api/auth/me/` — Current school admin user info

## Dev Mode Tenant Switching

In development (Replit), use `?school=torrentialacademy` URL param to switch to school mode.
- `TenantContext` sets `schoolApiBase = '/api/school/torrentialacademy'`
- All `schoolApi(base).get('profile/')` calls (relative paths, NO leading slash) resolve to `/api/school/torrentialacademy/profile/`
- The `/api` Vite proxy forwards this to Django unchanged
- Django's `SchoolAPIGateway` in `urls_public.py` at `api/school/<schema>/<path>` handles schema switching

**Critical**: All `schoolApi` calls must use relative paths (no leading `/`). Leading slashes make axios treat the path as absolute (ignores baseURL), bypassing the `SchoolAPIGateway`.
The `normaliseBase()` helper in `api.ts` ensures the baseURL always ends with `/` for correct path joining.
The `adminApi(base)` baseURL is `${normaliseBase(base)}admin/` = `/api/school/torrentialacademy/admin/`, routed through the same gateway.

## Multi-School Routing — Source of Truth Priority

The `TenantContext` detects which school to show using this priority order:

**For school public pages (`/`, `/about`, etc.):**
1. `?school=<schema>` URL param (strongest — set by "View Site" links) → also written to `sessionStorage.school_schema_session`
2. `sessionStorage.school_schema_session` (persists across same-tab navigation after `?school=` is seen)
3. Platform mode (no school)

**For school admin pages (`/school-admin/*`):**
1. `?schema=<schema>` URL param (used by superadmin impersonation) → written to `sessionStorage.school_admin_schema`
2. `sessionStorage.school_admin_schema` (persists across school-admin navigations)
3. JWT claim decode — `schemaFromJwt()` decodes `localStorage.school_access_token` and reads the embedded `schema` claim (set at login by backend)
4. `localStorage.school_schema` (legacy fallback)

**Why JWT claims instead of just `localStorage.school_schema`:** `localStorage` is shared across ALL browser tabs on the same origin. If a superadmin opens multiple school admin tabs, or a different admin logs in, the shared key gets overwritten and all tabs see the wrong school. The JWT token is per-session (one token per login), so decoding it gives the exact school that token was issued for.

**Backend JWT claims:** `SchoolAuthView` now embeds `schema` and `school` as custom claims in the JWT via `refresh['schema'] = tenant.schema_name`. The `_tenant_for_user()` helper always does an email-based lookup first (authoritative), then falls back to the gateway's current tenant.

**Superadmin impersonation:** Opens `/school-admin?schema=<schema>` (not `/school-admin`) so `?schema=` takes priority over any stale JWT or localStorage.

**"View Site" links:** Both SchoolCMS and SchoolDashboard use `/?school=<schema>` with `target="_blank"`. Dashboard uses `me.schema || schema` (TenantContext) as fallback so the link is never bare `/`.

## Admin Credentials

| Role | URL | Username | Password |
|---|---|---|---|
| Platform Super Admin | `/superadmin/login` | admin@torrentialedubase.com | EduBase@2026! |
| Torrential Academy Admin | `/school-admin/login?schema=torrentialacademy` | info@torrentialacademy.com | Admin@1234 |
| Victoria Academy Admin | `/school-admin/login?schema=victoriaacademy` | admin@victoriaacademy.com | VictoriaAdmin@2026! |
| Django Admin (platform) | `/admin/` | admin@torrentialedubase.com | EduBase@2026! |

## Content Model Notes

- `News` model: has `image` (ImageField, optional) + `image_url` (URLField fallback) + `created_at` (DateTimeField). `published` is an auto-set DateField — do NOT filter as boolean.
- `GalleryImage` model: has `image` (ImageField, optional) + `image_url` (URLField fallback). Gallery images can be seeded via URL without file uploads.
- `Event` model: has `slug` (SlugField, unique), `time` (CharField, e.g. "9:00 AM – 3:00 PM"), `location` (CharField), `image_url` (URLField). Migration 0007 adds these fields with a `RunPython` slug-populator step. Important: `AddField` for slug must use `CharField` (no db_index) then `AlterField` to `SlugField(unique=True)` to avoid duplicate `_like` index creation.
- `SchoolStatsView`: counts `published_news` via `is_active=True` filter (NOT `published=True` which is a DateField).
- `SchoolAPIGateway`: uses `connection.set_tenant(tenant)` AND `request.tenant = tenant` for consistency with middleware.
- All `NewsSerializer` calls must pass `context={'request': request}` to build absolute image URLs.
- `EventDetailView`: at `/api/events/<slug>/` — handles event detail lookup by slug. Registered in both `urls.py` (tenant routes) and `SchoolAPIGateway._route()` in `urls_public.py`.

## UI Conventions

- Colour tokens:
  - `SEA / NAVY = '#0096c7'` — primary sea blue, borders, icon backgrounds
  - `DARK = '#012a4a'` — deep ocean dark backgrounds, navbar fill
  - `GOLD = '#c8960c'` — accent/CTA colour, active links, highlight text, buttons
  - In school page files `T = '#c8960c'` (gold, used for accent text on dark bg)
- Always use inline `style={{}}` — Tailwind CDN is unreliable in this environment
- All school pages use `useTenant()` to get `schoolApiBase` for API calls
- Platform pages use the global `api` instance (no tenant header needed)
