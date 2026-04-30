"""
TenantAdminMiddleware — switches the database schema to the one stored in
the session when the user is accessing the Django admin interface.

Flow:
  1. School admin opens the React dashboard and clicks "Open Content Manager".
  2. React redirects to /set-admin-schema/<schema>/.
  3. That view stores the schema name in request.session['admin_schema'].
  4. On every subsequent /admin/ request this middleware calls
     connection.set_schema(schema) so Django admin operates on the correct
     tenant's PostgreSQL schema.

PostgreSQL search_path becomes "<schema>, public", which means:
  • Tenant tables (News, Gallery, etc.) come from the tenant schema.
  • Shared tables (auth, sessions) fall back to the public schema seamlessly.
"""

from django.db import connection


class TenantAdminMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith('/admin/'):
            try:
                schema = request.session.get('admin_schema')
                if schema and schema != 'public':
                    connection.set_schema(schema)
            except Exception:
                pass

        response = self.get_response(request)

        # After the admin response, reset to public so the next request
        # to a public-schema route isn't accidentally affected.
        if request.path.startswith('/admin/'):
            try:
                connection.set_schema_to_public()
            except Exception:
                pass

        return response
