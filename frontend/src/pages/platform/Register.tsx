import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle, School, Mail, Lock, Phone, MapPin, CreditCard,
  Loader2, Star, ArrowRight,
} from 'lucide-react';
import { registerSchool, getPlans, paystackInlineInit, paystackVerify } from '../../api';

const T = '#0096c7';
const DARK = '#012a4a';
const GOLD = '#c8960c';

interface Plan { id: number; name: string; tier: string; price_ghs: string; description: string; features: string[] }

declare global {
  interface Window {
    PaystackPop: {
      setup: (opts: Record<string, unknown>) => { openIframe: () => void };
    };
  }
}

type Stage = 'form' | 'paying' | 'verifying' | 'done';

export default function Register() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);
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

  useEffect(() => {
    getPlans().then(r => setPlans(r.data)).catch(() => {});
    // Preload Paystack inline JS
    if (!scriptLoaded.current) {
      const s = document.createElement('script');
      s.src = 'https://js.paystack.co/v1/inline.js';
      s.async = true;
      document.head.appendChild(s);
      scriptLoaded.current = true;
    }
  }, []);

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

    // If trial / free — skip Paystack
    if (isFree) {
      setResult(regResult);
      setStage('done');
      return;
    }

    // Initialize Paystack inline
    let initData: { access_code?: string; reference?: string; public_key?: string; free?: boolean };
    try {
      const ir = await paystackInlineInit({
        email: form.email,
        tier: form.tier,
        schema_name: regResult.schema,
      });
      initData = ir.data;
    } catch {
      // Paystack init failed — still registered on trial, redirect
      setResult(regResult);
      setStage('done');
      return;
    }

    if (initData.free) {
      setResult(regResult);
      setStage('done');
      return;
    }

    // Open Paystack popup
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
          // Payment made but verify API failed — still show success
          setResult(regResult);
          setStage('done');
        }
      },
      onCancel: () => {
        // School created on trial, user cancelled payment
        setResult(regResult);
        setStage('done');
      },
    });
    handler.openIframe();
  };

  const INPUT_S: React.CSSProperties = {
    width: '100%', padding: '11px 14px', borderRadius: 9,
    border: '1px solid #d1d5db', fontSize: 14, outline: 'none',
    boxSizing: 'border-box',
  };
  const LABEL_S: React.CSSProperties = {
    fontSize: 13, fontWeight: 600, color: '#374151',
    display: 'block', marginBottom: 6,
  };

  // ── DONE ─────────────────────────────────────────────────────────────────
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

  // ── VERIFYING ─────────────────────────────────────────────────────────────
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

  // ── PAYING (waiting for popup) ─────────────────────────────────────────────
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

  // ── FORM ─────────────────────────────────────────────────────────────────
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

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 24 }}>
          {plans.map(p => {
            const sel = form.tier === p.tier;
            return (
              <button
                key={p.tier}
                type="button"
                onClick={() => setForm(f => ({ ...f, tier: p.tier }))}
                style={{
                  border: `2px solid ${sel ? T : '#e5e7eb'}`,
                  borderRadius: 12,
                  padding: '14px 12px',
                  background: sel ? `${T}0d` : '#fff',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.15s',
                  position: 'relative',
                }}
              >
                {p.tier === 'growth' && (
                  <div style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: GOLD, color: '#fff', fontSize: 10, fontWeight: 800, borderRadius: 999, padding: '2px 8px', whiteSpace: 'nowrap' }}>
                    POPULAR
                  </div>
                )}
                <div style={{ fontWeight: 800, color: sel ? T : DARK, fontSize: 14, marginBottom: 2 }}>{p.name}</div>
                <div style={{ fontWeight: 700, color: sel ? T : '#6b7280', fontSize: 13 }}>
                  GHS {p.price_ghs}<span style={{ fontSize: 10, fontWeight: 500 }}>/mo</span>
                </div>
              </button>
            );
          })}
        </div>

        {selectedPlan && (
          <div style={{ background: '#fff', borderRadius: 12, padding: '1rem 1.25rem', marginBottom: 20, border: `1px solid ${T}30`, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {selectedPlan.features.map(f => (
              <span key={f} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#374151' }}>
                <Star style={{ width: 11, height: 11, color: GOLD, flexShrink: 0 }} />{f}
              </span>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ background: '#fff', borderRadius: 16, padding: '2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 16 }}>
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

          <div style={{ background: '#f8fafc', borderRadius: 10, padding: '12px 14px', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span style={{ color: '#6b7280' }}>Selected plan</span>
              <span style={{ fontWeight: 700, color: DARK }}>{selectedPlan?.name || '—'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginTop: 4 }}>
              <span style={{ color: '#6b7280' }}>Monthly charge</span>
              <span style={{ fontWeight: 800, color: T }}>
                {isFree ? 'Free trial' : `GHS ${selectedPlan?.price_ghs}/mo`}
              </span>
            </div>
            {!isFree && (
              <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 6, marginBottom: 0 }}>
                You will be prompted to pay via Paystack after creating your account. 14-day trial starts immediately.
              </p>
            )}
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
            {isFree ? 'Create School Account →' : 'Register & Pay with Paystack →'}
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
