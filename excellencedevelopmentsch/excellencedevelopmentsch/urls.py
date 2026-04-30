from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.http import FileResponse, Http404
import os


def spa_view(request, path=''):
    index_path = os.path.join(settings.BASE_DIR.parent, 'frontend', 'dist', 'index.html')
    if not os.path.exists(index_path):
        raise Http404("React build not found.")
    return FileResponse(open(index_path, 'rb'), content_type='text/html')


from core.api import (
    HomepageView, AboutView, AcademicsView, SchoolLifeView,
    GalleryView, NewsListView, NewsDetailView, EventDetailView,
    AdmissionsView, ContactView, FooterView,
    NewsletterSubscribeView, HeroSlideListView, SchoolStatsView,
    SchoolProfileView,
)
from tenants.api import SchoolAuthView, SchoolMeView

tenant_api = [
    path('homepage/', HomepageView.as_view()),
    path('hero-slides/', HeroSlideListView.as_view()),
    path('about/', AboutView.as_view()),
    path('academics/', AcademicsView.as_view()),
    path('school-life/', SchoolLifeView.as_view()),
    path('gallery/', GalleryView.as_view()),
    path('news/', NewsListView.as_view()),
    path('news/<slug:slug>/', NewsDetailView.as_view()),
    path('events/<slug:slug>/', EventDetailView.as_view()),
    path('admissions/', AdmissionsView.as_view()),
    path('contact/', ContactView.as_view()),
    path('footer/', FooterView.as_view()),
    path('newsletter/subscribe/', NewsletterSubscribeView.as_view()),
    path('auth/login/', SchoolAuthView.as_view()),
    path('auth/me/', SchoolMeView.as_view()),
    path('stats/', SchoolStatsView.as_view()),
    path('profile/', SchoolProfileView.as_view()),
]

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(tenant_api)),
    path('', include('core.urls')),
    re_path(r'^(?!api/|admin/|static/|media/).*$', spa_view),
]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
