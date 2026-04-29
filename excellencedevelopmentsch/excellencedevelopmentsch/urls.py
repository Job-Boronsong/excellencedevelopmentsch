from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from core.api import (
    HomepageView, AboutView, AcademicsView, SchoolLifeView,
    GalleryView, NewsListView, NewsDetailView,
    AdmissionsView, ContactView, FooterView,
    NewsletterSubscribeView, HeroSlideListView,
)

api_urlpatterns = [
    path('homepage/', HomepageView.as_view(), name='api-homepage'),
    path('hero-slides/', HeroSlideListView.as_view(), name='api-hero-slides'),
    path('about/', AboutView.as_view(), name='api-about'),
    path('academics/', AcademicsView.as_view(), name='api-academics'),
    path('school-life/', SchoolLifeView.as_view(), name='api-school-life'),
    path('gallery/', GalleryView.as_view(), name='api-gallery'),
    path('news/', NewsListView.as_view(), name='api-news'),
    path('news/<slug:slug>/', NewsDetailView.as_view(), name='api-news-detail'),
    path('admissions/', AdmissionsView.as_view(), name='api-admissions'),
    path('contact/', ContactView.as_view(), name='api-contact'),
    path('footer/', FooterView.as_view(), name='api-footer'),
    path('newsletter/subscribe/', NewsletterSubscribeView.as_view(), name='api-newsletter'),
]

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(api_urlpatterns)),
    path('', include('core.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
