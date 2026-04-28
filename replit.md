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

## Configuration Notes

- `ALLOWED_HOSTS = ['*']` — allows all hosts for Replit proxy compatibility
- `CSRF_TRUSTED_ORIGINS` — includes Replit domains
- `DEBUG = True` in development
- Email backend uses console backend (no real SMTP in dev)
