from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.http import FileResponse, Http404, JsonResponse
from django.views import View
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django.shortcuts import redirect
import os


def set_admin_schema(request, schema):
    """
    Store the requested tenant schema in the session so TenantAdminMiddleware
    can switch to it on every subsequent /admin/ or /school-cms/ request.

    • Super-admins  → directed to /admin/  (full Django admin)
    • School admins → directed to /school-cms/ (Core-only admin)

    Optional ?to=<path> overrides the destination.  The path must begin with
    /admin/ (super-admin) or /school-cms/ (school admin).
    """
    import urllib.parse

    if not request.user.is_authenticated:
        current = f'/set-admin-schema/{schema}/?to={urllib.parse.quote(request.GET.get("to", ""))}'
        return redirect(f'/admin/login/?next={urllib.parse.quote(current)}')

    if not request.user.is_staff:
        return JsonResponse({'error': 'Forbidden'}, status=403)

    try:
        from tenants.models import Client
        tenant = Client.objects.get(schema_name=schema)
    except Client.DoesNotExist:
        return JsonResponse({'error': 'School not found'}, status=404)

    is_superuser = request.user.is_superuser

    # Regular staff must be the designated admin of this specific school.
    if not is_superuser:
        if request.user.email != tenant.school_email:
            return JsonResponse(
                {'error': 'You are not the admin for this school'},
                status=403,
            )

    request.session['admin_schema'] = schema
    request.session.modified = True

    # Determine where to land
    redirect_to = request.GET.get('to', '')
    if is_superuser:
        # Super-admin: accept /admin/ paths, default to /admin/
        if not redirect_to.startswith('/admin/'):
            redirect_to = '/admin/'
    else:
        # School admin: accept /school-cms/ paths, default to /school-cms/
        if not redirect_to.startswith('/school-cms/'):
            redirect_to = '/school-cms/'

    return redirect(redirect_to)


def spa_view(request, path=''):
    index_path = os.path.join(settings.BASE_DIR.parent, 'frontend', 'dist', 'index.html')
    if not os.path.exists(index_path):
        raise Http404("React build not found.")
    return FileResponse(open(index_path, 'rb'), content_type='text/html')


