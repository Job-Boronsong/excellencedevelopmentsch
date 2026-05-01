"""
TenantAdminMiddleware

Switches the database schema for Django admin requests based on either:
  1. A session-stored schema name (set by /set-admin-schema/<schema>/)
  2. Auto-detection from the logged-in school admin's email (fallback for
     users who navigated directly to /school-cms/login/ instead of going
     through the gateway link).

Two admin surfaces:
  /admin/       — platform super-admin  (full Django admin site)
  /school-cms/  — school content manager (Core models only)

Security model
──────────────
• /admin/ direct access by school admin → is_superuser=False → they see nothing.
• /school-cms/ access by school admin → verifiable because school_email on the
  Client record must match request.user.email.
  Middleware switches schema + temporarily sets request.user.is_superuser=True
  for this request so Django admin grants access to Core models.
• Super-admins see everything on /admin/ regardless of session schema.
"""

from django.db import connection

ADMIN_PREFIXES = ('/admin/', '/school-cms/')


def _is_admin_path(path):
    return any(path.startswith(p) for p in ADMIN_PREFIXES)


def _resolve_schema(request):
    """
    Return the schema to activate for this request, or None.

    Priority:
    1. Session key 'admin_schema' (set by set_admin_schema gateway view).
    2. Auto-detect from authenticated school admin's email — handles the case
       where the admin bookmarked /school-cms/ and logged in directly there,
       bypassing the gateway that normally sets the session key.
    """
    schema = request.session.get('admin_schema')
    if schema and schema != 'public':
        return schema

    # Auto-detect: only for non-superuser staff on /school-cms/
    if (
        request.path.startswith('/school-cms/')
        and request.user.is_authenticated
        and request.user.is_staff
        and not request.user.is_superuser
    ):
        try:
            from tenants.models import Client
            client = Client.objects.filter(
                school_email=request.user.email
            ).first()
            if client and client.schema_name != 'public':
                # Persist so subsequent requests don't need another DB lookup
                request.session['admin_schema'] = client.schema_name
                request.session.modified = True
                return client.schema_name
        except Exception:
            pass

    return None


class TenantAdminMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        elevated = False
        previous_tenant = None

        previous_request_tenant = None

        if _is_admin_path(request.path):
            try:
                schema = _resolve_schema(request)

                # If no schema and superadmin hits /school-cms/, auto-select first school
                if (
                    not schema
                    and request.path.startswith('/school-cms/')
                    and request.user.is_authenticated
                    and request.user.is_superuser
                ):
                    from tenants.models import Client
                    first = Client.objects.exclude(schema_name='public').order_by('created_at').first()
                    if first:
                        schema = first.schema_name
                        request.session['admin_schema'] = schema
                        request.session.modified = True

                if schema:
                    from tenants.models import Client
                    tenant = Client.objects.get(schema_name=schema)

                    # Switch the DB connection schema
                    previous_tenant = getattr(connection, 'tenant', None)
                    connection.set_tenant(tenant)

                    # Also set request.tenant — the django-tenants admin
                    # templates (is_public_schema tag) read THIS attribute,
                    # not connection.schema_name, to decide whether to show
                    # models or display "Not available for global schema".
                    previous_request_tenant = getattr(request, 'tenant', None)
                    request.tenant = tenant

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
            # Restore request.tenant
            if previous_request_tenant is not None:
                request.tenant = previous_request_tenant
            elif hasattr(request, 'tenant'):
                del request.tenant
            # Restore DB connection schema
            try:
                if previous_tenant is not None:
                    connection.set_tenant(previous_tenant)
                else:
                    connection.set_schema_to_public()
            except Exception:
                try:
                    connection.set_schema_to_public()
                except Exception:
                    pass

        return response
