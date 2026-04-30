from django.contrib import admin
from django_tenants.admin import TenantAdminMixin
from .models import Client, Domain


@admin.register(Client)
class ClientAdmin(TenantAdminMixin, admin.ModelAdmin):
    list_display = ['school_name', 'schema_name', 'tier', 'status', 'created_at']
    list_filter = ['tier', 'status']
    search_fields = ['school_name', 'school_email']
    readonly_fields = ['created_at']


@admin.register(Domain)
class DomainAdmin(admin.ModelAdmin):
    list_display = ['domain', 'tenant', 'is_primary']
