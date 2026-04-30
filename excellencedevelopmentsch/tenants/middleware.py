from django_tenants.middleware.main import TenantMainMiddleware
from django_tenants.utils import get_public_schema_name
from django.db import connection


class FallbackPublicTenantMiddleware(TenantMainMiddleware):
    """
    Extends TenantMainMiddleware so that any domain not in the Domain table
    (including raw IPs used by health checks) falls back to the public schema
    instead of raising a 404.
    """

    def no_tenant_found(self, request, hostname):
        from tenants.models import Client

        try:
            public_tenant = Client.objects.get(schema_name=get_public_schema_name())
            request.tenant = public_tenant
            connection.set_schema(get_public_schema_name())
            self.setup_url_routing(request)
        except Client.DoesNotExist:
            self.setup_url_routing(request, force_public=True)
