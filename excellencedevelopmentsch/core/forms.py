from pyexpat.errors import messages
from django import forms
from django.shortcuts import redirect
from .models import *


class AdmissionForm(forms.ModelForm):
    class Meta:
        model = Admission
        fields = "__all__"

    def clean(self):
        cleaned = super().clean()
        child = cleaned.get("child_name")
        klass = cleaned.get("class_applying")

        if child and klass:
            if Admission.objects.filter(
                child_name__iexact=child.strip(),
                class_applying=klass
            ).exists():
                raise forms.ValidationError(
                    "This child has already been registered for the selected class."
                )

        return cleaned



class ContactMessageForm(forms.ModelForm):
    class Meta:
        model = ContactMessage
        fields = ["full_name", "email", "phone", "subject", "message"]

        widgets = {
            "message": forms.Textarea(attrs={"rows": 5}),
        }


class NewsletterForm(forms.ModelForm):
    class Meta:
        model = NewsletterSubscriber
        fields = ("email",)

    def clean_email(self):
        email = self.cleaned_data["email"].lower()

        if NewsletterSubscriber.objects.filter(email=email).exists():
            raise forms.ValidationError(
                "This email is already subscribed."
            )

        return email


def newsletter_subscribe(request):
    if request.method == "POST":
        form = NewsletterForm(request.POST)

        if form.is_valid():
            form.save()
            messages.success(
                request,
                "🎉 Subscription successful! Thank you for joining our newsletter."
            )
        else:
            for error in form.errors.values():
                messages.error(request, error)

    return redirect(request.META.get("HTTP_REFERER", "/"))