from django.db import models
from django_tenants.models import TenantMixin, DomainMixin


class Client(TenantMixin):
    TIER_CHOICES = [
        ('starter', 'Starter'),
        ('growth', 'Growth'),
        ('pro', 'Pro'),
    ]
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('suspended', 'Suspended'),
        ('trial', 'Trial'),
        ('cancelled', 'Cancelled'),
    ]

    school_name = models.CharField(max_length=200)
    school_email = models.EmailField(unique=True)
    phone = models.CharField(max_length=30, blank=True)
    address = models.TextField(blank=True)
    tier = models.CharField(max_length=20, choices=TIER_CHOICES, default='starter')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='trial')
    created_at = models.DateTimeField(auto_now_add=True)
    trial_ends_at = models.DateTimeField(null=True, blank=True)

    auto_create_schema = True

    def __str__(self):
        return f"{self.school_name} ({self.schema_name})"

    class Meta:
        verbose_name = 'School Tenant'
        verbose_name_plural = 'School Tenants'


class Domain(DomainMixin):
    pass
