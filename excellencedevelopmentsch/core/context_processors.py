from .models import Footer

def site_context(request):
    footer = Footer.objects.prefetch_related("quick_links").first()
    return {
        "site_footer": footer
    }
