# Excellence & Development School Website

A full-stack school website: **Django REST API** backend + **React** (Vite + TypeScript + Tailwind) frontend.

## Architecture

| Layer | Tech | Port |
|---|---|---|
| Backend API | Python 3.12 + Django 6.0 + DRF | 8000 |
| Frontend SPA | React 19 + Vite 8 + Tailwind v4 | 5000 (webview) |
| Database | SQLite (db.sqlite3) | — |

## Project Structure

```
excellencedevelopmentsch/        # Django project
├── manage.py
├── db.sqlite3
├── excellencedevelopmentsch/     # Settings, URLs, WSGI
└── core/                         # Models, views, serializers, API, templates
    ├── models.py                 # All database models
    ├── serializers.py            # DRF serializers
    ├── api.py                    # API views (DRF APIView)
    ├── views.py                  # Legacy Django template views (kept as fallback)
    └── templates/                # Django templates (fallback)

frontend/                        # React SPA
├── src/
│   ├── App.tsx                  # Router + all route definitions
│   ├── api.ts                   # Axios API client functions
│   ├── types.ts                 # TypeScript interfaces
│   ├── index.css                # Global styles + Tailwind import
│   ├── components/
│   │   ├── Layout.tsx           # App shell (Navbar + Outlet + Footer)
│   │   ├── Navbar.tsx           # Sticky dark navbar, 7 nav links, mobile drawer
│   │   └── Footer.tsx           # Dark footer with social links + newsletter
│   └── pages/
│       ├── Home.tsx             # Hero (with slide filter), stats, why, MVV, news, gallery, CTA
│       ├── About.tsx            # School background, MVV, why-us, proprietor, testimonials
│       ├── Academics.tsx        # Curriculum, teaching approach, class levels + subjects
│       ├── Admissions.tsx       # Steps, requirements, full application form with file uploads
│       ├── News.tsx             # News list with featured post + events sidebar
│       ├── NewsDetail.tsx       # Individual news article page
│       ├── Gallery.tsx          # Filterable photo gallery with lightbox
│       └── Contact.tsx          # Contact info cards + contact form + map embed
└── vite.config.ts               # Proxy: /api & /media → localhost:8000
```

## API Endpoints

All endpoints under `/api/`:
- `GET /api/homepage/` — hero slides + homepage content + gallery preview + featured news
- `GET /api/about/` — about page + testimonials
- `GET /api/academics/` — curriculum + levels + subjects
- `GET /api/school-life/` — gallery categories + events
- `GET /api/gallery/?category=<id>` — filterable gallery
- `GET /api/news/` — news list + events
- `GET /api/news/<slug>/` — news detail
- `GET /api/admissions/` — admission settings + class choices
- `POST /api/admissions/` — submit admission (multipart)
- `POST /api/contact/` — send contact message
- `GET /api/footer/` — site footer data
- `POST /api/newsletter/subscribe/` — subscribe email

## Workflows

- **Django Backend** — `cd excellencedevelopmentsch && python manage.py runserver 0.0.0.0:8000` (console)
- **Start application** — `cd frontend && npm run dev` (webview, port 5000)

## Pages

All 7 pages accessible via the navbar:
- `/` — Home: hero, stats bar, why-us cards, MVV, news preview, gallery preview, CTA
- `/about` — School story, mission/vision/values, proprietor message, testimonials
- `/academics` — Curriculum, teaching approach, academic levels and subjects
- `/admissions` — 4-step process guide, requirements, full application form
- `/news` — News list with featured article, events sidebar
- `/news/:slug` — Individual news article
- `/gallery` — Category-filtered photo gallery with lightbox
- `/contact` — Contact info cards, Google Maps, contact form, WhatsApp link

## Design

- **Primary teal**: #0d9488 — used for accents, active links, buttons, icons
- **Dark background**: #0f2020 — navbar, page heroes
- **Cards**: white with subtle border/shadow on light gray backgrounds
- Hero slides are filtered: only slides with a multi-word title (contains a space, length > 8) are shown; otherwise a professional fallback is displayed
- Responsive design: mobile drawer nav, stacked grids on small screens

## Configuration Notes

- `ALLOWED_HOSTS = ['*']` — allows all hosts for Replit proxy compatibility
- `CSRF_TRUSTED_ORIGINS` — includes Replit domains
- `DEBUG = True` in development
- Email backend uses console backend (no real SMTP in dev)
