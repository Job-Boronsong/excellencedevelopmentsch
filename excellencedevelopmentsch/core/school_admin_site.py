"""
School-admin-only admin site.

Mounted at /school-cms/ — only Core models appear here.
Billing, Tenants, Auth, etc. are never shown to school admins.
"""
from django.contrib.admin import AdminSite


class SchoolAdminSite(AdminSite):
    site_header = "School Content Manager"
    site_title = "School CMS"
    index_title = "Manage your school's website content"
    site_url = "/"


school_admin_site = SchoolAdminSite(name="school_cms")
