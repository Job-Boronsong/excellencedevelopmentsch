import { useState, useEffect } from 'react';
import { TrendingUp, Users, Award } from 'lucide-react';
import { getPlatformRevenue } from '../../api';

const T = '#0096c7';
const DARK = '#012a4a';
const GOLD = '#c8960c';

interface MonthData { month: string; revenue: number }
interface RevenueData { monthly: MonthData[]; by_tier: Record<string, number> }

const TIER_META: Record<string, { color: string; bg: string; label: string }> = {
  starter: { color: '#6b7280', bg: '#f3f4f6', label: 'Starter' },
  growth: { color: T, bg: '#e0f4fc', label: 'Growth' },
  pro: { color: '#7c3aed', bg: '#ede9fe', label: 'Pro' },
};

function monthLabel(raw: string) {
  const [year, month] = raw.split('-');
  const d = new Date(Number(year), Number(month) - 1);
  return d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
}

export default function Revenue() {
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlatformRevenue()
      .then(r => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  const monthly = data?.monthly ?? [];
  const byTier = data?.by_tier ?? {};
  const max = Math.max(...monthly.map(d => d.revenue), 1);
  const total = monthly.reduce((s, d) => s + d.revenue, 0);
  const totalSchools = Object.values(byTier).reduce((s, v) => s + v, 0);
  const latest = monthly[monthly.length - 1]?.revenue ?? 0;

  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: DARK }}>Revenue</h1>
        <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4 }}>Monthly collections and subscription breakdown.</p>
      </div>

      {/* Top Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: '2rem' }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.4rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', borderLeft: `4px solid ${T}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <TrendingUp style={{ width: 17, height: 17, color: T }} />
            <span style={{ color: '#6b7280', fontSize: 12, fontWeight: 600 }}>6-Month Total</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: DARK }}>GHS {total.toFixed(2)}</div>
        </div>
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.4rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <TrendingUp style={{ width: 17, height: 17, color: '#10b981' }} />
            <span style={{ color: '#6b7280', fontSize: 12, fontWeight: 600 }}>This Month</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: DARK }}>GHS {latest.toFixed(2)}</div>
        </div>
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.4rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', borderLeft: `4px solid ${GOLD}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Users style={{ width: 17, height: 17, color: GOLD }} />
            <span style={{ color: '#6b7280', fontSize: 12, fontWeight: 600 }}>Total Schools</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: DARK }}>{totalSchools}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>

        {/* Monthly Chart */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
          <h2 style={{ fontWeight: 700, color: DARK, fontSize: '0.95rem', marginBottom: '1.4rem' }}>Monthly Revenue (GHS)</h2>

          {/* Bar chart */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 140, marginBottom: 8 }}>
            {monthly.map(d => {
              const pct = max > 0 ? (d.revenue / max) * 100 : 0;
              return (
                <div key={d.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ fontSize: 9, color: '#9ca3af', fontWeight: 700 }}>
                    {d.revenue > 0 ? d.revenue.toFixed(0) : ''}
                  </div>
                  <div
                    style={{
                      width: '100%', borderRadius: '4px 4px 0 0',
                      height: `${Math.max(pct, d.revenue > 0 ? 4 : 0)}%`,
                      background: d.revenue > 0
                        ? `linear-gradient(to top, ${DARK}, ${T})`
                        : '#f3f4f6',
                      transition: 'height 0.4s ease',
                      minHeight: 4,
                    }}
                  />
                </div>
              );
            })}
          </div>
          {/* X-axis labels */}
          <div style={{ display: 'flex', gap: 8 }}>
            {monthly.map(d => (
              <div key={d.month} style={{ flex: 1, textAlign: 'center', fontSize: 10, color: '#9ca3af', fontWeight: 600 }}>
                {monthLabel(d.month)}
              </div>
            ))}
          </div>

          {monthly.every(d => d.revenue === 0) && (
            <p style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', marginTop: 12 }}>No payment data yet.</p>
          )}
        </div>

        {/* Tier Breakdown */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1.4rem' }}>
            <Award style={{ width: 17, height: 17, color: GOLD }} />
            <h2 style={{ fontWeight: 700, color: DARK, fontSize: '0.95rem' }}>Schools by Tier</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {(['starter', 'growth', 'pro'] as const).map(tier => {
              const count = byTier[tier] ?? 0;
              const pct = totalSchools > 0 ? (count / totalSchools) * 100 : 0;
              const meta = TIER_META[tier];
              return (
                <div key={tier}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                    <span style={{ fontWeight: 700, color: meta.color }}>{meta.label}</span>
                    <span style={{ color: DARK, fontWeight: 800 }}>{count} school{count !== 1 ? 's' : ''}</span>
                  </div>
                  <div style={{ background: '#f3f4f6', borderRadius: 6, height: 10, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', backgroundColor: meta.color, borderRadius: 6, transition: 'width 0.5s ease', minWidth: count > 0 ? 6 : 0 }} />
                  </div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 3 }}>{pct.toFixed(0)}% of total</div>
                </div>
              );
            })}
          </div>

          {/* Tier summary cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: '1.4rem' }}>
            {(['starter', 'growth', 'pro'] as const).map(tier => {
              const meta = TIER_META[tier];
              return (
                <div key={tier} style={{ textAlign: 'center', background: meta.bg, borderRadius: 10, padding: '0.8rem 0.4rem' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 900, color: meta.color }}>{byTier[tier] ?? 0}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: meta.color, textTransform: 'uppercase', marginTop: 2 }}>{tier}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Monthly Table */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', gridColumn: '1 / -1' }}>
          <h2 style={{ fontWeight: 700, color: DARK, fontSize: '0.95rem', marginBottom: '1rem' }}>Monthly Breakdown</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {monthly.map(d => (
              <div key={d.month}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 13 }}>
                  <span style={{ fontWeight: 600, color: '#374151' }}>{monthLabel(d.month)}</span>
                  <span style={{ fontWeight: 800, color: d.revenue > 0 ? T : '#9ca3af' }}>
                    GHS {d.revenue.toFixed(2)}
                  </span>
                </div>
                <div style={{ background: '#f3f4f6', borderRadius: 5, height: 8, overflow: 'hidden' }}>
                  <div style={{ width: `${(d.revenue / max) * 100}%`, height: '100%', backgroundColor: T, borderRadius: 5, transition: 'width 0.4s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
