import hashlib
import hmac
import json
import requests
from decimal import Decimal, ROUND_HALF_UP
from datetime import timedelta
from django.conf import settings
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from .models import Plan, Subscription, PaymentRecord

PAYSTACK_FEE_RATE = Decimal('0.015')   # 1.5% for local Ghana cards
PAYSTACK_FEE_CAP = Decimal('2000')     # GHS 2,000 cap
TRIAL_DAYS = 14


def _tier_discount(months: int) -> Decimal:
    if 4 <= months <= 6:
        return Decimal('5')
    if months >= 7:
        return Decimal('10')
    return Decimal('0')


def _calculate_pricing(plan: Plan, months: int, special_discount_pct: Decimal = Decimal('0')) -> dict:
    """Return a full pricing breakdown dict."""
    months = max(1, int(months))
    base = Decimal(str(plan.price_ghs)) * months
    tier_disc = _tier_discount(months)
    total_disc_pct = min(tier_disc + special_discount_pct, Decimal('100'))
    discount_amount = (base * total_disc_pct / 100).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
    subtotal = base - discount_amount
    paystack_fee = min(subtotal * PAYSTACK_FEE_RATE, PAYSTACK_FEE_CAP).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
    total = subtotal + paystack_fee
    return {
        'months': months,
        'base_amount': float(base),
        'tier_discount_pct': float(tier_disc),
        'special_discount_pct': float(special_discount_pct),
        'total_discount_pct': float(total_disc_pct),
        'discount_amount': float(discount_amount),
        'subtotal': float(subtotal),
        'paystack_fee': float(paystack_fee),
        'total': float(total),
        'total_kobo': int(total * 100),
        'monthly_rate': float(plan.price_ghs),
    }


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


class PricingCalculatorView(APIView):
    """
    Open endpoint — returns full pricing breakdown given tier, months, schema_name.
    Frontend calls this whenever the user changes months or tier.
    GET/POST: { tier, months, schema_name (optional for special discount lookup) }
    """

    def post(self, request):
        tier = request.data.get('tier', 'starter')
        months = int(request.data.get('months', 1))
        schema_name = request.data.get('schema_name', '').strip()

        try:
            plan = Plan.objects.get(tier=tier, is_active=True)
        except Plan.DoesNotExist:
            return Response({'error': 'Plan not found.'}, status=404)

        special_disc = Decimal('0')
        if schema_name:
            try:
                from tenants.models import Client
                tenant = Client.objects.get(schema_name=schema_name)
                sub = Subscription.objects.filter(tenant=tenant).first()
                if sub:
                    special_disc = Decimal(str(sub.special_discount_pct))
            except Exception:
                pass

        pricing = _calculate_pricing(plan, months, special_disc)
        pricing['plan_name'] = plan.name
        pricing['tier'] = plan.tier
        return Response(pricing)


def _activate_school_from_payment(schema_name, tier, amount_ghs, reference, raw_data,
                                   months=1, tier_disc=0, special_disc=0, paystack_fee=0):
    """Shared logic: activate tenant on verified payment."""
    from tenants.models import Client
    tenant = Client.objects.get(schema_name=schema_name)
    plan = Plan.objects.get(tier=tier)
    months = max(1, int(months))
    sub, _ = Subscription.objects.get_or_create(tenant=tenant, defaults={'plan': plan})
    sub.plan = plan
    sub.status = 'active'
    sub.months_subscribed = months
    sub.tier_discount_pct = tier_disc
    sub.special_discount_pct = special_disc
    sub.paystack_fee_ghs = paystack_fee
    sub.auto_renew = True
    sub.cancelled_at = None
    sub.current_period_start = timezone.now()
    sub.current_period_end = timezone.now() + timedelta(days=30 * months)
    sub.trial_ends_at = None
    sub.save()
    tenant.tier = tier
    tenant.status = 'active'
    tenant.save()
    if not PaymentRecord.objects.filter(paystack_reference=reference).exists():
        PaymentRecord.objects.create(
            tenant=tenant,
            amount_ghs=amount_ghs,
            paystack_reference=reference,
            status='success',
            paid_at=timezone.now(),
            metadata={**raw_data, 'months': months, 'tier_discount_pct': str(tier_disc),
                       'special_discount_pct': str(special_disc)},
        )
    return tenant


