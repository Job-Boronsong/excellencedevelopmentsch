from django.db import migrations


def seed_plans(apps, schema_editor):
    Plan = apps.get_model('billing', 'Plan')
    plans = [
        {
            'name': 'Starter',
            'tier': 'starter',
            'price_ghs': '150.00',
            'description': 'School website with full content management',
            'features': [
                'School website',
                'News & announcements',
                'Photo gallery',
                'Contact form',
                'Admissions page',
                'WhatsApp integration',
            ],
            'is_active': True,
        },
        {
            'name': 'Growth',
            'tier': 'growth',
            'price_ghs': '350.00',
            'description': 'Website + school operations (TSOS cloud)',
            'features': [
                'Everything in Starter',
                'Student records',
                'Attendance tracking',
                'Fee collection',
                'Feeding register',
                'Parent notifications',
            ],
            'is_active': True,
        },
        {
            'name': 'Pro',
            'tier': 'pro',
            'price_ghs': '600.00',
            'description': 'Full suite with analytics and priority support',
            'features': [
                'Everything in Growth',
                'Report cards (A1-F9)',
                'Multi-class management',
                'Analytics dashboard',
                'Priority support',
                'Custom domain',
            ],
            'is_active': True,
        },
    ]
    for p in plans:
        Plan.objects.update_or_create(tier=p['tier'], defaults=p)


def unseed_plans(apps, schema_editor):
    Plan = apps.get_model('billing', 'Plan')
    Plan.objects.filter(tier__in=['starter', 'growth', 'pro']).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('billing', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(seed_plans, unseed_plans),
    ]
