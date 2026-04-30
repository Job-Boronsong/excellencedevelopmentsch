"""
TenantAdminMiddleware

Switches the database schema for Django admin requests based on a
session-stored schema name.

Two admin surfaces:
  /admin/       — platform super-admin  (full Django admin site)
  /school-cms/  — school content manager (Core models only)

Security model
──────────────
• /admin/ direct access by school admin → is_superuser=False → they see nothing.
• /school-cms/ access by school admin → only reachable after going through
  /set-admin-schema/<schema>/ which verifies email == tenant.school_email.
  Middleware switches schema + temporarily sets request.user.is_superuser=True
  for this request so Django admin grants access to Core models.
• Super-admins see everything on /admin/ regardless of session schema.
"""

from django.db import connection

ADMIN_PREFIXES = ('/admin/', '/school-cms/')


def _is_admin_path(path):
    return any(path.startswith(p) for p in ADMIN_PREFIXES)


class TenantAdminMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        elevated = False

        if _is_admin_path(request.path):
            try:
                schema = request.session.get('admin_schema')
                if schema and schema != 'public':
                    connection.set_schema(schema)

                    # Elevate non-superuser school admin temporarily so
                    # the school-cms site shows their Core models.
                    if (
                        request.path.startswith('/school-cms/')
                        and request.user.is_authenticated
                        and request.user.is_staff
                        and not request.user.is_superuser
                    ):
                        request.user.is_superuser = True
                        elevated = True
            except Exception:
                pass

        response = self.get_response(request)

        # Reset after response
        if _is_admin_path(request.path):
            if elevated:
                request.user.is_superuser = False
            try:
                connection.set_schema_to_public()
            except Exception:
                pass

        return response
