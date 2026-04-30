import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, TrendingUp, CreditCard, Shield } from 'lucide-react';
import { getPlatformSchoolDetail, suspendSchool, activateSchool, changeSchoolTier } from '../../api';

const T = '#0096c7';
const DARK = '#012a4a';
const GOLD = '#c8960c';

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

const STATUS_COLOR: Record<string, string> = { active: '#10b981', trial: '#f59e0b', suspended: '#ef4444', cancelled: '#9ca3af' };
const STATUS_BG: Record<string, string> = { active: '#d1fae5', trial: '#fef3c7', suspended: '#fee2e2', cancelled: '#f3f4f6' };
const TIER_COLOR: Record<string, string> = { starter: '#6b7280', growth: T, pro: '#7c3aed' };
const TIER_BG: Record<string, string> = { starter: '#f3f4f6', growth: '#e0f4fc', pro: '#ede9fe' };

export default function SchoolDetail() {
  const { id } = useParams<{ id: string }>();
  const [school, setSchool] = useState<SchoolDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [msgErr, setMsgErr] = useState(false);
  const [tierPending, setTierPending] = useState(false);
  const [actionPending, setActionPending] = useState(false);

  const load = () => {
    if (!id) return;
    setLoading(true);
    getPlatformSchoolDetail(Number(id))
      .then(r => { setSchool(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const flash = (text: string, err = false) => {
    setMsg(text); setMsgErr(err);
    setTimeout(() => setMsg(''), 4000);
  };

  const handleSuspend = async () => {
    if (!school || actionPending) return;
    setActionPending(true);
    try { await suspendSchool(school.id); flash(`${school.school_name} suspended.`); load(); }
    catch { flash('Action failed.', true); }
    finally { setActionPending(false); }
  };

  const handleActivate = async () => {
    if (!school || actionPending) return;
    setActionPending(true);
    try { await activateSchool(school.id); flash(`${school.school_name} activated.`); load(); }
    catch { flash('Action failed.', true); }
    finally { setActionPending(false); }
  };

  const handleTierChange = async (newTier: string) => {
    if (!school || tierPending || newTier === school.tier) return;
    setTierPending(true);
    try {
      await changeSchoolTier(school.id, newTier);
      flash(`${school.school_name} moved to ${newTier} tier.`);
      load();
    } catch { flash('Tier change failed.', true); }
    finally { setTierPending(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );
  if (!school) return <div style={{ color: '#dc2626', padding: '2rem' }}>School not found.</div>;

  const totalPaid = school.payments.filter(p => p.status === 'success').reduce((s, p) => s + p.amount, 0);

  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Link to="/superadmin/schools" style={{ color: '#9ca3af', fontSize: 13, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5, marginBottom: 16 }}>
        <ArrowLeft style={{ width: 14, height: 14 }} />Back to Schools
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        <div style={{ width: 52, height: 52, borderRadius: 13, backgroundColor: DARK, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ color: '#fff', fontWeight: 900, fontSize: 20 }}>{school.school_name[0]}</span>
        </div>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: DARK, marginBottom: 5 }}>{school.school_name}</h1>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: STATUS_COLOR[school.status] || '#9ca3af', backgroundColor: STATUS_BG[school.status] || '#f3f4f6', borderRadius: 999, padding: '4px 12px' }}>
              {school.status.toUpperCase()}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: TIER_COLOR[school.tier] || '#333', background: TIER_BG[school.tier] || '#f3f4f6', borderRadius: 999, padding: '4px 12px' }}>
              {school.tier.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {msg && (
        <div style={{ background: msgErr ? '#fee2e2' : '#d1fae5', color: msgErr ? '#991b1b' : '#065f46', borderRadius: 9, padding: '10px 16px', marginBottom: 18, fontSize: 13, fontWeight: 600 }}>
          {msg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
          <h2 style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b7280' }}>School Info</h2>
          {[
            ['Email', school.email],
            ['Phone', school.phone || '—'],
            ['Address', school.address || '—'],
            ['Domain', school.domain],
            ['Registered', new Date(school.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f4f6', padding: '9px 0', fontSize: 14 }}>
              <span style={{ color: '#9ca3af', fontWeight: 500 }}>{k}</span>
              <span style={{ color: DARK, fontWeight: 600, textAlign: 'right', maxWidth: '60%', wordBreak: 'break-all' }}>{v}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
              <TrendingUp style={{ width: 16, height: 16, color: GOLD }} />
              <h2 style={{ fontWeight: 700, color: '#6b7280', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Subscription Tier</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              {(['starter', 'growth', 'pro'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => handleTierChange(t)}
                  disabled={tierPending}
                  style={{
                    padding: '10px 6px', borderRadius: 9,
                    border: `2px solid ${school.tier === t ? TIER_COLOR[t] : '#e5e7eb'}`,
                    background: school.tier === t ? TIER_BG[t] : '#fff',
                    cursor: tierPending ? 'not-allowed' : 'pointer',
                    textAlign: 'center', opacity: tierPending ? 0.6 : 1, transition: 'all 0.15s',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 800, color: school.tier === t ? TIER_COLOR[t] : '#6b7280', textTransform: 'uppercase' }}>{t}</div>
                </button>
              ))}
            </div>
            <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 10 }}>Click a tier to change this school's subscription.</p>
          </div>

          <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
              <Shield style={{ width: 16, height: 16, color: '#6b7280' }} />
              <h2 style={{ fontWeight: 700, color: '#6b7280', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Account Status</h2>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {school.status !== 'active' && (
                <button onClick={handleActivate} disabled={actionPending} style={{ display: 'flex', alignItems: 'center', gap: 6, backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: actionPending ? 'not-allowed' : 'pointer', opacity: actionPending ? 0.6 : 1 }}>
                  <CheckCircle style={{ width: 15, height: 15 }} />Activate
                </button>
              )}
              {school.status !== 'suspended' && (
                <button onClick={handleSuspend} disabled={actionPending} style={{ display: 'flex', alignItems: 'center', gap: 6, backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: actionPending ? 'not-allowed' : 'pointer', opacity: actionPending ? 0.6 : 1 }}>
                  <XCircle style={{ width: 15, height: 15 }} />Suspend
                </button>
              )}
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
              <CreditCard style={{ width: 16, height: 16, color: T }} />
              <h2 style={{ fontWeight: 700, color: '#6b7280', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Payment History</h2>
            </div>
            {school.payments.length === 0 ? (
              <p style={{ color: '#9ca3af', fontSize: 13 }}>No payments recorded.</p>
            ) : (
              <>
                <div style={{ fontSize: '1.4rem', fontWeight: 900, color: DARK, marginBottom: 12 }}>
                  GHS {totalPaid.toFixed(2)} <span style={{ fontSize: 13, fontWeight: 500, color: '#9ca3af' }}>total paid</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {school.payments.slice(0, 5).map((p, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '7px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <span style={{ color: '#374151', fontWeight: 600 }}>GHS {p.amount.toFixed(2)}</span>
                      <span style={{ color: p.status === 'success' ? '#10b981' : '#9ca3af', fontWeight: 700, textTransform: 'capitalize' }}>{p.status}</span>
                      <span style={{ color: '#9ca3af' }}>{new Date(p.paid_at).toLocaleDateString('en-GB')}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
