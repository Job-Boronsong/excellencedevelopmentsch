import os
from django.core.management.base import BaseCommand
from django_tenants.utils import get_public_schema_name


class Command(BaseCommand):
    help = 'Ensure the public tenant and required domains exist in the database'

    def handle(self, *args, **options):
        from tenants.models import Client, Domain

        schema_name = get_public_schema_name()

        tenant, created = Client.objects.get_or_create(
            schema_name=schema_name,
            defaults={
                'school_name': 'Torrential EduBase Platform',
                'school_email': 'platform@torrentialedubase.com',
                'tier': 'pro',
                'status': 'active',
            }
        )
        if created:
            self.stdout.write(self.style.SUCCESS(f'Created public tenant: {tenant}'))
        else:
            self.stdout.write(f'Public tenant already exists: {tenant}')

        domains_to_register = [
            '127.0.0.1',
            'localhost',
        ]

        replit_domain = os.environ.get('REPLIT_DEV_DOMAIN', '')
        if replit_domain:
            domains_to_register.append(replit_domain)

        for domain_str in domains_to_register:
            domain, created = Domain.objects.get_or_create(
                domain=domain_str,
                defaults={'tenant': tenant, 'is_primary': False},
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Registered domain: {domain_str}'))
            else:
                self.stdout.write(f'Domain already registered: {domain_str}')

        self.stdout.write(self.style.SUCCESS('Public tenant setup complete.'))
