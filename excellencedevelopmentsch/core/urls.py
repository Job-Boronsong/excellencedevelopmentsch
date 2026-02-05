from django.urls import path, include
from . import views

app_name = "core"

urlpatterns = [
    path("", views.home, name="home"),
    path("about/", views.about, name="about"),
    path("academics/", views.academics, name="academics"),
    path("school-life/", views.school_life, name="school_life"),
    path("admissions/", views.admissions, name="admissions"),
    path("admissions/success/", views.admission_success, name="admission_success"),
    path("news/", views.news, name="news"),
    path("news/<slug:slug>/", views.news_detail, name="news_detail"),
    path("contact/", views.contact, name="contact"),
    path("contact/success/", views.contact_success, name="contact_success"),
    path("newsletter/subscribe/", views.newsletter_subscribe, name="newsletter_subscribe"),                        
]
