import re
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django_tenants.utils import schema_context
from .models import Client, Domain


def slugify_schema(name):
    s = name.lower().strip()
    s = re.sub(r'[^a-z0-9]+', '_', s)
    s = re.sub(r'_+', '_', s).strip('_')
    return s[:40]


class SchoolRegisterView(APIView):
    def post(self, request):
        data = request.data
        school_name = data.get('school_name', '').strip()
        email = data.get('email', '').strip()
        phone = data.get('phone', '').strip()
        address = data.get('address', '').strip()
        tier = data.get('tier', 'starter')
        admin_password = data.get('password', '').strip()

        if not school_name or not email or not admin_password:
            return Response({'error': 'school_name, email and password are required.'}, status=400)

        if Client.objects.filter(school_email=email).exists():
            return Response({'error': 'A school with this email already exists.'}, status=400)

        schema_name = slugify_schema(school_name)
        base = schema_name
        counter = 1
        while Client.objects.filter(schema_name=schema_name).exists():
            schema_name = f"{base}_{counter}"
            counter += 1

        subdomain = schema_name.replace('_', '')
        base_sub = subdomain
        counter = 1
        while Domain.objects.filter(domain=f"{subdomain}.edubase.replit.app").exists():
            subdomain = f"{base_sub}{counter}"
            counter += 1

        tenant = Client(
            schema_name=schema_name,
            school_name=school_name,
            school_email=email,
            phone=phone,
            address=address,
            tier=tier,
            status='trial',
            trial_ends_at=timezone.now() + timedelta(days=14),
        )
        tenant.save()

        Domain.objects.create(
            domain=f"{subdomain}.edubase.replit.app",
            tenant=tenant,
            is_primary=True,
        )

        with schema_context(schema_name):
            admin_user = User.objects.create_superuser(
                username=email,
                email=email,
                password=admin_password,
            )
            refresh = RefreshToken.for_user(admin_user)

        return Response({
            'message': 'School registered successfully.',
            'school_name': school_name,
            'schema': schema_name,
            'subdomain': f"{subdomain}.edubase.replit.app",
            'tier': tier,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=201)


class SchoolOnboardView(APIView):
    def get(self, request):
        tenant = getattr(request, 'tenant', None)
        if not tenant:
            return Response({'error': 'Not a tenant context.'}, status=400)
        return Response({
            'school_name': tenant.school_name,
            'schema': tenant.schema_name,
            'tier': tenant.tier,
            'status': tenant.status,
        })


def _tenant_for_user(user, current_tenant=None):
    """Return the school tenant for a user, falling back to email lookup.

    We always prefer the tenant whose school_email matches the user's email,
    regardless of which schema the API was called from.  The current_tenant
    (from SchoolAPIGateway) is used only as a last resort to avoid an extra
    DB query when the user truly belongs to it.
    """
    # First try: find by email (authoritative — works across all schemas)
    try:
        return Client.objects.exclude(schema_name='public').get(school_email=user.email)
    except Client.DoesNotExist:
        pass

    # Fallback: trust the gateway's resolved tenant
    if current_tenant and getattr(current_tenant, 'schema_name', 'public') != 'public':
        return current_tenant

    return None


class SchoolAuthView(APIView):
    def post(self, request):
        from django.contrib.auth import authenticate
        username = request.data.get('username') or request.data.get('email')
        password = request.data.get('password')

        # Try authenticating in the current schema (public or tenant)
        user = authenticate(username=username, password=password)

        # If not found in the current schema, check tenant schemas by school_email
        if not user:
            matched_tenant = Client.objects.exclude(schema_name='public').filter(
                school_email=username
            ).first()
            if matched_tenant:
                with schema_context(matched_tenant.schema_name):
                    user = authenticate(username=username, password=password)

        if not user:
            return Response({'error': 'Invalid credentials.'}, status=401)

        refresh = RefreshToken.for_user(user)
        tenant = _tenant_for_user(user, getattr(request, 'tenant', None))

        # Embed school identity directly in the JWT so the frontend can
        # determine which school a token belongs to without relying on
        # shared localStorage.
        if tenant:
            refresh['schema'] = tenant.schema_name
            refresh['school'] = tenant.school_name

        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'username': user.username,
            'is_staff': user.is_staff,
            'schema': tenant.schema_name if tenant else None,
            'school': tenant.school_name if tenant else None,
            'tier': tenant.tier if tenant else None,
        })


class SchoolMeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        tenant = _tenant_for_user(request.user, getattr(request, 'tenant', None))
        return Response({
            'username': request.user.username,
            'email': request.user.email,
            'is_staff': request.user.is_staff,
            'schema': tenant.schema_name if tenant else None,
            'school': tenant.school_name if tenant else None,
            'tier': tenant.tier if tenant else None,
        })
