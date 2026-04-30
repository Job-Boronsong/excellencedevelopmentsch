import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { getPlatformSchoolDetail, suspendSchool, activateSchool } from '../../api';

const T = '#0d9488';
const DARK = '#0f2020';

interface SchoolDetail {
  id: number;
  school_name: string;
  email: string;
  phone: string;
  address: string;
  tier: string;
  status: string;
  domain: string;
  created_at: string;
  payments: Array<{ amount: number; status: string; paid_at: string }>;
}

const STATUS_COLOR: Record<string, string> = { active: '#10b981', trial: '#f59e0b', suspended: '#ef4444' };
const TIER_COLOR: Record<string, string> = { starter: '#6b7280', growth: T, pro: '#6366f1' };

export default function SchoolDetail() {
  const { id } = useParams<{ id: string }>();
  const [school, setSchool] = useState<SchoolDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actMsg, setActMsg] = useState('');

  const load = () => {
    if (!id) return;
    getPlatformSchoolDetail(Number(id))
      .then(r => { setSchool(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleSuspend = async () => {
    if (!school) return;
    await suspendSchool(school.id);
    setActMsg(`${school.school_name} suspended.`);
    load();
  };

  const handleActivate = async () => {
    if (!school) return;
    await activateSchool(school.id);
    setActMsg(`${school.school_name} activated.`);
    load();
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /></div>;
  if (!school) return <div style={{ color: '#dc2626' }}>School not found.</div>;

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/superadmin/schools" style={{ color: '#9ca3af', fontSize: 13, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 12 }}>
          <ArrowLeft style={{ width: 14, height: 14 }} />Back to Schools
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: DARK }}>{school.school_name}</h1>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#fff', backgroundColor: STATUS_COLOR[school.status] || '#9ca3af', borderRadius: 999, padding: '4px 12px' }}>{school.status.toUpperCase()}</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: TIER_COLOR[school.tier] || '#333', background: '#f3f4f6', borderRadius: 999, padding: '4px 12px' }}>{school.tier.toUpperCase()}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        {/* Info Card */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
          <h2 style={{ fontWeight: 700, color: DARK, fontSize: '0.95rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b7280' }}>School Info</h2>
          {[
            ['Email', school.email],
            ['Phone', school.phone || '—'],
            ['Address', school.address || '—'],
            ['Domain', school.domain],
            ['Registered', new Date(school.created_at).toLocaleDateString()],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f4f6', padding: '8px 0', fontSize: 14 }}>
              <span style={{ color: '#9ca3af', fontWeight: 500 }}>{k}</span>
              <span style={{ color: DARK, fontWeight: 600, textAlign: 'right', maxWidth: '60%', wordBreak: 'break-all' }}>{v}</span>
            </div>
          ))}
        </div>

        {/* Actions Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <h2 style={{ fontWeight: 700, color: '#6b7280', fontSize: '0.85rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</h2>
            {actMsg && <p style={{ color: T, fontSize: 13, marginBottom: 12, fontWeight: 600 }}>{actMsg}</p>}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {school.status !== 'active' && (
                <button onClick={handleActivate} style={{ display: 'flex', alignItems: 'center', gap: 6, backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                  <CheckCircle style={{ width: 15, height: 15 }} />Activate
                </button>
              )}
              {school.status !== 'suspended' && (
                <button onClick={handleSuspend} style={{ display: 'flex', alignItems: 'center', gap: 6, backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                  <XCircle style={{ width: 15, height: 15 }} />Suspend
                </button>
              )}
            </div>
          </div>

          {/* Payments */}
          <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', flex: 1 }}>
            <h2 style={{ fontWeight: 700, color: '#6b7280', fontSize: '0.85rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Payment History</h2>
            {school.payments.length === 0 ? (
              <p style={{ color: '#9ca3af', fontSize: 13 }}>No payments recorded.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {school.payments.map((p, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
                    <span style={{ color: '#374151', fontWeight: 600 }}>GHS {p.amount.toFixed(2)}</span>
                    <span style={{ color: '#10b981', fontWeight: 600 }}>{p.status}</span>
                    <span style={{ color: '#9ca3af' }}>{new Date(p.paid_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
