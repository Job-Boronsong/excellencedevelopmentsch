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


from superadmin.api import (
    PlatformOverviewView, SchoolListView, SchoolDetailView,
    SchoolSuspendView, SchoolActivateView, RevenueView,
)
from tenants.api import SchoolRegisterView, SchoolOnboardView
from billing.api import PaystackInitView, PaystackWebhookView, PlansListView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/auth/login/', TokenObtainPairView.as_view()),
    path('api/auth/refresh/', TokenRefreshView.as_view()),

    path('api/platform/overview/', PlatformOverviewView.as_view()),
    path('api/platform/schools/', SchoolListView.as_view()),
    path('api/platform/schools/<int:pk>/', SchoolDetailView.as_view()),
    path('api/platform/schools/<int:pk>/suspend/', SchoolSuspendView.as_view()),
    path('api/platform/schools/<int:pk>/activate/', SchoolActivateView.as_view()),
    path('api/platform/revenue/', RevenueView.as_view()),

    path('api/register/', SchoolRegisterView.as_view()),
    path('api/onboard/', SchoolOnboardView.as_view()),

    path('api/plans/', PlansListView.as_view()),
    path('api/billing/init/', PaystackInitView.as_view()),
    path('api/billing/webhook/', PaystackWebhookView.as_view()),

    re_path(r'^(?!api/|admin/|static/|media/).*$', spa_view),
]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
