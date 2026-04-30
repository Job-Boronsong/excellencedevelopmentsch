import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { School, TrendingUp, Users, AlertCircle } from 'lucide-react';
import { getPlatformOverview } from '../../api';

const T = '#1e3a6e';
const DARK = '#0f1f3d';

interface OverviewData {
  total_schools: number;
  active: number;
  trial: number;
  suspended: number;
  mrr_ghs: number;
  by_tier: Record<string, number>;
  recent_signups: Array<{ id: number; school_name: string; tier: string; status: string; created_at: string }>;
}

const STATUS_COLOR: Record<string, string> = { active: '#10b981', trial: '#f59e0b', suspended: '#ef4444' };
const TIER_COLOR: Record<string, string> = { starter: '#6b7280', growth: T, pro: DARK };

export default function Overview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getPlatformOverview()
      .then(r => setData(r.data))
      .catch(() => setError('Could not load overview. Ensure you are logged in as platform admin.'));
  }, []);

  if (error) return <div style={{ color: '#dc2626', padding: '2rem', background: '#fff', borderRadius: 12 }}>{error}</div>;
  if (!data) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /></div>;

  const STATS = [
    { icon: School, label: 'Total Schools', value: data.total_schools, color: T },
    { icon: Users, label: 'Active Subscriptions', value: data.active, color: '#10b981' },
    { icon: TrendingUp, label: 'Monthly Revenue (GHS)', value: `${data.mrr_ghs.toFixed(2)}`, color: '#6366f1' },
    { icon: AlertCircle, label: 'On Trial', value: data.trial, color: '#f59e0b' },
  ];

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: DARK }}>Platform Overview</h1>
        <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4 }}>Real-time view of all schools on Torrential EduBase.</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 18, marginBottom: '2rem' }}>
        {STATS.map(({ icon: Icon, label, value, color }) => (
          <div key={label} style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', borderLeft: `4px solid ${color}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Icon style={{ width: 20, height: 20, color }} />
              <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{label}</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: DARK }}>{value}</div>
          </div>
        ))}
      </div>

      {/* By Tier */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14, marginBottom: '2rem' }}>
        {Object.entries(data.by_tier).map(([tier, count]) => (
          <div key={tier} style={{ background: '#fff', borderRadius: 12, padding: '1.2rem', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: TIER_COLOR[tier] || '#333' }}>{count}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 4 }}>{tier}</div>
          </div>
        ))}
      </div>

      {/* Recent Signups */}
      <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: DARK, marginBottom: '1.2rem' }}>Recent Signups</h2>
        {data.recent_signups.length === 0 ? (
          <p style={{ color: '#9ca3af', fontSize: 14 }}>No schools registered yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.recent_signups.map(s => (
              <Link key={s.id} to={`/superadmin/schools/${s.id}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f9fafb', borderRadius: 9, textDecoration: 'none', border: '1px solid #f3f4f6' }}>
                <span style={{ fontWeight: 600, color: DARK, fontSize: 14 }}>{s.school_name}</span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: TIER_COLOR[s.tier] || '#333', textTransform: 'uppercase' }}>{s.tier}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', backgroundColor: STATUS_COLOR[s.status] || '#9ca3af', borderRadius: 999, padding: '2px 8px' }}>{s.status}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
        <div style={{ marginTop: 14, textAlign: 'right' }}>
          <Link to="/superadmin/schools" style={{ color: T, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>View all schools →</Link>
        </div>
      </div>
    </div>
  );
}
