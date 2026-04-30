from rest_framework import serializers
from .models import (
    HeroSlide, HomepageSection, News, Event,
    GalleryCategory, GalleryImage,
    AboutPage, Testimonial,
    AcademicLevel, Subject, AcademicsPage,
    Admission, AdmissionSetting,
    ContactMessage,
    Footer, FooterQuickLink,
    NewsletterSubscriber,
)


class HeroSlideSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = HeroSlide
        fields = ['id', 'title', 'subtitle', 'image', 'button_text', 'button_link']

    def get_image(self, obj):
        request = self.context.get('request')
        if obj.image and obj.image.name:
            try:
                if obj.image.storage.exists(obj.image.name) and request:
                    return request.build_absolute_uri(obj.image.url)
            except Exception:
                pass
        if obj.image_url:
            return obj.image_url
        return None


class HomepageSectionSerializer(serializers.ModelSerializer):
    core_values_list = serializers.SerializerMethodField()

    class Meta:
        model = HomepageSection
        fields = ['id', 'welcome_title', 'welcome_text', 'mission', 'vision', 'core_values', 'core_values_list']

    def get_core_values_list(self, obj):
        if obj.core_values:
            return [v.strip() for v in obj.core_values.split(',') if v.strip()]
        return []


class NewsSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = News
        fields = ['id', 'title', 'slug', 'content', 'image', 'published', 'created_at', 'is_featured']

    def get_image(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        if obj.image_url:
            return obj.image_url
        return None


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ['id', 'title', 'slug', 'date', 'time', 'location', 'description', 'image_url']


class GalleryImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = GalleryImage
        fields = ['id', 'title', 'image', 'order', 'created_at']

    def get_image(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        if obj.image_url:
            return obj.image_url
        return None


class GalleryCategorySerializer(serializers.ModelSerializer):
    images = GalleryImageSerializer(many=True, read_only=True)

    class Meta:
        model = GalleryCategory
        fields = ['id', 'name', 'description', 'order', 'images']


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = ['id', 'parent_name', 'message', 'child_class']


class AboutPageSerializer(serializers.ModelSerializer):
    proprietor_photo = serializers.SerializerMethodField()
    core_values_list = serializers.SerializerMethodField()
    reasons_list = serializers.SerializerMethodField()

    class Meta:
        model = AboutPage
        fields = [
            'id', 'school_background', 'mission', 'vision',
            'core_values', 'core_values_list',
            'proprietor_name', 'proprietor_message', 'proprietor_photo',
            'why_choose_us', 'reasons_list',
        ]

    def get_proprietor_photo(self, obj):
        request = self.context.get('request')
        if obj.proprietor_photo and request:
            return request.build_absolute_uri(obj.proprietor_photo.url)
        return None

    def get_core_values_list(self, obj):
        if obj.core_values:
            return [v.strip() for v in obj.core_values.split(',') if v.strip()]
        return []

    def get_reasons_list(self, obj):
        if obj.why_choose_us:
            return [r.strip() for r in obj.why_choose_us.splitlines() if r.strip()]
        return []


class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = ['id', 'name']


class AcademicLevelSerializer(serializers.ModelSerializer):
    subjects = SubjectSerializer(many=True, read_only=True)

    class Meta:
        model = AcademicLevel
        fields = ['id', 'name', 'order', 'subjects']


class AcademicsPageSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicsPage
        fields = ['id', 'curriculum', 'teaching_approach', 'class_structure']


class AdmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Admission
        fields = [
            'full_name', 'phone', 'email',
            'child_name', 'class_applying',
            'passport_photo', 'birth_certificate', 'previous_report',
        ]


class AdmissionSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdmissionSetting
        fields = ['id', 'class_name', 'requirements', 'term_start', 'term_end']


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['full_name', 'email', 'phone', 'subject', 'message']


class FooterQuickLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = FooterQuickLink
        fields = ['id', 'title', 'url', 'order']


class FooterSerializer(serializers.ModelSerializer):
    quick_links = FooterQuickLinkSerializer(many=True, read_only=True)

    class Meta:
        model = Footer
        fields = [
            'id', 'school_name', 'description',
            'address', 'phone', 'email', 'map_embed',
            'facebook', 'instagram', 'twitter', 'youtube', 'whatsapp',
            'copyright_text', 'quick_links',
        ]


class NewsletterSubscribeSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        return value.lower()
