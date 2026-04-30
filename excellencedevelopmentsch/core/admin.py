from django.contrib import admin, messages
from django.core.mail import EmailMultiAlternatives
from django.utils.timezone import now
from django.conf import settings

from .models import (
    AcademicLevel,
    FooterQuickLink,
    HomepageSection,
    AboutPage,
    AcademicsPage,
    HeroSlide,
    Newsletter,
    NewsletterSendLog,
    NewsletterSubscriber,
    Subject,
    Testimonial,
    Admission,
    AdmissionSetting,
    News,
    Event,
    GalleryCategory,
    GalleryImage,
    Footer,
    ContactMessage,
)


# =========================
# FOOTER QUICK LINKS INLINE
# =========================
class FooterQuickLinkInline(admin.TabularInline):
    model = FooterQuickLink
    extra = 1
    fields = ("title", "url", "order")
    ordering = ("order",)


# =========================
# SINGLETON PAGES
# =========================
@admin.register(HomepageSection)
class HomepageAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not HomepageSection.objects.exists()


@admin.register(AboutPage)
class AboutAdmin(admin.ModelAdmin):
    readonly_fields = ("updated_at",)

    def has_add_permission(self, request):
        return not AboutPage.objects.exists()


from django.contrib import admin
from .models import AcademicLevel, Subject, AcademicsPage


class SubjectInline(admin.TabularInline):
    model = Subject
    extra = 1


@admin.register(AcademicLevel)
class AcademicLevelAdmin(admin.ModelAdmin):
    list_display = ("name", "order")
    ordering = ("order",)
    inlines = [SubjectInline]


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ("name", "level")
    list_filter = ("level",)
    search_fields = ("name",)


@admin.register(AcademicsPage)
class AcademicsPageAdmin(admin.ModelAdmin):
    pass

# =========================
# CONTENT
# =========================
@admin.register(HeroSlide)
class HeroSlideAdmin(admin.ModelAdmin):
    list_display = ("title", "button_text")


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ("parent_name", "child_class", "is_active", "created_at")
    list_filter = ("is_active",)
    search_fields = ("parent_name", "message")


# =========================
# ADMISSIONS
# =========================
@admin.register(Admission)
class AdmissionAdmin(admin.ModelAdmin):
    list_display = (
        "child_name",
        "class_applying",
        "full_name",
        "phone",
        "email",
        "created_at",
    )
    list_filter = ("class_applying",)
    search_fields = ("child_name", "full_name", "phone", "email")
    readonly_fields = ("created_at",)


@admin.register(AdmissionSetting)
class AdmissionSettingAdmin(admin.ModelAdmin):
    list_display = ("class_name", "term_start", "term_end")
    search_fields = ("class_name",)


# =========================
# NEWS & EVENTS
# =========================
@admin.register(News)
class NewsAdmin(admin.ModelAdmin):
    list_display = ("title", "published", "is_featured", "is_active")
    list_editable = ("is_featured", "is_active")
    list_filter = ("is_active", "is_featured")
    search_fields = ("title", "content")
    ordering = ("-published",)
    prepopulated_fields = {"slug": ("title",)}
    fieldsets = (
        (None, {"fields": ("title", "slug", "content", "is_active", "is_featured")}),
        ("Cover Image", {"fields": ("image", "image_url"), "description": "Upload a photo or paste an external image URL (URL is used as fallback if no file uploaded)."}),
    )


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("title", "date", "time", "location")
    ordering = ("date",)
    search_fields = ("title", "description", "location")
    prepopulated_fields = {"slug": ("title",)}
    fieldsets = (
        (None, {"fields": ("title", "slug", "date", "time", "location", "description")}),
        ("Banner Image", {"fields": ("image_url",), "description": "Optional banner image URL for the event detail page."}),
    )


# =========================
# GALLERY
# =========================
@admin.register(GalleryCategory)
class GalleryCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "order")
    ordering = ("order",)
    list_editable = ("order",)


@admin.register(GalleryImage)
class GalleryImageAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "order", "created_at")
    list_filter = ("category",)
    list_editable = ("order",)
    ordering = ("category", "order")
    fieldsets = (
        (None, {"fields": ("title", "category", "order")}),
        ("Image", {"fields": ("image", "image_url"), "description": "Upload a photo or paste an external image URL (URL is used as fallback if no file uploaded)."}),
    )


# =========================
# FOOTER (SITE-WIDE)
# =========================
@admin.register(Footer)
class FooterAdmin(admin.ModelAdmin):
    fieldsets = (
        ("School Info", {
            "fields": ("school_name", "description")
        }),
        ("Contact Info", {
            "fields": ("address", "phone", "email")
        }),
        ("Social Media", {
            "fields": ("facebook", "instagram", "twitter", "youtube", "whatsapp")
        }),
        ("Location Map", {
            "fields": ("map_embed",)
        }),
        ("Other", {
            "fields": ("copyright_text",)
        }),
    )

    inlines = [FooterQuickLinkInline]

    def has_add_permission(self, request):
        return not Footer.objects.exists()


# =========================
# CONTACT MESSAGES (READ ONLY)
# =========================
@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "phone", "created_at")
    search_fields = ("full_name", "email", "phone", "message")
    readonly_fields = ("full_name", "email", "phone", "message", "created_at")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(admin.ModelAdmin):
    list_display = ("email", "is_active", "subscribed_at")
    list_filter = ("is_active",)
    search_fields = ("email",)
    readonly_fields = ("email", "subscribed_at")

    def has_add_permission(self, request):
        return False


@admin.register(Newsletter)
class NewsletterAdmin(admin.ModelAdmin):
    list_display = ("subject", "sent", "created_at", "sent_at")
    readonly_fields = ("sent", "sent_at", "created_at")

    filter_horizontal = ("subscribers",)  # ✅ multi-select UI
    actions = ["send_newsletter"]

    def send_newsletter(self, request, queryset):
        if queryset.count() != 1:
            self.message_user(
                request,
                "Please select exactly ONE newsletter.",
                level=messages.ERROR
            )
            return

        newsletter = queryset.first()

        if newsletter.sent:
            self.message_user(
                request,
                "This newsletter has already been sent.",
                level=messages.WARNING
            )
            return

        # 🎯 SELECT SUBSCRIBERS
        if newsletter.subscribers.exists():
            subscribers = newsletter.subscribers.filter(is_active=True)
        else:
            subscribers = NewsletterSubscriber.objects.filter(is_active=True)

        if not subscribers.exists():
            self.message_user(
                request,
                "No active subscribers found.",
                level=messages.ERROR
            )
            return

        recipient_list = list(
            subscribers.values_list("email", flat=True)
        )

        email = EmailMultiAlternatives(
            subject=newsletter.subject,
            body="This email requires HTML support.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[],
            bcc=recipient_list
        )

        email.attach_alternative(newsletter.content, "text/html")
        email.send()

        newsletter.sent = True
        newsletter.sent_at = now()
        newsletter.save()

        self.message_user(
            request,
            f"Newsletter sent to {len(recipient_list)} subscribers.",
            level=messages.SUCCESS
        )

    send_newsletter.short_description = "📤 Send selected newsletter"

