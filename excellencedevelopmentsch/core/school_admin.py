"""
Register Core models on the school-admin-only admin site.
Imported from AppConfig.ready() so it runs at startup.
"""
from .school_admin_site import school_admin_site

from .models import (
    HomepageSection,
    AboutPage,
    AcademicLevel,
    Subject,
    AcademicsPage,
    HeroSlide,
    Testimonial,
    Admission,
    AdmissionSetting,
    News,
    Event,
    GalleryCategory,
    GalleryImage,
    Footer,
    FooterQuickLink,
    ContactMessage,
    NewsletterSubscriber,
    Newsletter,
)

# Re-import all the ModelAdmin classes from the default admin module
# so we don't duplicate configuration.
from .admin import (
    HomepageAdmin,
    AboutAdmin,
    AcademicLevelAdmin,
    SubjectAdmin,
    AcademicsPageAdmin,
    HeroSlideAdmin,
    TestimonialAdmin,
    AdmissionAdmin,
    AdmissionSettingAdmin,
    NewsAdmin,
    EventAdmin,
    GalleryCategoryAdmin,
    GalleryImageAdmin,
    FooterAdmin,
    ContactMessageAdmin,
    NewsletterSubscriberAdmin,
    NewsletterAdmin,
)

school_admin_site.register(HomepageSection, HomepageAdmin)
school_admin_site.register(AboutPage, AboutAdmin)
school_admin_site.register(AcademicLevel, AcademicLevelAdmin)
school_admin_site.register(Subject, SubjectAdmin)
school_admin_site.register(AcademicsPage, AcademicsPageAdmin)
school_admin_site.register(HeroSlide, HeroSlideAdmin)
school_admin_site.register(Testimonial, TestimonialAdmin)
school_admin_site.register(Admission, AdmissionAdmin)
school_admin_site.register(AdmissionSetting, AdmissionSettingAdmin)
school_admin_site.register(News, NewsAdmin)
school_admin_site.register(Event, EventAdmin)
school_admin_site.register(GalleryCategory, GalleryCategoryAdmin)
school_admin_site.register(GalleryImage, GalleryImageAdmin)
school_admin_site.register(Footer, FooterAdmin)
school_admin_site.register(ContactMessage, ContactMessageAdmin)
school_admin_site.register(NewsletterSubscriber, NewsletterSubscriberAdmin)
school_admin_site.register(Newsletter, NewsletterAdmin)
