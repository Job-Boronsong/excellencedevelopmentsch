import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { getPlans } from '../../api';

const T = '#0d9488';
const DARK = '#0f2020';

interface Plan {
  id: number;
  name: string;
  tier: string;
  price_ghs: string;
  description: string;
  features: string[];
}

export default function Pricing() {
  const [plans, setPlans] = useState<Plan[]>([]);

  useEffect(() => {
    getPlans().then(r => setPlans(r.data)).catch(() => {});
  }, []);

  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif', minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <header style={{ backgroundColor: DARK, padding: '0 2rem', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <img src="/logo.png" alt="" style={{ width: 32, height: 32, borderRadius: 7, objectFit: 'contain' }} />
          <span style={{ color: '#fff', fontWeight: 800, fontSize: 15 }}>Torrential EduBase</span>
        </Link>
        <Link to="/register" style={{ backgroundColor: T, color: '#fff', padding: '8px 20px', borderRadius: 8, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>Register</Link>
      </header>

      <section style={{ background: `linear-gradient(135deg, ${DARK}, #0a1a1a)`, padding: '5rem 2rem 4rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, color: '#fff', marginBottom: 12 }}>Simple Pricing</h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.05rem' }}>Monthly subscriptions in Ghanaian Cedis. No hidden fees.</p>
      </section>

      <section style={{ padding: '4rem 2rem' }}>
        <div style={{ maxWidth: 1050, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          {plans.map((p, i) => (
            <div key={p.id} style={{ background: '#fff', borderRadius: 16, border: i === 1 ? `2px solid ${T}` : '1px solid #e5e7eb', padding: '2rem', boxShadow: i === 1 ? '0 8px 32px rgba(13,148,136,0.12)' : '0 1px 3px rgba(0,0,0,0.06)', position: 'relative' }}>
              {i === 1 && <div style={{ position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)', backgroundColor: T, color: '#fff', fontSize: 11, fontWeight: 800, padding: '4px 16px', borderRadius: 999 }}>MOST POPULAR</div>}
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: DARK, marginBottom: 4 }}>{p.name}</h3>
              <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: 16 }}>{p.description}</p>
              <div style={{ marginBottom: 20 }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 900, color: T }}>GHS {p.price_ghs}</span>
                <span style={{ color: '#9ca3af', fontSize: 14 }}>/month</span>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(p.features || []).map((f: string) => (
                  <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', color: '#374151' }}>
                    <CheckCircle style={{ width: 16, height: 16, color: T, flexShrink: 0 }} />{f}
                  </li>
                ))}
              </ul>
              <Link to={`/register?tier=${p.tier}`} style={{ display: 'block', textAlign: 'center', backgroundColor: i === 1 ? T : 'transparent', color: i === 1 ? '#fff' : T, border: `2px solid ${T}`, borderRadius: 9, padding: '12px 0', fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
