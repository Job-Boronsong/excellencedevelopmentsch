from collections import defaultdict
from django.shortcuts import render, get_object_or_404, redirect
from django.db.models import Q
from .models import *
from .forms import AdmissionForm, ContactMessageForm


def home(request):
    homepage = HomepageSection.objects.first()
    slides = HeroSlide.objects.all()
    images = GalleryImage.objects.all()

    featured_news = News.objects.filter(
        is_active=True,
        is_featured=True
    )[:3]

    core_values = []
    if homepage and homepage.core_values:
        core_values = [v.strip() for v in homepage.core_values.split(",") if v.strip()]

    return render(request, "core/home.html", {
        "homepage": homepage,
        "slides": slides,
        "featured_news": featured_news,
        "images": images,
        "core_values": core_values,
    })


def about(request):
    about = AboutPage.objects.first()
    testimonials = Testimonial.objects.filter(is_active=True)

    core_values = []
    reasons = []

    if about:
        core_values = [v.strip() for v in about.core_values.split(",")]
        reasons = about.why_choose_us.splitlines()

    return render(request, "core/about.html", {
        "about": about,
        "core_values": core_values,
        "reasons": reasons,
        "testimonials": testimonials,
    })


def academics(request):
    page = AcademicsPage.objects.first()
    levels = AcademicLevel.objects.prefetch_related("subjects")

    return render(request, "core/academics.html", {
        "page": page,
        "levels": levels,
    })

# =========================
# SCHOOL LIFE
# =========================
def school_life(request):
    categories = GalleryCategory.objects.prefetch_related("images")
    events = Event.objects.order_by("-date")

    return render(request, "core/school_life.html", {
        "categories": categories,
        "events": events,
    })




from django.shortcuts import render, redirect
from django.contrib import messages
from .forms import AdmissionForm


def admissions(request):
    if request.method == "POST":
        form = AdmissionForm(request.POST)

        if form.is_valid():
            form.save()
            messages.success(
                request,
                "Application submitted successfully. Our admissions team will contact you shortly."
            )
            return redirect("core:admission_success")
    else:
        form = AdmissionForm()

    return render(request, "core/admissions.html", {
        "form": form
    })

def admission_success(request):
    return render(request, "core/admission_success.html")


def news(request):
    posts = News.objects.filter(is_active=True)
    featured = posts.filter(is_featured=True).first()
    events = Event.objects.all()

    return render(request, "core/news.html", {
        "posts": posts,
        "featured": featured,
        "events": events,
    })


def news_detail(request, slug):
    post = get_object_or_404(News, slug=slug, is_active=True)
    return render(request, "core/news_detail.html", {"post": post})


def contact(request):
    if request.method == "POST":
        ContactMessage.objects.create(
            full_name=request.POST.get("full_name"),
            email=request.POST.get("email"),
            phone=request.POST.get("phone"),
            message=request.POST.get("message"),
        )

        messages.success(request, "Your message has been sent successfully.")
        return redirect("core:contact_success")

    return redirect("core:home")  # ⛔ block GET access

def contact_success(request):
    return render(request, "core/contact_success.html")



def gallery(request):
    category_id = request.GET.get("category")

    categories = GalleryCategory.objects.all()

    images = GalleryImage.objects.all()
    if category_id:
        images = images.filter(category_id=category_id)

    return render(request, "core/gallery.html", {
        "categories": categories,
        "images": images,
    })


def newsletter_subscribe(request):
    if request.method == "POST":
        NewsletterSubscriber.objects.get_or_create(
            email=request.POST.get("email")
        )
        messages.success(request, "Subscribed successfully!")
    return redirect(request.META.get("HTTP_REFERER", "/"))