def _set_trial(schema_name, tier):
    """Mark a newly registered school as trial (called on registration)."""
    from tenants.models import Client
    try:
        tenant = Client.objects.get(schema_name=schema_name)
        plan = Plan.objects.get(tier=tier)
        sub, _ = Subscription.objects.get_or_create(tenant=tenant, defaults={'plan': plan})
        sub.plan = plan
        sub.status = 'trial'
        sub.trial_ends_at = timezone.now() + timedelta(days=TRIAL_DAYS)
        sub.auto_renew = True
        sub.save()
    except Exception:
        pass


class PaystackInitView(APIView):
    """Initialize a Paystack transaction (auth required — used by logged-in school admins renewing)."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        tenant = getattr(request, 'tenant', None)
        tier = request.data.get('tier', 'starter')
        months = int(request.data.get('months', 1))
        try:
            plan = Plan.objects.get(tier=tier, is_active=True)
        except Plan.DoesNotExist:
            return Response({'error': 'Plan not found.'}, status=404)

        special_disc = Decimal('0')
        if tenant:
            sub = Subscription.objects.filter(tenant=tenant).first()
            if sub:
                special_disc = Decimal(str(sub.special_discount_pct))

        pricing = _calculate_pricing(plan, months, special_disc)
        email = tenant.school_email if tenant else request.user.email

        headers = {
            'Authorization': f'Bearer {settings.PAYSTACK_SECRET_KEY}',
            'Content-Type': 'application/json',
        }
        payload = {
            'email': email,
            'amount': pricing['total_kobo'],
            'currency': 'GHS',
            'metadata': {
                'tenant_schema': tenant.schema_name if tenant else '',
                'tier': tier,
                'months': months,
                'tier_discount_pct': str(pricing['tier_discount_pct']),
                'special_discount_pct': str(pricing['special_discount_pct']),
                'paystack_fee': str(pricing['paystack_fee']),
            },
        }
        resp = requests.post('https://api.paystack.co/transaction/initialize', json=payload, headers=headers)
        if resp.status_code == 200:
            data = resp.json()['data']
            return Response({
                'access_code': data['access_code'],
                'reference': data['reference'],
                'public_key': settings.PAYSTACK_PUBLIC_KEY,
                'pricing': pricing,
            })
        return Response({'error': 'Failed to initialize payment.'}, status=502)


class PaystackInlineInitView(APIView):
    """
    Open endpoint: initialise a Paystack transaction for the Inline popup.
    Called immediately after school registration (no auth token yet).
    Body: { email, tier, schema_name, months }
    """

    def post(self, request):
        email = request.data.get('email', '').strip()
        tier = request.data.get('tier', 'starter')
        schema_name = request.data.get('schema_name', '').strip()
        months = int(request.data.get('months', 1))

        if not email or not schema_name:
            return Response({'error': 'email and schema_name required.'}, status=400)

        try:
            plan = Plan.objects.get(tier=tier, is_active=True)
        except Plan.DoesNotExist:
            return Response({'error': 'Plan not found.'}, status=404)

        # Set trial period regardless
        _set_trial(schema_name, tier)

        if plan.price_ghs == 0:
            return Response({'free': True, 'plan': plan.name})

        # Look up any special discount already set for this tenant
        special_disc = Decimal('0')
        try:
            from tenants.models import Client
            tenant = Client.objects.get(schema_name=schema_name)
            sub = Subscription.objects.filter(tenant=tenant).first()
            if sub:
                special_disc = Decimal(str(sub.special_discount_pct))
        except Exception:
            pass

        pricing = _calculate_pricing(plan, months, special_disc)
        headers = {
            'Authorization': f'Bearer {settings.PAYSTACK_SECRET_KEY}',
            'Content-Type': 'application/json',
        }
        payload = {
            'email': email,
            'amount': pricing['total_kobo'],
            'currency': 'GHS',
            'metadata': {
                'tenant_schema': schema_name,
                'tier': tier,
                'months': months,
                'tier_discount_pct': str(pricing['tier_discount_pct']),
                'special_discount_pct': str(pricing['special_discount_pct']),
                'paystack_fee': str(pricing['paystack_fee']),
            },
        }
        resp = requests.post(
            'https://api.paystack.co/transaction/initialize',
            json=payload,
            headers=headers,
        )
        if resp.status_code == 200:
            data = resp.json()['data']
            return Response({
                'access_code': data['access_code'],
                'reference': data['reference'],
                'amount_kobo': pricing['total_kobo'],
                'public_key': settings.PAYSTACK_PUBLIC_KEY,
                'pricing': pricing,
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
        months = int(meta.get('months', 1))
        tier_disc = meta.get('tier_discount_pct', 0)
        special_disc = meta.get('special_discount_pct', 0)
        paystack_fee = meta.get('paystack_fee', 0)
        amount_ghs = data.get('amount', 0) / 100

        if not schema_name:
            return Response({'error': 'No tenant schema in payment metadata.'}, status=400)

        try:
            tenant = _activate_school_from_payment(
                schema_name, tier, amount_ghs, reference, data,
                months=months, tier_disc=tier_disc,
                special_disc=special_disc, paystack_fee=paystack_fee,
            )
        except Exception as e:
            return Response({'error': f'Activation failed: {e}'}, status=500)

        return Response({
            'status': 'activated',
            'school_name': tenant.school_name,
            'schema': schema_name,
            'tier': tier,
            'months': months,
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
            months = int(meta.get('months', 1))
            tier_disc = meta.get('tier_discount_pct', 0)
            special_disc = meta.get('special_discount_pct', 0)
            paystack_fee = meta.get('paystack_fee', 0)
            amount_ghs = data.get('amount', 0) / 100
            reference = data.get('reference', '')
            try:
                _activate_school_from_payment(
                    schema_name, tier, amount_ghs, reference, data,
                    months=months, tier_disc=tier_disc,
                    special_disc=special_disc, paystack_fee=paystack_fee,
                )
            except Exception:
                pass

        return Response({'status': 'ok'})


class GetSubscriptionView(APIView):
    """Return current subscription details for the logged-in school."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        tenant = getattr(request, 'tenant', None)
        if not tenant:
            return Response({'error': 'No tenant context.'}, status=400)
        try:
            sub = Subscription.objects.get(tenant=tenant)
        except Subscription.DoesNotExist:
            return Response({'subscription': None})
        return Response({
            'subscription': {
                'plan': sub.plan.name,
                'tier': sub.plan.tier,
                'price_ghs': str(sub.plan.price_ghs),
                'status': sub.status,
                'months_subscribed': sub.months_subscribed,
                'tier_discount_pct': float(sub.tier_discount_pct),
                'special_discount_pct': float(sub.special_discount_pct),
                'paystack_fee_ghs': float(sub.paystack_fee_ghs),
                'current_period_start': sub.current_period_start,
                'current_period_end': sub.current_period_end,
                'trial_ends_at': sub.trial_ends_at,
                'auto_renew': sub.auto_renew,
                'cancelled_at': sub.cancelled_at,
            }
        })


