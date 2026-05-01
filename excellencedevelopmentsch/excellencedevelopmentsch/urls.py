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
from tenants.api import SchoolAuthView, SchoolMeView, SchoolRegisterView
from billing.api import (
    PlansListView, PricingCalculatorView,
    PaystackInlineInitView, PaystackVerifyView, PaystackWebhookView,
    RecordManualPaymentView, CancelSubscriptionView, SetSpecialDiscountView,
    GetSubscriptionView, AdminPlansView, AdminPlanDetailView,
)
from superadmin.api import (
    PlatformOverviewView, SchoolListView, SchoolDetailView,
    SchoolSuspendView, SchoolActivateView, SchoolChangeTierView,
    SchoolDeleteView, RevenueView,
)

admin_api = [
    path('news/', AdminNewsListView.as_view()),
    path('news/<int:pk>/', AdminNewsDetailView.as_view()),
    path('events/', AdminEventListView.as_view()),
    path('events/<int:pk>/', AdminEventDetailView.as_view()),
    path('hero-slides/', AdminHeroSlideListView.as_view()),
    path('hero-slides/<int:pk>/', AdminHeroSlideDetailView.as_view()),
    path('gallery/', AdminGalleryListView.as_view()),
    path('gallery/images/<int:pk>/', AdminGalleryImageDetailView.as_view()),
    path('footer/', AdminFooterView.as_view()),
    path('footer/logo/', AdminFooterLogoView.as_view()),
    path('admissions/', AdminAdmissionsListView.as_view()),
    path('admissions/<int:pk>/', AdminAdmissionDetailView.as_view()),
    path('contact-messages/', AdminContactMessageListView.as_view()),
    path('contact-messages/<int:pk>/', AdminContactMessageListView.as_view()),
    path('homepage/', AdminHomepageSectionView.as_view()),
    path('about/', AdminAboutPageView.as_view()),
    path('academic-levels/', AdminAcademicLevelListView.as_view()),
    path('academic-levels/<int:pk>/', AdminAcademicLevelDetailView.as_view()),
    path('subjects/', AdminSubjectListView.as_view()),
    path('subjects/<int:pk>/', AdminSubjectListView.as_view()),
    path('academics-page/', AdminAcademicsPageView.as_view()),
    path('admission-settings/', AdminAdmissionSettingListView.as_view()),
    path('admission-settings/<int:pk>/', AdminAdmissionSettingDetailView.as_view()),
]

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
    path('api/admin/', include(admin_api)),
    path('api/plans/', PlansListView.as_view()),
    path('api/billing/pricing/', PricingCalculatorView.as_view()),
    path('api/billing/inline-init/', PaystackInlineInitView.as_view()),
    path('api/billing/verify/', PaystackVerifyView.as_view()),
    path('api/billing/webhook/', PaystackWebhookView.as_view()),
    path('api/billing/subscription/', GetSubscriptionView.as_view()),
    path('api/billing/cancel/', CancelSubscriptionView.as_view()),
    path('api/register/', SchoolRegisterView.as_view()),
    path('api/auth/login/', SchoolAuthView.as_view()),
    path('api/platform/overview/', PlatformOverviewView.as_view()),
    path('api/platform/schools/', SchoolListView.as_view()),
    path('api/platform/schools/<int:pk>/', SchoolDetailView.as_view()),
    path('api/platform/schools/<int:pk>/suspend/', SchoolSuspendView.as_view()),
    path('api/platform/schools/<int:pk>/activate/', SchoolActivateView.as_view()),
    path('api/platform/schools/<int:pk>/tier/', SchoolChangeTierView.as_view()),
    path('api/platform/schools/<int:pk>/delete/', SchoolDeleteView.as_view()),
    path('api/platform/schools/<int:pk>/record-payment/', RecordManualPaymentView.as_view()),
    path('api/platform/schools/<int:pk>/set-discount/', SetSpecialDiscountView.as_view()),
    path('api/platform/plans/', AdminPlansView.as_view()),
    path('api/platform/plans/<int:pk>/', AdminPlanDetailView.as_view()),
    path('api/platform/revenue/', RevenueView.as_view()),
    path('', include('core.urls')),
    re_path(r'^(?!api/|admin/|static/|media/).*$', spa_view),
]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
