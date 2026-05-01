import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle, School, Mail, Lock, Phone, MapPin, CreditCard,
  Loader2, ArrowRight, Info, Tag, Calendar,
} from 'lucide-react';
import { registerSchool, getPlans, getPricing, paystackInlineInit, paystackVerify } from '../../api';

const T = '#0096c7';
const DARK = '#012a4a';
const GOLD = '#c8960c';

interface Plan { id: number; name: string; tier: string; price_ghs: string; description: string; features: string[] }
interface Pricing {
  months: number;
  base_amount: number;
  tier_discount_pct: number;
  special_discount_pct: number;
  total_discount_pct: number;
  discount_amount: number;
  subtotal: number;
  paystack_fee: number;
  total: number;
  total_kobo: number;
  monthly_rate: number;
  plan_name?: string;
}

declare global {
  interface Window {
    PaystackPop: {
      setup: (opts: Record<string, unknown>) => { openIframe: () => void };
    };
  }
}

type Stage = 'form' | 'paying' | 'verifying' | 'done';

const fmt = (n: number) => n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export default function Register() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [months, setMonths] = useState(1);
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [pricingLoading, setPricingLoading] = useState(false);
  const [form, setForm] = useState({
    school_name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    tier: params.get('tier') || 'starter',
  });
  const [stage, setStage] = useState<Stage>('form');
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ subdomain: string; school_name: string; schema: string; access: string } | null>(null);
  const [payRef, setPayRef] = useState('');
  const scriptLoaded = useRef(false);
  const pricingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    getPlans().then(r => setPlans(r.data)).catch(() => {});
    if (!scriptLoaded.current) {
      const s = document.createElement('script');
      s.src = 'https://js.paystack.co/v1/inline.js';
      s.async = true;
      document.head.appendChild(s);
      scriptLoaded.current = true;
    }
  }, []);

  useEffect(() => {
    if (!form.tier) return;
    if (pricingTimer.current) clearTimeout(pricingTimer.current);
    pricingTimer.current = setTimeout(async () => {
      setPricingLoading(true);
      try {
        const r = await getPricing({ tier: form.tier, months });
        setPricing(r.data);
      } catch {
        setPricing(null);
      } finally {
        setPricingLoading(false);
      }
    }, 200);
  }, [form.tier, months]);

  const selectedPlan = plans.find(p => p.tier === form.tier);
  const isFree = selectedPlan ? parseFloat(selectedPlan.price_ghs) === 0 : false;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStage('paying');

    let regResult: { subdomain: string; school_name: string; schema: string; access: string };
    try {
      const r = await registerSchool(form);
      regResult = r.data;
      localStorage.setItem('school_access_token', r.data.access);
      localStorage.setItem('school_schema', r.data.schema);
    } catch (err: unknown) {
      setStage('form');
      const axErr = err as { response?: { data?: Record<string, string | string[]> } };
      const d = axErr.response?.data;
      setError(d ? Object.values(d).flat().join(' ') : 'Registration failed. Please try again.');
      return;
    }

    if (isFree) {
      setResult(regResult);
      setStage('done');
      return;
    }

    let initData: { access_code?: string; reference?: string; public_key?: string; free?: boolean; pricing?: Pricing };
    try {
      const ir = await paystackInlineInit({
        email: form.email,
        tier: form.tier,
        schema_name: regResult.schema,
        months,
      });
      initData = ir.data;
    } catch {
      setResult(regResult);
      setStage('done');
      return;
    }

    if (initData.free) {
      setResult(regResult);
      setStage('done');
      return;
    }

    const { access_code, reference, public_key } = initData;
    setPayRef(reference || '');

    const handler = window.PaystackPop.setup({
      key: public_key || import.meta.env.VITE_PAYSTACK_PUBLIC_KEY,
      access_code,
      email: form.email,
      ref: reference,
      currency: 'GHS',
      onSuccess: async (transaction: { reference: string }) => {
        setStage('verifying');
        try {
          const vr = await paystackVerify(transaction.reference || reference || '');
          setResult({ ...regResult, ...vr.data });
          setStage('done');
        } catch {
          setResult(regResult);
          setStage('done');
        }
      },
      onCancel: () => {
        setResult(regResult);
        setStage('done');
      },
    });
    handler.openIframe();
  };

  const INPUT_S: React.CSSProperties = {
    width: '100%', padding: '11px 14px', borderRadius: 9,
    border: '1px solid #d1d5db', fontSize: 14, outline: 'none',
    boxSizing: 'border-box', background: '#fff',
  };
  const LABEL_S: React.CSSProperties = {
    fontSize: 13, fontWeight: 600, color: '#374151',
    display: 'block', marginBottom: 6,
  };

  if (stage === 'done' && result) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${DARK} 0%, #0a4060 100%)`, padding: '2rem' }}>
        <div style={{ background: '#fff', borderRadius: 20, padding: '3rem 2.5rem', maxWidth: 520, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
          <CheckCircle style={{ width: 60, height: 60, color: '#10b981', margin: '0 auto 1.5rem' }} />
          <h2 style={{ fontSize: '1.7rem', fontWeight: 900, color: DARK, marginBottom: 8 }}>
            {result.school_name} is Live!
          </h2>
          <p style={{ color: '#6b7280', marginBottom: 28, fontSize: 15 }}>
            Your school has been registered and is ready to use.
          </p>
          <div style={{ background: '#f0fdfa', border: '1px solid #a7f3d0', borderRadius: 12, padding: '1.25rem', marginBottom: 28, textAlign: 'left' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#065f46', textTransform: 'uppercase', marginBottom: 6 }}>Your school admin login</div>
            <div style={{ fontWeight: 700, color: DARK, fontSize: 14, marginBottom: 4 }}>{form.email}</div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>School URL: <strong>{result.subdomain}</strong></div>
          </div>
          <button
            onClick={() => navigate('/school-admin/login')}
            style={{ backgroundColor: T, color: '#fff', padding: '14px 0', borderRadius: 10, fontWeight: 800, fontSize: 15, border: 'none', cursor: 'pointer', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            Go to School Admin <ArrowRight style={{ width: 17, height: 17 }} />
          </button>
        </div>
      </div>
    );
  }

  if (stage === 'verifying') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${DARK}, #0a4060)` }}>
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <Loader2 style={{ width: 48, height: 48, margin: '0 auto 1rem', animation: 'spin 0.8s linear infinite', opacity: 0.8 }} />
          <p style={{ fontSize: 16, fontWeight: 600 }}>Confirming your payment…</p>
          <p style={{ fontSize: 13, opacity: 0.6, marginTop: 8 }}>Ref: {payRef}</p>
        </div>
      </div>
    );
  }

  if (stage === 'paying') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${DARK}, #0a4060)` }}>
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <Loader2 style={{ width: 48, height: 48, margin: '0 auto 1rem', animation: 'spin 0.8s linear infinite', opacity: 0.8 }} />
          <p style={{ fontSize: 16, fontWeight: 600 }}>
            {isFree ? 'Setting up your school…' : 'Opening secure payment…'}
          </p>
          <p style={{ fontSize: 13, opacity: 0.6, marginTop: 8 }}>Please wait, do not close this tab.</p>
        </div>
      </div>
    );
  }

  const tierDisc = pricing?.tier_discount_pct ?? 0;
  const specialDisc = pricing?.special_discount_pct ?? 0;
  const hasDiscount = (tierDisc + specialDisc) > 0;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <header style={{ backgroundColor: DARK, padding: '0 2rem', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <img src="/logo.png" alt="" style={{ width: 32, height: 32, borderRadius: 7, objectFit: 'contain' }} />
          <span style={{ color: '#fff', fontWeight: 800, fontSize: 15 }}>Torrential EduBase</span>
        </Link>
        <Link to="/pricing" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, textDecoration: 'none' }}>View Plans</Link>
      </header>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '3rem 1rem 4rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, color: DARK, marginBottom: 8 }}>Register Your School</h1>
          <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>14-day free trial · Cancel anytime</p>
        </div>

        <form onSubmit={handleSubmit} style={{ background: '#fff', borderRadius: 16, padding: '2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* ── Plan Dropdown ── */}
          <div>
            <label style={LABEL_S}><Tag style={{ width: 13, height: 13, display: 'inline', marginRight: 4 }} />Subscription Plan *</label>
            <select
              name="tier"
              value={form.tier}
              onChange={handleChange}
              style={{ ...INPUT_S, appearance: 'none', cursor: 'pointer' }}
              required
            >
              {plans.length === 0 && <option value="">Loading plans…</option>}
              {plans.map(p => (
                <option key={p.tier} value={p.tier}>
                  {p.name} — GHS {parseFloat(p.price_ghs) === 0 ? 'Free' : `${p.price_ghs}/mo`}
                  {p.tier === 'growth' ? ' ★ Popular' : ''}
                </option>
              ))}
            </select>
            {selectedPlan?.description && (
              <p style={{ fontSize: 12, color: '#6b7280', marginTop: 5, marginBottom: 0 }}>{selectedPlan.description}</p>
            )}
          </div>

          {/* ── Months Selector ── */}
          {!isFree && (
            <div>
              <label style={LABEL_S}>
                <Calendar style={{ width: 13, height: 13, display: 'inline', marginRight: 4 }} />
                Subscription Duration
                {tierDisc > 0 && (
                  <span style={{ marginLeft: 8, background: `${GOLD}22`, color: GOLD, fontSize: 11, fontWeight: 700, borderRadius: 999, padding: '2px 8px' }}>
                    {tierDisc}% OFF applied
                  </span>
                )}
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input
                  type="range"
                  min={1} max={12} step={1}
                  value={months}
                  onChange={e => setMonths(parseInt(e.target.value))}
                  style={{ flex: 1, accentColor: T, cursor: 'pointer' }}
                />
                <div style={{ minWidth: 80, textAlign: 'center', background: `${T}10`, border: `1px solid ${T}40`, borderRadius: 8, padding: '6px 12px', fontWeight: 700, color: T, fontSize: 14 }}>
                  {months} mo{months > 1 ? '' : ''}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
                <span>1 month</span>
                <span style={{ color: '#6b7280' }}>
                  4–6 months: <strong style={{ color: GOLD }}>5% off</strong> &nbsp;·&nbsp; 7–12 months: <strong style={{ color: GOLD }}>10% off</strong>
                </span>
                <span>12 months</span>
              </div>
            </div>
          )}

          {/* ── School Info ── */}
          <div>
            <label style={LABEL_S}><School style={{ width: 13, height: 13, display: 'inline', marginRight: 4 }} />School Name *</label>
            <input name="school_name" required value={form.school_name} onChange={handleChange} placeholder="e.g. Bright Stars Academy" style={INPUT_S} />
          </div>
          <div>
            <label style={LABEL_S}><Mail style={{ width: 13, height: 13, display: 'inline', marginRight: 4 }} />School Email *</label>
            <input name="email" type="email" required value={form.email} onChange={handleChange} placeholder="info@yourschool.com" style={INPUT_S} />
          </div>
          <div>
            <label style={LABEL_S}><Lock style={{ width: 13, height: 13, display: 'inline', marginRight: 4 }} />Admin Password *</label>
            <input name="password" type="password" required minLength={8} value={form.password} onChange={handleChange} placeholder="Min. 8 characters" style={INPUT_S} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={LABEL_S}><Phone style={{ width: 13, height: 13, display: 'inline', marginRight: 4 }} />Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="0244 000 000" style={INPUT_S} />
            </div>
            <div>
              <label style={LABEL_S}><MapPin style={{ width: 13, height: 13, display: 'inline', marginRight: 4 }} />Address</label>
              <input name="address" value={form.address} onChange={handleChange} placeholder="Town, Region" style={INPUT_S} />
            </div>
          </div>

          {error && (
            <div style={{ background: '#fee2e2', color: '#991b1b', borderRadius: 9, padding: '10px 14px', fontSize: 13, fontWeight: 500 }}>
              {error}
            </div>
          )}

          {/* ── Pricing Summary ── */}
          <div style={{ background: '#f8fafc', borderRadius: 12, padding: '14px 16px', border: `1px solid ${isFree ? '#e5e7eb' : T + '30'}` }}>
            {isFree ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: '#6b7280' }}>Plan</span>
                <span style={{ fontWeight: 800, color: '#10b981' }}>Free Trial</span>
              </div>
            ) : pricingLoading ? (
              <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13, padding: '8px 0' }}>
                <Loader2 style={{ width: 14, height: 14, display: 'inline', marginRight: 6, animation: 'spin 0.8s linear infinite' }} />
                Calculating…
              </div>
            ) : pricing ? (
              <>
                <div style={{ fontWeight: 700, color: DARK, fontSize: 13, marginBottom: 10, borderBottom: '1px solid #e5e7eb', paddingBottom: 8 }}>
                  Payment Breakdown
                </div>
                <Row label="Base amount" value={`GHS ${fmt(pricing.base_amount)}`} sub={`${pricing.months} mo × GHS ${fmt(pricing.monthly_rate)}`} />
                {hasDiscount && (
                  <>
                    {tierDisc > 0 && <Row label={`Bulk discount (${tierDisc}%)`} value={`− GHS ${fmt(pricing.base_amount * tierDisc / 100)}`} gold />}
                    {specialDisc > 0 && <Row label={`Special discount (${specialDisc}%)`} value={`− GHS ${fmt(pricing.base_amount * specialDisc / 100)}`} gold />}
                  </>
                )}
                {hasDiscount && <Row label="Subtotal after discount" value={`GHS ${fmt(pricing.subtotal)}`} bold />}
                <Row
                  label={
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      Paystack processing fee (1.5%)
                      <Info style={{ width: 11, height: 11, color: '#9ca3af' }} title="Paystack charges 1.5% for local card transactions in Ghana" />
                    </span>
                  }
                  value={`+ GHS ${fmt(pricing.paystack_fee)}`}
                  muted
                />
                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 10, marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 800, color: DARK, fontSize: 14 }}>Total charged</span>
                  <span style={{ fontWeight: 900, color: T, fontSize: 18 }}>GHS {fmt(pricing.total)}</span>
                </div>
              </>
            ) : null}

            <div style={{ marginTop: 10, padding: '8px 10px', background: `${T}0d`, borderRadius: 8, fontSize: 11, color: '#374151', display: 'flex', gap: 6, alignItems: 'flex-start' }}>
              <Info style={{ width: 12, height: 12, color: T, flexShrink: 0, marginTop: 1 }} />
              <span>
                {isFree
                  ? 'Free starter plan — no payment needed. Upgrade anytime.'
                  : `14-day trial starts now. After your trial, your subscription covers ${months} month${months > 1 ? 's' : ''} from the payment date. Auto-renews unless cancelled.`}
              </span>
            </div>
          </div>

          <button
            type="submit"
            style={{
              background: `linear-gradient(135deg, ${T}, #005f85)`,
              color: '#fff', padding: '14px 0', borderRadius: 10,
              fontWeight: 800, fontSize: 15, border: 'none',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <CreditCard style={{ width: 17, height: 17 }} />
            {isFree ? 'Create School Account →' : `Register & Pay GHS ${pricing ? fmt(pricing.total) : '…'} →`}
          </button>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#6b7280', margin: 0 }}>
            Already registered? <Link to="/school-admin/login" style={{ color: T, fontWeight: 600 }}>Sign in</Link>
          </p>
        </form>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function Row({
  label, value, sub, bold, gold, muted,
}: {
  label: React.ReactNode;
  value: string;
  sub?: string;
  bold?: boolean;
  gold?: boolean;
  muted?: boolean;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6, fontSize: 13 }}>
      <span style={{ color: muted ? '#9ca3af' : '#374151' }}>{label}{sub && <span style={{ display: 'block', fontSize: 11, color: '#9ca3af' }}>{sub}</span>}</span>
      <span style={{ fontWeight: bold ? 700 : 500, color: gold ? GOLD : muted ? '#9ca3af' : '#1f2937', marginLeft: 8 }}>{value}</span>
    </div>
  );
}
