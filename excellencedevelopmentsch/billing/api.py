import hashlib
import hmac
import json
import requests
from datetime import timedelta
from django.conf import settings
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Plan, Subscription, PaymentRecord


class PlansListView(APIView):
    def get(self, request):
        plans = Plan.objects.filter(is_active=True)
        data = [
            {
                'id': p.id,
                'name': p.name,
                'tier': p.tier,
                'price_ghs': str(p.price_ghs),
                'description': p.description,
                'features': p.features,
            }
            for p in plans
        ]
        return Response(data)


class PaystackInitView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        tenant = getattr(request, 'tenant', None)
        tier = request.data.get('tier', 'starter')
        try:
            plan = Plan.objects.get(tier=tier, is_active=True)
        except Plan.DoesNotExist:
            return Response({'error': 'Plan not found.'}, status=404)

        amount_kobo = int(plan.price_ghs * 100)
        email = tenant.school_email if tenant else request.user.email

        headers = {
            'Authorization': f'Bearer {settings.PAYSTACK_SECRET_KEY}',
            'Content-Type': 'application/json',
        }
        payload = {
            'email': email,
            'amount': amount_kobo,
            'currency': 'GHS',
            'metadata': {
                'tenant_schema': tenant.schema_name if tenant else '',
                'tier': tier,
            },
        }
        resp = requests.post('https://api.paystack.co/transaction/initialize', json=payload, headers=headers)
        if resp.status_code == 200:
            return Response(resp.json())
        return Response({'error': 'Failed to initialize payment.'}, status=502)


class PaystackWebhookView(APIView):
    def post(self, request):
        sig = request.headers.get('X-Paystack-Signature', '')
        body = request.body
        expected = hmac.new(
            settings.PAYSTACK_SECRET_KEY.encode(),
            body,
            hashlib.sha512
        ).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return Response({'error': 'Invalid signature.'}, status=400)

        event = json.loads(body)
        if event.get('event') == 'charge.success':
            data = event['data']
            meta = data.get('metadata', {})
            schema_name = meta.get('tenant_schema', '')
            tier = meta.get('tier', 'starter')
            amount = data.get('amount', 0) / 100

            try:
                from tenants.models import Client
                tenant = Client.objects.get(schema_name=schema_name)
                plan = Plan.objects.get(tier=tier)
                sub, _ = Subscription.objects.get_or_create(tenant=tenant, defaults={'plan': plan})
                sub.plan = plan
                sub.status = 'active'
                sub.current_period_start = timezone.now()
                sub.current_period_end = timezone.now() + timedelta(days=30)
                sub.save()
                tenant.tier = tier
                tenant.status = 'active'
                tenant.save()
                PaymentRecord.objects.create(
                    tenant=tenant,
                    amount_ghs=amount,
                    paystack_reference=data.get('reference', ''),
                    status='success',
                    paid_at=timezone.now(),
                    metadata=data,
                )
            except Exception:
                pass

        return Response({'status': 'ok'})
