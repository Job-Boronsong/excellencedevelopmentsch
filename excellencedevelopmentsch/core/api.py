from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import (
    HeroSlide, HomepageSection, News, Event,
    GalleryCategory, GalleryImage,
    AboutPage, Testimonial,
    AcademicLevel, AcademicsPage,
    Admission, AdmissionSetting,
    ContactMessage,
    Footer,
    NewsletterSubscriber,
)
from .serializers import (
    HeroSlideSerializer, HomepageSectionSerializer,
    NewsSerializer, EventSerializer,
    GalleryCategorySerializer, GalleryImageSerializer,
    AboutPageSerializer, TestimonialSerializer,
    AcademicLevelSerializer, AcademicsPageSerializer,
    AdmissionSerializer, AdmissionSettingSerializer,
    ContactMessageSerializer,
    FooterSerializer,
    NewsletterSubscribeSerializer,
)


class HeroSlideListView(APIView):
    def get(self, request):
        slides = HeroSlide.objects.all()
        serializer = HeroSlideSerializer(slides, many=True, context={'request': request})
        return Response(serializer.data)


class HomepageView(APIView):
    def get(self, request):
        homepage = HomepageSection.objects.first()
        slides = HeroSlide.objects.all()
        images = GalleryImage.objects.all()[:6]
        featured_news = News.objects.filter(is_active=True, is_featured=True)[:3]
        events = Event.objects.all()[:3]

        return Response({
            'homepage': HomepageSectionSerializer(homepage, context={'request': request}).data if homepage else None,
            'slides': HeroSlideSerializer(slides, many=True, context={'request': request}).data,
            'gallery_preview': GalleryImageSerializer(images, many=True, context={'request': request}).data,
            'featured_news': NewsSerializer(featured_news, many=True, context={'request': request}).data,
            'events': EventSerializer(events, many=True).data,
        })


class AboutView(APIView):
    def get(self, request):
        about = AboutPage.objects.first()
        testimonials = Testimonial.objects.filter(is_active=True)
        return Response({
            'about': AboutPageSerializer(about, context={'request': request}).data if about else None,
            'testimonials': TestimonialSerializer(testimonials, many=True).data,
        })


class AcademicsView(APIView):
    def get(self, request):
        page = AcademicsPage.objects.first()
        levels = AcademicLevel.objects.prefetch_related('subjects').all()
        return Response({
            'page': AcademicsPageSerializer(page).data if page else None,
            'levels': AcademicLevelSerializer(levels, many=True).data,
        })


class SchoolLifeView(APIView):
    def get(self, request):
        categories = GalleryCategory.objects.prefetch_related('images').all()
        events = Event.objects.order_by('-date')
        return Response({
            'categories': GalleryCategorySerializer(categories, many=True, context={'request': request}).data,
            'events': EventSerializer(events, many=True).data,
        })


class GalleryView(APIView):
    def get(self, request):
        category_id = request.query_params.get('category')
        categories = GalleryCategory.objects.all()
        images = GalleryImage.objects.all()
        if category_id:
            images = images.filter(category_id=category_id)
        return Response({
            'categories': GalleryCategorySerializer(categories, many=True, context={'request': request}).data,
            'images': GalleryImageSerializer(images, many=True, context={'request': request}).data,
        })


class NewsListView(APIView):
    def get(self, request):
        posts = News.objects.filter(is_active=True)
        events = Event.objects.all()
        return Response({
            'posts': NewsSerializer(posts, many=True, context={'request': request}).data,
            'events': EventSerializer(events, many=True).data,
        })


class NewsDetailView(APIView):
    def get(self, request, slug):
        try:
            post = News.objects.get(slug=slug, is_active=True)
        except News.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(NewsSerializer(post, context={'request': request}).data)


class EventDetailView(APIView):
    def get(self, request, slug):
        try:
            event = Event.objects.get(slug=slug)
        except Event.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(EventSerializer(event).data)


class AdmissionsView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        settings_qs = AdmissionSetting.objects.all()
        return Response({
            'settings': AdmissionSettingSerializer(settings_qs, many=True).data,
            'class_choices': [c[0] for c in Admission.CLASS_CHOICES],
        })

    def post(self, request):
        serializer = AdmissionSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'Application submitted successfully.'}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ContactView(APIView):
    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'Message sent successfully.'}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class FooterView(APIView):
    def get(self, request):
        footer = Footer.objects.prefetch_related('quick_links').first()
        if footer:
            return Response(FooterSerializer(footer).data)
        return Response({})


class SchoolProfileView(APIView):
    def get(self, request):
        footer = Footer.objects.first()
        logo_url = None
        if footer and footer.logo:
            try:
                logo_url = request.build_absolute_uri(footer.logo.url)
            except Exception:
                pass
        return Response({
            'school_name': footer.school_name if footer else 'School',
            'tagline': footer.description if footer else '',
            'address': footer.address if footer else '',
            'phone': footer.phone if footer else '',
            'email': footer.email if footer else '',
            'whatsapp': footer.whatsapp if footer else '',
            'facebook': footer.facebook if footer else '',
            'instagram': footer.instagram if footer else '',
            'twitter': footer.twitter if footer else '',
            'youtube': footer.youtube if footer else '',
            'logo_url': logo_url,
            'primary_color': (footer.primary_color if footer else None) or '#012a4a',
            'secondary_color': (footer.secondary_color if footer else None) or '#c8960c',
        })


class NewsletterSubscribeView(APIView):
    def post(self, request):
        serializer = NewsletterSubscribeSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            _, created = NewsletterSubscriber.objects.get_or_create(email=email)
            msg = 'Subscribed successfully!' if created else 'You are already subscribed.'
            return Response({'message': msg}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SchoolStatsView(APIView):
    def get(self, request):
        total_admissions = Admission.objects.count()
        pending_admissions = Admission.objects.filter(status='pending').count()
        total_news = News.objects.count()
        published_news = News.objects.filter(is_active=True).count()
        total_gallery = GalleryImage.objects.count()
        total_contacts = ContactMessage.objects.count()
        total_subscribers = NewsletterSubscriber.objects.count()

        recent_admissions = list(
            Admission.objects.order_by('-created_at')[:5].values(
                'id', 'full_name', 'class_applying', 'status', 'created_at'
            )
        )
        for a in recent_admissions:
            if a.get('created_at'):
                a['created_at'] = a['created_at'].strftime('%b %d, %Y')

        recent_news = list(
            News.objects.order_by('-created_at')[:4].values(
                'id', 'title', 'slug', 'published', 'created_at'
            )
        )
        for n in recent_news:
            if n.get('created_at'):
                n['created_at'] = n['created_at'].strftime('%b %d, %Y')
            if n.get('published'):
                n['published'] = str(n['published'])

        return Response({
            'admissions': {
                'total': total_admissions,
                'pending': pending_admissions,
            },
            'news': {
                'total': total_news,
                'published': published_news,
            },
            'gallery': {
                'total': total_gallery,
            },
            'contacts': {
                'total': total_contacts,
            },
            'subscribers': total_subscribers,
            'recent_admissions': recent_admissions,
            'recent_news': recent_news,
        })
