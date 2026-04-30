"""
TenantAdminMiddleware

Switches the database schema for Django admin requests based on a
session-stored schema name.  Also temporarily elevates non-superuser staff
(school admins) to superuser within the tenant schema so Django admin grants
them full access to their school's Core models — without giving them that
power on the public (platform) schema.

Security model
──────────────
• Public schema  /admin/   → school admin is staff=True, superuser=False
                              → Django admin shows nothing (correct)
• Tenant schema  /admin/   → only reachable after /set-admin-schema/<schema>/
                              which verifies email matches tenant.school_email
                            → middleware switches schema + temporarily sets
                              request.user.is_superuser = True for this request
                            → Django admin shows all Core models for that school
"""

from django.db import connection


class TenantAdminMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        elevated = False

        if request.path.startswith('/admin/'):
            try:
                schema = request.session.get('admin_schema')
                if schema and schema != 'public':
                    connection.set_schema(schema)

                    # Elevate school admin to superuser for this request only
                    # so Django admin lets them manage their tenant's Core models.
                    if (
                        request.user.is_authenticated
                        and request.user.is_staff
                        and not request.user.is_superuser
                    ):
                        request.user.is_superuser = True
                        elevated = True
            except Exception:
                pass

        response = self.get_response(request)

        # Always reset after the response
        if request.path.startswith('/admin/'):
            if elevated:
                request.user.is_superuser = False
            try:
                connection.set_schema_to_public()
            except Exception:
                pass

        return response
