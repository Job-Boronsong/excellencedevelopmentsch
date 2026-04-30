import { useState, useEffect } from 'react';
import { TrendingUp } from 'lucide-react';
import { getPlatformRevenue } from '../../api';

const T = '#0d9488';
const DARK = '#0f2020';

interface MonthData { month: string; revenue: number }

export default function Revenue() {
  const [data, setData] = useState<MonthData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlatformRevenue()
      .then(r => { setData(r.data.monthly); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const max = Math.max(...data.map(d => d.revenue), 1);
  const total = data.reduce((s, d) => s + d.revenue, 0);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /></div>;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: DARK }}>Revenue</h1>
        <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4 }}>Monthly payment collections across all schools.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 18, marginBottom: '2rem' }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', borderLeft: `4px solid ${T}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <TrendingUp style={{ width: 18, height: 18, color: T }} />
            <span style={{ color: '#6b7280', fontSize: 13 }}>6-Month Total</span>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: DARK }}>GHS {total.toFixed(2)}</div>
        </div>
        {data.length > 0 && (
          <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', borderLeft: '4px solid #10b981' }}>
            <div style={{ color: '#6b7280', fontSize: 13, marginBottom: 12 }}>Latest Month</div>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: DARK }}>GHS {data[data.length - 1]?.revenue.toFixed(2)}</div>
          </div>
        )}
      </div>

      <div style={{ background: '#fff', borderRadius: 14, padding: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
        <h2 style={{ fontWeight: 700, color: DARK, fontSize: '1rem', marginBottom: '1.5rem' }}>Monthly Breakdown</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {data.map(d => (
            <div key={d.month}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span style={{ fontWeight: 600, color: '#374151' }}>{d.month}</span>
                <span style={{ fontWeight: 700, color: T }}>GHS {d.revenue.toFixed(2)}</span>
              </div>
              <div style={{ background: '#f3f4f6', borderRadius: 6, height: 10, overflow: 'hidden' }}>
                <div style={{ width: `${(d.revenue / max) * 100}%`, height: '100%', backgroundColor: T, borderRadius: 6, transition: 'width 0.4s ease' }} />
              </div>
            </div>
          ))}
          {data.every(d => d.revenue === 0) && <p style={{ color: '#9ca3af', fontSize: 14 }}>No payment data yet.</p>}
        </div>
      </div>
    </div>
  );
}
