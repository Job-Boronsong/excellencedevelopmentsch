from django.core.management.base import BaseCommand
from django_tenants.utils import schema_context


class Command(BaseCommand):
    help = 'Ensure Torrential Academy tenant, domain, and school admin user exist'

    def handle(self, *args, **options):
        from tenants.models import Client, Domain

        schema = 'torrentialacademy'

        tenant, created = Client.objects.get_or_create(
            schema_name=schema,
            defaults={
                'school_name': 'Torrential Academy',
                'school_email': 'info@torrentialacademy.com',
                'tier': 'pro',
                'status': 'active',
            }
        )

        if created:
            self.stdout.write(self.style.SUCCESS(f'Created tenant: {tenant}'))
        else:
            self.stdout.write(f'Tenant already exists: {tenant}')

        dev_domain = 'torrentialacademy.edubase.replit.app'
        domain, created = Domain.objects.get_or_create(
            domain=dev_domain,
            defaults={'tenant': tenant, 'is_primary': True},
        )
        if created:
            self.stdout.write(self.style.SUCCESS(f'Registered domain: {dev_domain}'))
        else:
            self.stdout.write(f'Domain already registered: {dev_domain}')

        with schema_context(schema):
            from django.contrib.auth import get_user_model
            User = get_user_model()

            email = 'info@torrentialacademy.com'
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    'username': email,
                    'is_staff': True,
                    'is_superuser': False,   # school admins are NOT platform superusers
                    'is_active': True,
                }
            )
            if created:
                user.set_password('Admin@1234')
                user.save()
                self.stdout.write(self.style.SUCCESS(f'Created school admin: {email}'))
            else:
                # Ensure correct flags: staff=True, superuser=False
                updated = False
                if not user.is_staff:
                    user.is_staff = True
                    updated = True
                if user.is_superuser:
                    user.is_superuser = False   # demote if previously set wrong
                    updated = True
                if updated:
                    user.save()
                    self.stdout.write(self.style.SUCCESS(f'Updated school admin permissions: {email}'))
                else:
                    self.stdout.write(f'School admin already exists: {email}')

            from core.models import Footer
            Footer.objects.get_or_create(
                school_name='Torrential Academy',
                defaults={
                    'description': 'Excellence in Education',
                    'address': 'Accra, Ghana',
                    'phone': '+233 000 000 000',
                    'email': 'info@torrentialacademy.com',
                    'copyright_text': '© 2026 Torrential Academy. All rights reserved.',
                }
            )

        from django.core.management import call_command
        call_command('seed_school_content', verbosity=0)

        self.stdout.write(self.style.SUCCESS('Torrential Academy setup complete.'))
