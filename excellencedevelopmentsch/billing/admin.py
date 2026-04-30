from django.contrib import admin
from .models import Plan, Subscription, PaymentRecord


@admin.register(Plan)
class PlanAdmin(admin.ModelAdmin):
    list_display = ['name', 'tier', 'price_ghs', 'is_active']


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ['tenant', 'plan', 'status', 'current_period_end', 'created_at']
    list_filter = ['status', 'plan']
    search_fields = ['tenant__school_name']


@admin.register(PaymentRecord)
class PaymentRecordAdmin(admin.ModelAdmin):
    list_display = ['tenant', 'amount_ghs', 'status', 'paid_at']
    list_filter = ['status']
    search_fields = ['tenant__school_name', 'paystack_reference']
