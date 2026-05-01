from django.db.models import Sum, Count
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from tenants.models import Client, Domain
from billing.models import Subscription, PaymentRecord, Plan


class PlatformOverviewView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        schools = Client.objects.exclude(schema_name='public')
        total_schools = schools.count()
        active = schools.filter(status='active').count()
        trial = schools.filter(status='trial').count()
        suspended = schools.filter(status='suspended').count()

        mrr = PaymentRecord.objects.filter(
            status='success',
            paid_at__month=timezone.now().month,
            paid_at__year=timezone.now().year,
        ).aggregate(total=Sum('amount_ghs'))['total'] or 0

        by_tier = {}
        for tier in ['starter', 'growth', 'pro']:
            by_tier[tier] = Client.objects.filter(tier=tier).exclude(schema_name='public').count()

        recent = Client.objects.exclude(schema_name='public').order_by('-created_at')[:5]
        recent_data = [
            {'id': c.id, 'school_name': c.school_name, 'tier': c.tier,
             'status': c.status, 'created_at': c.created_at}
            for c in recent
        ]

        return Response({
            'total_schools': total_schools,
            'active': active,
            'trial': trial,
            'suspended': suspended,
            'mrr_ghs': float(mrr),
            'by_tier': by_tier,
            'recent_signups': recent_data,
        })


class SchoolListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        clients = Client.objects.exclude(schema_name='public').order_by('-created_at')
        data = []
        for c in clients:
            domain = Domain.objects.filter(tenant=c, is_primary=True).first()
            data.append({
                'id': c.id,
                'school_name': c.school_name,
                'email': c.school_email,
                'phone': c.phone,
                'tier': c.tier,
                'status': c.status,
                'domain': domain.domain if domain else '',
                'created_at': c.created_at,
                'trial_ends_at': c.trial_ends_at,
            })
        return Response(data)


class SchoolDetailView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, pk):
        try:
            c = Client.objects.get(pk=pk)
        except Client.DoesNotExist:
            return Response({'error': 'Not found.'}, status=404)
        domain = Domain.objects.filter(tenant=c, is_primary=True).first()
        payments = PaymentRecord.objects.filter(tenant=c).order_by('-paid_at')[:10]
        return Response({
            'id': c.id,
            'school_name': c.school_name,
            'email': c.school_email,
            'phone': c.phone,
            'address': c.address,
            'tier': c.tier,
            'status': c.status,
            'schema_name': c.schema_name,
            'domain': domain.domain if domain else '',
            'created_at': c.created_at,
            'payments': [
                {
                    'amount': float(p.amount_ghs),
                    'status': p.status,
                    'paid_at': p.paid_at,
                    'reference': getattr(p, 'reference', '') or '',
                }
                for p in payments
            ],
        })


class SchoolSuspendView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        try:
            c = Client.objects.get(pk=pk)
            c.status = 'suspended'
            c.save()
            return Response({'message': f'{c.school_name} suspended.'})
        except Client.DoesNotExist:
            return Response({'error': 'Not found.'}, status=404)


class SchoolActivateView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        try:
            c = Client.objects.get(pk=pk)
            c.status = 'active'
            c.save()
            return Response({'message': f'{c.school_name} activated.'})
        except Client.DoesNotExist:
            return Response({'error': 'Not found.'}, status=404)


class SchoolChangeTierView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        tier = request.data.get('tier')
        if tier not in ['starter', 'growth', 'pro']:
            return Response({'error': 'Invalid tier. Choose starter, growth, or pro.'}, status=400)
        try:
            c = Client.objects.get(pk=pk)
            c.tier = tier
            c.save()
            return Response({'message': f'{c.school_name} moved to {tier} tier.'})
        except Client.DoesNotExist:
            return Response({'error': 'Not found.'}, status=404)


class SchoolDeleteView(APIView):
    permission_classes = [IsAdminUser]

    def delete(self, request, pk):
        try:
            c = Client.objects.get(pk=pk)
            if c.schema_name == 'public':
                return Response({'error': 'Cannot delete the public schema.'}, status=400)
            name = c.school_name
            c.delete()
            return Response({'message': f'{name} deleted.'})
        except Client.DoesNotExist:
            return Response({'error': 'Not found.'}, status=404)


class RevenueView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        monthly = []
        now = timezone.now()
        for i in range(6):
            month = (now.month - i - 1) % 12 + 1
            year = now.year if now.month - i > 0 else now.year - 1
            total = PaymentRecord.objects.filter(
                status='success',
                paid_at__month=month,
                paid_at__year=year,
            ).aggregate(total=Sum('amount_ghs'))['total'] or 0
            monthly.append({'month': f"{year}-{month:02d}", 'revenue': float(total)})
        monthly.reverse()

        by_tier = {}
        for tier in ['starter', 'growth', 'pro']:
            by_tier[tier] = Client.objects.filter(tier=tier).exclude(schema_name='public').count()

        return Response({'monthly': monthly, 'by_tier': by_tier})
