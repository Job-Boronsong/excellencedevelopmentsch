import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, School, Mail, Lock, Phone, MapPin } from 'lucide-react';
import { registerSchool, getPlans } from '../../api';

const T = '#0d9488';
const DARK = '#0f2020';

interface Plan { id: number; name: string; tier: string; price_ghs: string; features: string[] }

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
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [result, setResult] = useState<{ subdomain: string; school_name: string } | null>(null);

  useEffect(() => {
    getPlans().then(r => setPlans(r.data)).catch(() => {});
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setMsg('');
    try {
      const r = await registerSchool(form);
      localStorage.setItem('school_access_token', r.data.access);
      setResult({ subdomain: r.data.subdomain, school_name: r.data.school_name });
      setStatus('success');
    } catch (err: unknown) {
      setStatus('error');
      const axErr = err as { response?: { data?: Record<string, string> } };
      const d = axErr.response?.data;
      setMsg(d ? Object.values(d).flat().join(' ') : 'Registration failed. Please try again.');
    }
  };

  const INPUT = { width: '100%', padding: '11px 14px', borderRadius: 9, border: '1px solid #d1d5db', fontSize: 14, outline: 'none', boxSizing: 'border-box' as const };
  const LABEL = { fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 };

  if (status === 'success' && result) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f9fafb', padding: '2rem' }}>
        <div style={{ background: '#fff', borderRadius: 16, padding: '3rem', maxWidth: 520, width: '100%', textAlign: 'center', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}>
          <CheckCircle style={{ width: 56, height: 56, color: T, margin: '0 auto 1.5rem' }} />
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: DARK, marginBottom: 12 }}>School Registered!</h2>
          <p style={{ color: '#6b7280', marginBottom: 24 }}>
            <strong style={{ color: DARK }}>{result.school_name}</strong> is now live. Your school is on a 14-day free trial.
          </p>
          <div style={{ background: '#f0fdfa', border: `1px solid rgba(13,148,136,0.3)`, borderRadius: 10, padding: '1rem', marginBottom: 24 }}>
            <p style={{ fontSize: 13, color: '#0f766e', fontWeight: 600, marginBottom: 4 }}>Your school URL:</p>
            <p style={{ fontWeight: 800, color: DARK, fontSize: '1rem' }}>{result.subdomain}</p>
          </div>
          <button
            onClick={() => navigate(`/?school=torrentialacademy`)}
            style={{ backgroundColor: T, color: '#fff', padding: '12px 28px', borderRadius: 9, fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer', width: '100%' }}
          >
            Go to School Admin →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <header style={{ backgroundColor: DARK, padding: '0 2rem', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <img src="/logo.png" alt="" style={{ width: 32, height: 32, borderRadius: 7, objectFit: 'contain' }} />
          <span style={{ color: '#fff', fontWeight: 800, fontSize: 15 }}>Torrential EduBase</span>
        </Link>
        <Link to="/pricing" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, textDecoration: 'none' }}>View Plans</Link>
      </header>

      <div style={{ maxWidth: 560, margin: '3rem auto', padding: '0 1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 900, color: DARK, marginBottom: 8 }}>Register Your School</h1>
          <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>14-day free trial · No credit card required</p>
        </div>

        <form onSubmit={handleSubmit} style={{ background: '#fff', borderRadius: 16, padding: '2rem', boxShadow: '0 4px 16px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <label style={LABEL}><School style={{ width: 14, height: 14, display: 'inline', marginRight: 5 }} />School Name *</label>
            <input name="school_name" required value={form.school_name} onChange={handleChange} placeholder="e.g. Bright Stars Academy" style={INPUT} />
          </div>
          <div>
            <label style={LABEL}><Mail style={{ width: 14, height: 14, display: 'inline', marginRight: 5 }} />School Email *</label>
            <input name="email" type="email" required value={form.email} onChange={handleChange} placeholder="info@yourschool.com" style={INPUT} />
          </div>
          <div>
            <label style={LABEL}><Lock style={{ width: 14, height: 14, display: 'inline', marginRight: 5 }} />Admin Password *</label>
            <input name="password" type="password" required value={form.password} onChange={handleChange} placeholder="Choose a secure password" style={INPUT} />
          </div>
          <div>
            <label style={LABEL}><Phone style={{ width: 14, height: 14, display: 'inline', marginRight: 5 }} />Phone Number</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="0244 000 000" style={INPUT} />
          </div>
          <div>
            <label style={LABEL}><MapPin style={{ width: 14, height: 14, display: 'inline', marginRight: 5 }} />Address</label>
            <input name="address" value={form.address} onChange={handleChange} placeholder="Town, Region, Ghana" style={INPUT} />
          </div>
          <div>
            <label style={LABEL}>Plan</label>
            <select name="tier" value={form.tier} onChange={handleChange} style={INPUT}>
              {plans.map(p => (
                <option key={p.tier} value={p.tier}>{p.name} — GHS {p.price_ghs}/month</option>
              ))}
            </select>
          </div>

          {msg && <p style={{ color: status === 'error' ? '#dc2626' : T, fontSize: 13, fontWeight: 500 }}>{msg}</p>}

          <button
            type="submit"
            disabled={status === 'loading'}
            style={{ backgroundColor: T, color: '#fff', padding: '13px 0', borderRadius: 9, fontWeight: 800, fontSize: 15, border: 'none', cursor: status === 'loading' ? 'not-allowed' : 'pointer', opacity: status === 'loading' ? 0.7 : 1 }}
          >
            {status === 'loading' ? 'Creating your school…' : 'Create School Account →'}
          </button>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
            Already registered? <Link to="/school-admin/login" style={{ color: T, fontWeight: 600 }}>Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