@method_decorator(csrf_exempt, name='dispatch')
class SchoolAPIGateway(View):
    """
    Routes /api/school/<schema>/<api_path> to the correct tenant-aware view.
    Used in single-domain production deployments (no subdomain per school).
    The Vite dev proxy handles this in development; this view handles production.
    """

    def dispatch(self, request, schema, api_path=''):
        from tenants.models import Client
        from django.db import connection

        try:
            tenant = Client.objects.get(schema_name=schema)
        except Client.DoesNotExist:
            return JsonResponse({'error': 'School not found'}, status=404)

        request.tenant = tenant
        connection.set_tenant(tenant)

        return self._route(request, api_path)

    def _route(self, request, api_path):
        from core.api import (
            HomepageView, AboutView, AcademicsView, SchoolLifeView,
            GalleryView, NewsListView, NewsDetailView, EventDetailView,
            AdmissionsView, ContactView, FooterView,
            NewsletterSubscribeView, HeroSlideListView, SchoolStatsView,
            SchoolProfileView,
        )
        from core.admin_api import (
            AdminNewsListView, AdminNewsDetailView,
            AdminEventListView, AdminEventDetailView,
            AdminHeroSlideListView, AdminHeroSlideDetailView,
            AdminGalleryListView, AdminGalleryImageDetailView,
            AdminFooterView, AdminFooterLogoView,
            AdminAdmissionsListView, AdminAdmissionDetailView,
            AdminContactMessageListView,
            AdminHomepageSectionView,
            AdminAboutPageView,
            AdminAcademicLevelListView, AdminAcademicLevelDetailView,
            AdminSubjectListView,
            AdminAcademicsPageView,
            AdminAdmissionSettingListView, AdminAdmissionSettingDetailView,
        )
        from tenants.api import SchoolAuthView, SchoolMeView
        from billing.api import GetSubscriptionView, CancelSubscriptionView

        route_map = {
            'homepage/': HomepageView,
            'hero-slides/': HeroSlideListView,
            'about/': AboutView,
            'academics/': AcademicsView,
            'school-life/': SchoolLifeView,
            'gallery/': GalleryView,
            'news/': NewsListView,
            'admissions/': AdmissionsView,
            'contact/': ContactView,
            'footer/': FooterView,
            'newsletter/subscribe/': NewsletterSubscribeView,
            'auth/login/': SchoolAuthView,
            'auth/me/': SchoolMeView,
            'stats/': SchoolStatsView,
            'profile/': SchoolProfileView,
            'billing/subscription/': GetSubscriptionView,
            'billing/cancel/': CancelSubscriptionView,
        }

        # Handle news/<slug>/
        if api_path.startswith('news/') and api_path != 'news/':
            parts = api_path.rstrip('/').split('/')
            if len(parts) == 2 and parts[1]:
                return NewsDetailView.as_view()(request, slug=parts[1])

        # Handle events/<slug>/
        if api_path.startswith('events/') and api_path != 'events/':
            parts = api_path.rstrip('/').split('/')
            if len(parts) == 2 and parts[1]:
                return EventDetailView.as_view()(request, slug=parts[1])

        # ── Admin CRUD routes (admin/<resource>/[<id>/]) ──────────────────
        if api_path.startswith('admin/'):
            admin_path = api_path[len('admin/'):]  # strip 'admin/'

            # admin/news/
            if admin_path == 'news/':
                return AdminNewsListView.as_view()(request)
            # admin/news/<id>/
            if admin_path.startswith('news/') and admin_path != 'news/':
                parts = admin_path.rstrip('/').split('/')
                if len(parts) == 2 and parts[1].isdigit():
                    return AdminNewsDetailView.as_view()(request, pk=int(parts[1]))

            # admin/events/
            if admin_path == 'events/':
                return AdminEventListView.as_view()(request)
            if admin_path.startswith('events/') and admin_path != 'events/':
                parts = admin_path.rstrip('/').split('/')
                if len(parts) == 2 and parts[1].isdigit():
                    return AdminEventDetailView.as_view()(request, pk=int(parts[1]))

            # admin/hero-slides/
            if admin_path == 'hero-slides/':
                return AdminHeroSlideListView.as_view()(request)
            if admin_path.startswith('hero-slides/') and admin_path != 'hero-slides/':
                parts = admin_path.rstrip('/').split('/')
                if len(parts) == 2 and parts[1].isdigit():
                    return AdminHeroSlideDetailView.as_view()(request, pk=int(parts[1]))

            # admin/gallery/
            if admin_path == 'gallery/':
                return AdminGalleryListView.as_view()(request)
            # admin/gallery/images/<id>/
            if admin_path.startswith('gallery/images/'):
                parts = admin_path.rstrip('/').split('/')
                if len(parts) == 3 and parts[2].isdigit():
                    return AdminGalleryImageDetailView.as_view()(request, pk=int(parts[2]))

            # admin/footer/
            if admin_path == 'footer/':
                return AdminFooterView.as_view()(request)
            # admin/footer/logo/
            if admin_path == 'footer/logo/':
                return AdminFooterLogoView.as_view()(request)

            # admin/admissions/
            if admin_path == 'admissions/':
                return AdminAdmissionsListView.as_view()(request)
            if admin_path.startswith('admissions/') and admin_path != 'admissions/':
                parts = admin_path.rstrip('/').split('/')
                if len(parts) == 2 and parts[1].isdigit():
                    return AdminAdmissionDetailView.as_view()(request, pk=int(parts[1]))

            # admin/contact-messages/
            if admin_path == 'contact-messages/':
                return AdminContactMessageListView.as_view()(request)
            if admin_path.startswith('contact-messages/') and admin_path != 'contact-messages/':
                parts = admin_path.rstrip('/').split('/')
                if len(parts) == 2 and parts[1].isdigit():
                    return AdminContactMessageListView.as_view()(request, pk=int(parts[1]))

            # admin/homepage/
            if admin_path == 'homepage/':
                return AdminHomepageSectionView.as_view()(request)

            # admin/about/
            if admin_path == 'about/':
                return AdminAboutPageView.as_view()(request)

            # admin/academic-levels/
            if admin_path == 'academic-levels/':
                return AdminAcademicLevelListView.as_view()(request)
            if admin_path.startswith('academic-levels/') and admin_path != 'academic-levels/':
                parts = admin_path.rstrip('/').split('/')
                if len(parts) == 2 and parts[1].isdigit():
                    return AdminAcademicLevelDetailView.as_view()(request, pk=int(parts[1]))

            # admin/subjects/
            if admin_path == 'subjects/':
                return AdminSubjectListView.as_view()(request)
            if admin_path.startswith('subjects/') and admin_path != 'subjects/':
                parts = admin_path.rstrip('/').split('/')
                if len(parts) == 2 and parts[1].isdigit():
                    return AdminSubjectListView.as_view()(request, pk=int(parts[1]))

            # admin/academics-page/
            if admin_path == 'academics-page/':
                return AdminAcademicsPageView.as_view()(request)

            # admin/admission-settings/
            if admin_path == 'admission-settings/':
                return AdminAdmissionSettingListView.as_view()(request)
            if admin_path.startswith('admission-settings/') and admin_path != 'admission-settings/':
                parts = admin_path.rstrip('/').split('/')
                if len(parts) == 2 and parts[1].isdigit():
                    return AdminAdmissionSettingDetailView.as_view()(request, pk=int(parts[1]))

            return JsonResponse({'error': 'Admin route not found'}, status=404)

        view_class = route_map.get(api_path)
        if view_class:
            return view_class.as_view()(request)

        return JsonResponse({'error': 'Not found'}, status=404)


