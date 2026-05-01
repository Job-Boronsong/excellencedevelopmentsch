from django.db import models
from django.utils.text import slugify


# =========================
# HERO SLIDER
# =========================
class HeroSlide(models.Model):
    title = models.CharField(max_length=100)
    subtitle = models.CharField(max_length=200, blank=True)
    image = models.ImageField(upload_to="hero_slides/", blank=True, null=True)
    image_url = models.URLField(blank=True, help_text="External image URL (used when no file is uploaded)")
    button_text = models.CharField(max_length=50, blank=True)
    button_link = models.URLField(blank=True)

    def __str__(self):
        return self.title


# =========================
# HOMEPAGE (SINGLE INSTANCE)
# =========================
class HomepageSection(models.Model):
    welcome_title = models.CharField(max_length=150)
    welcome_text = models.TextField(blank=True)
    mission = models.TextField(blank=True)
    vision = models.TextField(blank=True)
    core_values = models.TextField(
        blank=True,
        help_text="Enter values separated by commas, e.g. Integrity, Discipline, Excellence"
    )

    def __str__(self):
        return "Homepage Content"



# =========================
# NEWS
# =========================
class News(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(
        max_length=220,
        unique=True,
        blank=True,
        db_index=True
    )
    content = models.TextField()
    image = models.ImageField(upload_to="news/", blank=True, null=True)
    image_url = models.URLField(blank=True, help_text="External cover image URL (used when no file is uploaded)")
    published = models.DateField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True)
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)

    class Meta:
        ordering = ["-published"]
        verbose_name = "News"
        verbose_name_plural = "News"

    def save(self, *args, **kwargs):
        """
        Auto-generate unique slug from title
        """
        if not self.slug:
            base_slug = slugify(self.title)
            slug = base_slug
            counter = 1

            while News.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1

            self.slug = slug

        super().save(*args, **kwargs)

    def __str__(self):
        return self.title
    
    
# =========================
# EVENTS
# =========================
class Event(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True, db_index=True)
    date = models.DateField()
    time = models.CharField(max_length=50, blank=True, help_text="e.g. 9:00 AM – 3:00 PM")
    location = models.CharField(max_length=200, blank=True, help_text="Venue or location of the event")
    description = models.TextField(blank=True)
    image_url = models.URLField(blank=True, help_text="Banner image URL for the event detail page")

    class Meta:
        ordering = ["date"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title)
            slug = base_slug
            counter = 1
            while Event.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} ({self.date})"


# =========================
# GALLERY CATEGORY
# =========================
class GalleryCategory(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order"]
        verbose_name_plural = "Gallery Categories"

    def __str__(self):
        return self.name


# =========================
# GALLERY IMAGE
# =========================
class GalleryImage(models.Model):
    title = models.CharField(max_length=100, blank=True)
    image = models.ImageField(upload_to="gallery/", blank=True, null=True)
    image_url = models.URLField(blank=True, help_text="External image URL (used when no file is uploaded)")
    category = models.ForeignKey(
        GalleryCategory,
        on_delete=models.CASCADE,
        related_name="images"
    )
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return self.title or f"Image {self.id}"


# =========================
# ABOUT PAGE (SINGLE INSTANCE)
# =========================
class AboutPage(models.Model):
    school_background = models.TextField()
    mission = models.TextField()
    vision = models.TextField()
    core_values = models.TextField(help_text="Comma-separated")

    proprietor_name = models.CharField(max_length=100)
    proprietor_message = models.TextField()
    proprietor_photo = models.ImageField(upload_to="about/", blank=True, null=True)

    why_choose_us = models.TextField()
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return "About Page"


# =========================
# ACADEMICS
# =========================
from django.db import models

class AcademicLevel(models.Model):
    name = models.CharField(max_length=50)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return self.name


class Subject(models.Model):
    name = models.CharField(max_length=100)
    level = models.ForeignKey(
        AcademicLevel,
        on_delete=models.CASCADE,
        related_name="subjects"
    )

    def __str__(self):
        return f"{self.name} - {self.level.name}"


class AcademicsPage(models.Model):
    curriculum = models.TextField()
    teaching_approach = models.TextField()
    class_structure = models.TextField()

    def __str__(self):
        return "Academics Page"


# =========================
# ADMISSIONS
# =========================
class Admission(models.Model):
    CLASS_CHOICES = (
        ("Creche", "Creche"),
        ("Nursery", "Nursery"),
        ("KG 1", "KG 1"),
        ("KG 2", "KG 2"),
        ("Primary 1", "Primary 1"),
        ("Primary 2", "Primary 2"),
        ("Primary 3", "Primary 3"),
        ("Primary 4", "Primary 4"),
        ("Primary 5", "Primary 5"),
        ("Primary 6", "Primary 6"),
        ("JHS 1", "JHS 1"),
        ("JHS 2", "JHS 2"),
        ("JHS 3", "JHS 3"),
    )

    # Parent / Guardian
    full_name = models.CharField(max_length=200)
    phone = models.CharField(max_length=50)
    email = models.EmailField(blank=True)

    # Child
    child_name = models.CharField(max_length=200)
    class_applying = models.CharField(
        max_length=50,
        choices=CLASS_CHOICES
    )

    # 📸 Passport Photo
    passport_photo = models.ImageField(
        upload_to="admissions/passports/",
        blank=True,
        null=True,
        help_text="Upload child's passport photograph"
    )

    # 📄 Supporting Documents
    birth_certificate = models.FileField(
        upload_to="admissions/documents/",
        blank=True,
        null=True,
        help_text="Birth certificate (PDF or image)"
    )

    previous_report = models.FileField(
        upload_to="admissions/documents/",
        blank=True,
        null=True,
        help_text="Previous school report (optional)"
    )

    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.child_name} – {self.class_applying}"


