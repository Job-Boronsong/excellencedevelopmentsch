from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = 'Ensure the platform superadmin user exists in the public schema'

    def handle(self, *args, **options):
        from django.contrib.auth import get_user_model
        User = get_user_model()

        email = 'admin@torrentialedubase.com'
        username = 'admin@torrentialedubase.com'
        password = 'EduBase@2026!'

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'username': username,
                'is_staff': True,
                'is_superuser': True,
                'is_active': True,
            }
        )

        if created:
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.SUCCESS(f'Created superadmin: {email}'))
        else:
            self.stdout.write(f'Superadmin already exists: {email}')
