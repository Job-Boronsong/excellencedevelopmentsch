import hashlib
import hmac
import json
import requests
from datetime import timedelta
from django.conf import settings
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from .models import Plan, Subscription, PaymentRecord


class PlansListView(APIView):
    def get(self, request):
        plans = Plan.objects.filter(is_active=True).order_by('price_ghs')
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


def _activate_school_from_payment(schema_name, tier, amount_ghs, reference, raw_data):
    """Shared logic: activate tenant on verified payment."""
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
    # Avoid duplicate records
    if not PaymentRecord.objects.filter(paystack_reference=reference).exists():
        PaymentRecord.objects.create(
            tenant=tenant,
            amount_ghs=amount_ghs,
            paystack_reference=reference,
            status='success',
            paid_at=timezone.now(),
            metadata=raw_data,
        )
    return tenant


class PaystackInitView(APIView):
    """Initialize a Paystack transaction (requires auth — used by logged-in school admins renewing)."""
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


class PaystackInlineInitView(APIView):
    """
    Open endpoint: initialise a Paystack transaction for the Inline popup.
    Called immediately after school registration (no auth token yet).
    Body: { email, tier, schema_name }
    """

    def post(self, request):
        email = request.data.get('email', '').strip()
        tier = request.data.get('tier', 'starter')
        schema_name = request.data.get('schema_name', '').strip()

        if not email or not schema_name:
            return Response({'error': 'email and schema_name required.'}, status=400)

        try:
            plan = Plan.objects.get(tier=tier, is_active=True)
        except Plan.DoesNotExist:
            return Response({'error': 'Plan not found.'}, status=404)

        # Starter plan = free trial only, no Paystack charge needed
        if plan.price_ghs == 0:
            return Response({'free': True, 'plan': plan.name})

        amount_kobo = int(plan.price_ghs * 100)
        headers = {
            'Authorization': f'Bearer {settings.PAYSTACK_SECRET_KEY}',
            'Content-Type': 'application/json',
        }
        payload = {
            'email': email,
            'amount': amount_kobo,
            'currency': 'GHS',
            'metadata': {
                'tenant_schema': schema_name,
                'tier': tier,
            },
        }
        resp = requests.post(
            'https://api.paystack.co/transaction/initialize',
            json=payload,
            headers=headers,
        )
        if resp.status_code == 200:
            data = resp.json()
            return Response({
                'access_code': data['data']['access_code'],
                'reference': data['data']['reference'],
                'amount_kobo': amount_kobo,
                'public_key': settings.PAYSTACK_PUBLIC_KEY,
            })
        return Response({'error': 'Failed to initialize payment.'}, status=502)


class PaystackVerifyView(APIView):
    """
    Open endpoint: called by the frontend after the Paystack popup reports success.
    Verifies the reference with Paystack, then activates the tenant.
    Body: { reference }
    """

    def post(self, request):
        reference = request.data.get('reference', '').strip()
        if not reference:
            return Response({'error': 'reference required.'}, status=400)

        headers = {'Authorization': f'Bearer {settings.PAYSTACK_SECRET_KEY}'}
        resp = requests.get(
            f'https://api.paystack.co/transaction/verify/{reference}',
            headers=headers,
        )
        if resp.status_code != 200:
            return Response({'error': 'Verification request failed.'}, status=502)

        result = resp.json()
        if not result.get('status') or result['data'].get('status') != 'success':
            return Response({'error': 'Payment was not successful.', 'gateway': result}, status=400)

        data = result['data']
        meta = data.get('metadata', {})
        schema_name = meta.get('tenant_schema', '')
        tier = meta.get('tier', 'starter')
        amount_ghs = data.get('amount', 0) / 100

        if not schema_name:
            return Response({'error': 'No tenant schema in payment metadata.'}, status=400)

        try:
            tenant = _activate_school_from_payment(
                schema_name, tier, amount_ghs, reference, data
            )
        except Exception as e:
            return Response({'error': f'Activation failed: {e}'}, status=500)

        return Response({
            'status': 'activated',
            'school_name': tenant.school_name,
            'schema': schema_name,
            'tier': tier,
            'amount_ghs': amount_ghs,
        })


class PaystackWebhookView(APIView):
    """Paystack webhook — handles async charge.success events."""

    def post(self, request):
        sig = request.headers.get('X-Paystack-Signature', '')
        body = request.body
        expected = hmac.new(
            settings.PAYSTACK_SECRET_KEY.encode(),
            body,
            hashlib.sha512,
        ).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return Response({'error': 'Invalid signature.'}, status=400)

        event = json.loads(body)
        if event.get('event') == 'charge.success':
            data = event['data']
            meta = data.get('metadata', {})
            schema_name = meta.get('tenant_schema', '')
            tier = meta.get('tier', 'starter')
            amount_ghs = data.get('amount', 0) / 100
            reference = data.get('reference', '')
            try:
                _activate_school_from_payment(schema_name, tier, amount_ghs, reference, data)
            except Exception:
                pass

        return Response({'status': 'ok'})


class RecordManualPaymentView(APIView):
    """Super-admin only: manually record a cash/bank-transfer payment for a school."""
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        from tenants.models import Client
        try:
            tenant = Client.objects.get(pk=pk)
        except Client.DoesNotExist:
            return Response({'error': 'School not found.'}, status=404)

        amount = request.data.get('amount_ghs')
        reference = request.data.get('reference', '').strip()
        note = request.data.get('note', '')

        if not amount or not reference:
            return Response({'error': 'amount_ghs and reference required.'}, status=400)

        try:
            amount = float(amount)
        except (TypeError, ValueError):
            return Response({'error': 'Invalid amount.'}, status=400)

        if PaymentRecord.objects.filter(paystack_reference=reference).exists():
            return Response({'error': 'Reference already recorded.'}, status=400)

        tier = request.data.get('tier', tenant.tier)
        if tier not in ['starter', 'growth', 'pro']:
            tier = tenant.tier

        try:
            plan = Plan.objects.get(tier=tier)
        except Plan.DoesNotExist:
            plan = Plan.objects.first()

        PaymentRecord.objects.create(
            tenant=tenant,
            amount_ghs=amount,
            paystack_reference=reference,
            status='success',
            paid_at=timezone.now(),
            metadata={'manual': True, 'note': note, 'recorded_by': str(request.user)},
        )

        # Extend or create subscription
        sub, _ = Subscription.objects.get_or_create(tenant=tenant, defaults={'plan': plan})
        if sub.current_period_end and sub.current_period_end > timezone.now():
            sub.current_period_end += timedelta(days=30)
        else:
            sub.current_period_start = timezone.now()
            sub.current_period_end = timezone.now() + timedelta(days=30)
        sub.plan = plan
        sub.status = 'active'
        sub.save()

        # Activate tenant if not already active
        if tenant.status != 'active':
            tenant.status = 'active'
            tenant.tier = tier
            tenant.save()

        return Response({'status': 'recorded', 'amount_ghs': amount, 'reference': reference})