from superadmin.api import (
    PlatformOverviewView, SchoolListView, SchoolDetailView,
    SchoolSuspendView, SchoolActivateView, SchoolChangeTierView,
    SchoolDeleteView, RevenueView,
)
from tenants.api import SchoolRegisterView, SchoolOnboardView
from billing.api import (
    PaystackInitView, PaystackInlineInitView, PaystackVerifyView,
    PaystackWebhookView, PlansListView, PricingCalculatorView,
    RecordManualPaymentView, CancelSubscriptionView, SetSpecialDiscountView,
    GetSubscriptionView, AdminPlansView, AdminPlanDetailView,
)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from tenants.api import SchoolAuthView, SchoolMeView
from core.school_admin_site import school_admin_site

urlpatterns = [
    # Platform super-admin (full access: Tenants, Billing, Auth …)
    path('admin/', admin.site.urls),

    # School content manager — Core models only, no Billing / Tenants
    path('school-cms/', school_admin_site.urls),

    # Schema-switching gateways
    path('set-admin-schema/<str:schema>/', set_admin_schema),

    path('api/auth/login/', SchoolAuthView.as_view()),
    path('api/auth/me/', SchoolMeView.as_view()),
    path('api/auth/refresh/', TokenRefreshView.as_view()),

    path('api/platform/overview/', PlatformOverviewView.as_view()),
    path('api/platform/schools/', SchoolListView.as_view()),
    path('api/platform/schools/<int:pk>/', SchoolDetailView.as_view()),
    path('api/platform/schools/<int:pk>/suspend/', SchoolSuspendView.as_view()),
    path('api/platform/schools/<int:pk>/activate/', SchoolActivateView.as_view()),
    path('api/platform/schools/<int:pk>/tier/', SchoolChangeTierView.as_view()),
    path('api/platform/schools/<int:pk>/delete/', SchoolDeleteView.as_view()),
    path('api/platform/revenue/', RevenueView.as_view()),

    path('api/register/', SchoolRegisterView.as_view()),
    path('api/onboard/', SchoolOnboardView.as_view()),

    path('api/plans/', PlansListView.as_view()),
    path('api/billing/pricing/', PricingCalculatorView.as_view()),
    path('api/billing/init/', PaystackInitView.as_view()),
    path('api/billing/inline-init/', PaystackInlineInitView.as_view()),
    path('api/billing/verify/', PaystackVerifyView.as_view()),
    path('api/billing/webhook/', PaystackWebhookView.as_view()),
    path('api/billing/subscription/', GetSubscriptionView.as_view()),
    path('api/billing/cancel/', CancelSubscriptionView.as_view()),
    path('api/platform/schools/<int:pk>/record-payment/', RecordManualPaymentView.as_view()),
    path('api/platform/schools/<int:pk>/set-discount/', SetSpecialDiscountView.as_view()),
    path('api/platform/plans/', AdminPlansView.as_view()),
    path('api/platform/plans/<int:pk>/', AdminPlanDetailView.as_view()),

    # School API gateway for single-domain deployments
    path('api/school/<str:schema>/<path:api_path>', SchoolAPIGateway.as_view()),

    re_path(r'^(?!api/|admin/|school-cms/|static/|media/).*$', spa_view),
]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