class CancelSubscriptionView(APIView):
    """School admin cancels their subscription."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        tenant = getattr(request, 'tenant', None)
        if not tenant:
            return Response({'error': 'No tenant context.'}, status=400)
        try:
            sub = Subscription.objects.get(tenant=tenant)
        except Subscription.DoesNotExist:
            return Response({'error': 'No subscription found.'}, status=404)

        if sub.status == 'cancelled':
            return Response({'error': 'Subscription is already cancelled.'}, status=400)

        sub.status = 'cancelled'
        sub.auto_renew = False
        sub.cancelled_at = timezone.now()
        sub.save()

        return Response({
            'status': 'cancelled',
            'message': 'Subscription cancelled. You can continue using the service until your current period ends.',
            'period_end': sub.current_period_end,
        })


class SetSpecialDiscountView(APIView):
    """Super admin sets a special discount for a specific school."""
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        from tenants.models import Client
        try:
            tenant = Client.objects.get(pk=pk)
        except Client.DoesNotExist:
            return Response({'error': 'School not found.'}, status=404)

        discount_pct = request.data.get('discount_pct')
        if discount_pct is None:
            return Response({'error': 'discount_pct required.'}, status=400)
        try:
            discount_pct = Decimal(str(discount_pct))
            if not (0 <= discount_pct <= 100):
                raise ValueError
        except (ValueError, Exception):
            return Response({'error': 'discount_pct must be 0–100.'}, status=400)

        note = request.data.get('note', '')
        plan_tier = tenant.tier
        try:
            plan = Plan.objects.get(tier=plan_tier)
        except Plan.DoesNotExist:
            plan = Plan.objects.first()

        sub, _ = Subscription.objects.get_or_create(tenant=tenant, defaults={'plan': plan})
        sub.special_discount_pct = discount_pct
        sub.save()

        return Response({
            'status': 'ok',
            'school': tenant.school_name,
            'special_discount_pct': float(discount_pct),
            'note': note,
        })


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
        months = int(request.data.get('months', 1))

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
            metadata={'manual': True, 'note': note, 'recorded_by': str(request.user), 'months': months},
        )

        sub, _ = Subscription.objects.get_or_create(tenant=tenant, defaults={'plan': plan})
        if sub.current_period_end and sub.current_period_end > timezone.now():
            sub.current_period_end += timedelta(days=30 * months)
        else:
            sub.current_period_start = timezone.now()
            sub.current_period_end = timezone.now() + timedelta(days=30 * months)
        sub.plan = plan
        sub.status = 'active'
        sub.months_subscribed = months
        sub.auto_renew = True
        sub.cancelled_at = None
        sub.save()

        if tenant.status != 'active':
            tenant.status = 'active'
            tenant.tier = tier
            tenant.save()

        return Response({'status': 'recorded', 'amount_ghs': amount, 'reference': reference, 'months': months})


class AdminPlansView(APIView):
    """Super-admin: list all plans and update price/name/status."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        plans = Plan.objects.all().order_by('price_ghs')
        data = [
            {
                'id': p.id,
                'name': p.name,
                'tier': p.tier,
                'price_ghs': str(p.price_ghs),
                'features': p.features,
                'is_active': p.is_active,
            }
            for p in plans
        ]
        return Response(data)


class AdminPlanDetailView(APIView):
    """Super-admin: update a single plan's price, name, or active status."""
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        try:
            plan = Plan.objects.get(pk=pk)
        except Plan.DoesNotExist:
            return Response({'error': 'Plan not found.'}, status=404)

        if 'price_ghs' in request.data:
            try:
                price = Decimal(str(request.data['price_ghs']))
                if price < 0:
                    raise ValueError
                plan.price_ghs = price
            except (ValueError, Exception):
                return Response({'error': 'price_ghs must be a non-negative number.'}, status=400)

        if 'name' in request.data:
            name = str(request.data['name']).strip()
            if not name:
                return Response({'error': 'name cannot be empty.'}, status=400)
            plan.name = name

        if 'is_active' in request.data:
            plan.is_active = bool(request.data['is_active'])

        if 'features' in request.data:
            plan.features = request.data['features']

        plan.save()

        return Response({
            'id': plan.id,
            'name': plan.name,
            'tier': plan.tier,
            'price_ghs': str(plan.price_ghs),
            'features': plan.features,
            'is_active': plan.is_active,
        })
