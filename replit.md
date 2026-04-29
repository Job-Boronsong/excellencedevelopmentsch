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
│   ├── App.tsx                  # Router + route definitions
│   ├── api.ts                   # Axios API client
│   ├── types.ts                 # TypeScript interfaces
│   ├── components/
│   │   ├── Layout.tsx           # App shell with Outlet
│   │   ├── Navbar.tsx           # Sticky dark navbar
│   │   ├── Footer.tsx           # Dark footer with newsletter
│   │   └── ContactModal.tsx     # Contact form modal
│   └── pages/
│       ├── Home.tsx             # Hero, stats, why, MVV, news, gallery, CTA
│       ├── About.tsx            # Background, MVV, proprietor, testimonials
│       ├── Academics.tsx        # Curriculum, levels, subjects
│       ├── Admissions.tsx       # Form with file uploads
│       ├── News.tsx             # News list + events sidebar
│       ├── NewsDetail.tsx       # Individual news article
│       ├── SchoolLife.tsx       # Gallery by category + events
│       └── Gallery.tsx          # Filterable full gallery + lightbox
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

## Design

The homepage uses the **Bold & Vibrant** design (approved April 2026):
- Dark navbar (#1e2a2a) with teal gradient logo icon
- Hero carousel with dark teal gradient overlay, animated rings, "Admissions Open" badge
- Teal stats strip (500+ students / 50+ teachers / 15 years / 98% pass rate)
- 2×2 "Why Choose Us" cards with left border accents
- Full-width 3-column Mission/Vision/Values with alternating dark backgrounds
- Masonry gallery with hover overlay
- Dark admissions CTA with overlay gradient
- Dark footer (#152020) with social icons and newsletter form

Key files:
- `core/templates/core/base.html` — navbar + footer
- `core/templates/core/home.html` — homepage sections
- `static/css/style.css` — all custom styles

## Configuration Notes

- `ALLOWED_HOSTS = ['*']` — allows all hosts for Replit proxy compatibility
- `CSRF_TRUSTED_ORIGINS` — includes Replit domains
- `DEBUG = True` in development
- Email backend uses console backend (no real SMTP in dev)
