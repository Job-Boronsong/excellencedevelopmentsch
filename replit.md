# Excellence & Development School Website

A Django-based school website for Excellence & Development School, providing information about academics, school life, news, and managing student admissions.

## Architecture

- **Backend:** Python 3.12 + Django 6.0
- **Database:** SQLite (db.sqlite3)
- **Frontend:** Django Templates + Bootstrap 5.3.2
- **Media Handling:** Django ImageField/FileField for staff photos, gallery, student docs

## Project Structure

```
excellencedevelopmentsch/
├── manage.py
├── db.sqlite3
├── excellencedevelopmentsch/     # Project config (settings, urls, wsgi)
├── core/                         # Main app (models, views, forms, templates)
├── static/                       # Static assets (CSS, images)
└── media/                        # User-uploaded content
```

## Key Features

- Hero slider with dynamic content management
- Admissions system (Creche to JHS 3) with document uploads
- Gallery with categories
- News & events
- Contact form
- Newsletter subscription
- Django Admin panel for content management

## Running Locally

The app runs via the "Start application" workflow:
```
cd excellencedevelopmentsch && python manage.py runserver 0.0.0.0:5000
```

## Deployment

Deployed via Gunicorn (autoscale):
```
cd excellencedevelopmentsch && gunicorn --bind=0.0.0.0:5000 --reuse-port excellencedevelopmentsch.wsgi:application
```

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