class AdmissionSetting(models.Model):
    class_name = models.CharField(max_length=50)
    requirements = models.TextField(blank=True)
    term_start = models.DateField()
    term_end = models.DateField()

    def __str__(self):
        return self.class_name


# =========================
# CONTACT
# =========================
class ContactMessage(models.Model):
    full_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=50, blank=True)
    subject = models.CharField(max_length=150, blank=True)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} - {self.email}"
                   

# =========================
# TESTIMONIALS
# =========================
class Testimonial(models.Model):
    parent_name = models.CharField(max_length=100)
    message = models.TextField()
    child_class = models.CharField(max_length=50, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.parent_name


# =========================
# FOOTER (SITE-WIDE)
# =========================
class Footer(models.Model):
    school_name = models.CharField(
        max_length=200,
        default="Torrential Academy"
    )
    description = models.TextField(blank=True)

    address = models.TextField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)

    map_embed = models.TextField(blank=True)

    facebook = models.URLField(blank=True)
    instagram = models.URLField(blank=True)
    twitter = models.URLField(blank=True)
    youtube = models.URLField(blank=True)
    whatsapp = models.CharField(max_length=20, blank=True)

    copyright_text = models.CharField(
        max_length=255,
        default="© Torrential Academy. All rights reserved."
    )

    logo = models.ImageField(upload_to='branding/', blank=True, null=True)
    primary_color = models.CharField(max_length=7, default='#012a4a')
    secondary_color = models.CharField(max_length=7, default='#c8960c')

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return "Site Footer"


# =========================
# FOOTER QUICK LINKS
# =========================
class FooterQuickLink(models.Model):
    footer = models.ForeignKey(
        Footer,
        on_delete=models.CASCADE,
        related_name="quick_links"  # ✅ THIS IS THE ONLY quick_links
    )
    title = models.CharField(max_length=100)
    url = models.CharField(max_length=255)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ("order",)

    def __str__(self):
        return self.title


# =========================
# NEWSLETTER SUBSCRIPTION
# =========================
class NewsletterSubscriber(models.Model):
    email = models.EmailField(unique=True)
    subscribed_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.email

# =========================
# NEWSLETTER
# =========================
from django.db import models

class Newsletter(models.Model):
    subject = models.CharField(max_length=200)
    content = models.TextField(help_text="HTML content allowed")

    subscribers = models.ManyToManyField(
        "NewsletterSubscriber",
        blank=True,
        related_name="newsletters",
        help_text="Leave empty to send to ALL active subscribers"
    )

    sent = models.BooleanField(default=False)
    sent_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.subject


class NewsletterSendLog(models.Model):
    newsletter = models.ForeignKey(
        Newsletter,
        on_delete=models.CASCADE,
        related_name="logs"
    )
    email = models.EmailField()
    sent_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.email} – {self.newsletter.subject}"
