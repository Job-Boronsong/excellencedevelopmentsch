from django.apps import AppConfig


class CoreConfig(AppConfig):
    name = 'core'

    def ready(self):
        import core.school_admin  # noqa: registers models on school_admin_site
