from django_tenants.middleware.main import TenantMainMiddleware
from django_tenants.utils import get_public_schema_name


class FallbackPublicTenantMiddleware(TenantMainMiddleware):
    """
    Extends TenantMainMiddleware so that any domain not found in the
    Domain table falls back to the public schema instead of raising a 404.
    This lets the deployed Replit domain serve the platform site automatically.
    """

    def process_request(self, request):
        hostname = self.hostname_from_request(request)
        try:
            super().process_request(request)
        except Exception:
            from tenants.models import Client, Domain
            try:
                public_tenant = Client.objects.get(schema_name=get_public_schema_name())
                request.tenant = public_tenant
                request.urlconf = 'excellencedevelopmentsch.urls_public'
                from django_tenants.utils import schema_context
                from django.db import connection
                connection.set_schema(get_public_schema_name())
            except Client.DoesNotExist:
                raise
