"""
Admin CRUD API for school content management.
All views require JWT auth with is_staff=True.
Mounted at /api/admin/ in urls.py.
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import News, Event, HeroSlide, GalleryCategory, GalleryImage, Footer


def _is_staff(request):
    return request.user and request.user.is_authenticated and request.user.is_staff


def staff_required(view_func):
    def wrapper(self, request, *args, **kwargs):
        if not _is_staff(request):
            return Response({'error': 'Staff access required.'}, status=status.HTTP_403_FORBIDDEN)
        return view_func(self, request, *args, **kwargs)
    return wrapper


# ─── NEWS ────────────────────────────────────────────────────────────────────

class AdminNewsListView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        news = News.objects.all().order_by('-created_at')
        data = []
        for n in news:
            cover = None
            if n.image:
                try:
                    from django.conf import settings
                    if n.image.storage.exists(n.image.name):
                        cover = request.build_absolute_uri(n.image.url)
                except Exception:
                    pass
            if not cover and n.image_url:
                cover = n.image_url
            data.append({
                'id': n.id,
                'title': n.title,
                'slug': n.slug,
                'content': n.content,
                'image_url': cover or '',
                'is_active': n.is_active,
                'is_featured': n.is_featured,
                'published': str(n.published) if n.published else None,
                'created_at': n.created_at.isoformat() if n.created_at else None,
            })
        return Response(data)

    def post(self, request):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        d = request.data
        title = (d.get('title') or '').strip()
        if not title:
            return Response({'error': 'Title is required.'}, status=400)
        n = News(
            title=title,
            content=d.get('content', ''),
            is_active=str(d.get('is_active', 'true')).lower() not in ('false', '0', ''),
            is_featured=str(d.get('is_featured', 'false')).lower() in ('true', '1'),
            image_url=d.get('image_url', ''),
        )
        if 'image' in request.FILES:
            n.image = request.FILES['image']
        n.save()
        return Response({'id': n.id, 'slug': n.slug, 'title': n.title}, status=201)


class AdminNewsDetailView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def _get_obj(self, pk):
        try:
            return News.objects.get(pk=pk)
        except News.DoesNotExist:
            return None

    def put(self, request, pk):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        n = self._get_obj(pk)
        if not n:
            return Response({'error': 'Not found'}, status=404)
        d = request.data
        if d.get('title'):
            n.title = d['title'].strip()
        if 'content' in d:
            n.content = d['content']
        if 'is_active' in d:
            n.is_active = str(d['is_active']).lower() not in ('false', '0', '')
        if 'is_featured' in d:
            n.is_featured = str(d['is_featured']).lower() in ('true', '1')
        if 'image_url' in d:
            n.image_url = d['image_url']
        if 'image' in request.FILES:
            n.image = request.FILES['image']
        n.save()
        return Response({'id': n.id, 'slug': n.slug, 'title': n.title})

    def delete(self, request, pk):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        n = self._get_obj(pk)
        if not n:
            return Response({'error': 'Not found'}, status=404)
        n.delete()
        return Response(status=204)


# ─── EVENTS ──────────────────────────────────────────────────────────────────

class AdminEventListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        events = Event.objects.all().order_by('date')
        data = [{
            'id': e.id,
            'title': e.title,
            'slug': e.slug,
            'date': str(e.date),
            'time': e.time,
            'location': e.location,
            'description': e.description,
            'image_url': e.image_url,
        } for e in events]
        return Response(data)

    def post(self, request):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        d = request.data
        title = (d.get('title') or '').strip()
        date = d.get('date', '').strip()
        if not title or not date:
            return Response({'error': 'Title and date are required.'}, status=400)
        e = Event(
            title=title,
            date=date,
            time=d.get('time', ''),
            location=d.get('location', ''),
            description=d.get('description', ''),
            image_url=d.get('image_url', ''),
        )
        e.save()
        return Response({'id': e.id, 'slug': e.slug, 'title': e.title}, status=201)


class AdminEventDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def _get_obj(self, pk):
        try:
            return Event.objects.get(pk=pk)
        except Event.DoesNotExist:
            return None

    def put(self, request, pk):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        e = self._get_obj(pk)
        if not e:
            return Response({'error': 'Not found'}, status=404)
        d = request.data
        for field in ('title', 'date', 'time', 'location', 'description', 'image_url'):
            if field in d:
                setattr(e, field, d[field])
        e.save()
        return Response({'id': e.id, 'slug': e.slug, 'title': e.title})

    def delete(self, request, pk):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        e = self._get_obj(pk)
        if not e:
            return Response({'error': 'Not found'}, status=404)
        e.delete()
        return Response(status=204)


# ─── HERO SLIDES ─────────────────────────────────────────────────────────────

class AdminHeroSlideListView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        slides = HeroSlide.objects.all()
        data = []
        for s in slides:
            img = None
            if s.image:
                try:
                    if s.image.storage.exists(s.image.name):
                        img = request.build_absolute_uri(s.image.url)
                except Exception:
                    pass
            if not img and s.image_url:
                img = s.image_url
            data.append({
                'id': s.id,
                'title': s.title,
                'subtitle': s.subtitle,
                'image_url': img or '',
                'button_text': s.button_text,
                'button_link': s.button_link,
            })
        return Response(data)

    def post(self, request):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        d = request.data
        title = (d.get('title') or '').strip()
        if not title:
            return Response({'error': 'Title is required.'}, status=400)
        s = HeroSlide(
            title=title,
            subtitle=d.get('subtitle', ''),
            image_url=d.get('image_url', ''),
            button_text=d.get('button_text', ''),
            button_link=d.get('button_link', ''),
        )
        if 'image' in request.FILES:
            s.image = request.FILES['image']
        s.save()
        return Response({'id': s.id, 'title': s.title}, status=201)


class AdminHeroSlideDetailView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def _get_obj(self, pk):
        try:
            return HeroSlide.objects.get(pk=pk)
        except HeroSlide.DoesNotExist:
            return None

    def put(self, request, pk):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        s = self._get_obj(pk)
        if not s:
            return Response({'error': 'Not found'}, status=404)
        d = request.data
        for field in ('title', 'subtitle', 'image_url', 'button_text', 'button_link'):
            if field in d:
                setattr(s, field, d[field])
        if 'image' in request.FILES:
            s.image = request.FILES['image']
        s.save()
        return Response({'id': s.id, 'title': s.title})

    def delete(self, request, pk):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        s = self._get_obj(pk)
        if not s:
            return Response({'error': 'Not found'}, status=404)
        s.delete()
        return Response(status=204)


# ─── GALLERY ─────────────────────────────────────────────────────────────────

class AdminGalleryListView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        categories = GalleryCategory.objects.prefetch_related('images').all()
        data = []
        for cat in categories:
            imgs = []
            for img in cat.images.all():
                url = None
                if img.image:
                    try:
                        if img.image.storage.exists(img.image.name):
                            url = request.build_absolute_uri(img.image.url)
                    except Exception:
                        pass
                if not url and img.image_url:
                    url = img.image_url
                imgs.append({'id': img.id, 'title': img.title, 'image_url': url or '', 'order': img.order})
            data.append({'id': cat.id, 'name': cat.name, 'description': cat.description, 'order': cat.order, 'images': imgs})
        return Response(data)

    def post(self, request):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        d = request.data
        action = d.get('action', 'add_image')
        if action == 'add_category':
            name = (d.get('name') or '').strip()
            if not name:
                return Response({'error': 'Name required.'}, status=400)
            cat = GalleryCategory.objects.create(name=name, description=d.get('description', ''))
            return Response({'id': cat.id, 'name': cat.name}, status=201)
        # default: add image
        category_id = d.get('category_id')
        if not category_id:
            return Response({'error': 'category_id required.'}, status=400)
        try:
            cat = GalleryCategory.objects.get(pk=category_id)
        except GalleryCategory.DoesNotExist:
            return Response({'error': 'Category not found.'}, status=404)
        img = GalleryImage(category=cat, title=d.get('title', ''), image_url=d.get('image_url', ''))
        if 'image' in request.FILES:
            img.image = request.FILES['image']
        img.save()
        return Response({'id': img.id, 'title': img.title}, status=201)


class AdminGalleryImageDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        try:
            img = GalleryImage.objects.get(pk=pk)
        except GalleryImage.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)
        img.delete()
        return Response(status=204)


# ─── FOOTER / SETTINGS ───────────────────────────────────────────────────────

class AdminFooterView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        f = Footer.objects.first()
        if not f:
            return Response({})
        return Response({
            'id': f.id,
            'school_name': f.school_name,
            'description': f.description,
            'address': f.address,
            'phone': f.phone,
            'email': f.email,
            'whatsapp': f.whatsapp,
            'facebook': f.facebook,
            'instagram': f.instagram,
            'twitter': f.twitter,
            'youtube': f.youtube,
            'copyright_text': f.copyright_text,
        })

    def put(self, request, pk=None):
        if not _is_staff(request):
            return Response({'error': 'Forbidden'}, status=403)
        f = Footer.objects.first()
        if not f:
            f = Footer()
        d = request.data
        for field in ('school_name', 'description', 'address', 'phone', 'email',
                      'whatsapp', 'facebook', 'instagram', 'twitter', 'youtube', 'copyright_text'):
            if field in d:
                setattr(f, field, d[field])
        f.save()
        return Response({'id': f.id, 'school_name': f.school_name})
