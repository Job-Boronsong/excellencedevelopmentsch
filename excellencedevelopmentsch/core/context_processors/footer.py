from core.models import Footer

def site_context(request):
    return {
        "site_footer": Footer.objects.first()
    }
