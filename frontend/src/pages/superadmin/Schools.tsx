import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, ExternalLink, Download } from 'lucide-react';
import { getPlatformSchools } from '../../api';

const T = '#0096c7';
const DARK = '#012a4a';
const STATUS_COLOR: Record<string, string> = { active: '#10b981', trial: '#f59e0b', suspended: '#ef4444' };
const TIER_COLOR: Record<string, string> = { starter: '#6b7280', growth: T, pro: '#6366f1' };

interface School {
  id: number; school_name: string; email: string; phone: string;
  tier: string; status: string; domain: string; created_at: string;
}

function exportCSV(schools: School[]) {
  const headers = ['ID', 'School Name', 'Email', 'Phone', 'Tier', 'Status', 'Domain', 'Registered'];
  const rows = schools.map(s => [
    s.id,
    `"${s.school_name}"`,
    s.email,
    s.phone || '',
    s.tier,
    s.status,
    s.domain || '',
    new Date(s.created_at).toLocaleDateString('en-GB'),
  ]);
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `schools-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Schools() {
  const [schools, setSchools] = useState<School[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlatformSchools()
      .then(r => { setSchools(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = schools.filter(s => {
    const q = query.toLowerCase();
    const matchQ = !q || s.school_name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
    const matchF = filter === 'all' || s.status === filter || s.tier === filter;
    return matchQ && matchF;
  });

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: DARK, margin: 0 }}>All Schools</h1>
          <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4, marginBottom: 0 }}>
            {schools.length} school{schools.length !== 1 ? 's' : ''} registered
          </p>
        </div>
        <button
          onClick={() => exportCSV(filtered)}
          style={{ display: 'flex', alignItems: 'center', gap: 7, background: DARK, color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 9, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
        >
          <Download style={{ width: 14, height: 14 }} />Export CSV ({filtered.length})
        </button>
      </div>

      <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)' }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <Search style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#9ca3af' }} />
            <input
              value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search by name or email…"
              style={{ width: '100%', paddingLeft: 38, paddingRight: 14, paddingTop: 10, paddingBottom: 10, borderRadius: 9, border: '1px solid #e5e7eb', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
          <select
            value={filter} onChange={e => setFilter(e.target.value)}
            style={{ padding: '10px 14px', borderRadius: 9, border: '1px solid #e5e7eb', fontSize: 14, outline: 'none', color: '#374151' }}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="suspended">Suspended</option>
            <option value="starter">Starter</option>
            <option value="growth">Growth</option>
            <option value="pro">Pro</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <p style={{ color: '#9ca3af', textAlign: 'center', padding: '3rem 0', fontSize: 14 }}>No schools match your search.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(s => (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: '#f9fafb', borderRadius: 10, border: '1px solid #f3f4f6', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: DARK, fontSize: 14 }}>{s.school_name}</div>
                  <div style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }}>
                    {s.email}
                    {s.domain ? ` · ${s.domain}` : ''}
                    {' · '}
                    {new Date(s.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: TIER_COLOR[s.tier] || '#333', textTransform: 'uppercase', background: '#f3f4f6', borderRadius: 999, padding: '3px 10px' }}>
                    {s.tier}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', backgroundColor: STATUS_COLOR[s.status] || '#9ca3af', borderRadius: 999, padding: '3px 10px' }}>
                    {s.status}
                  </span>
                  <Link to={`/superadmin/schools/${s.id}`} style={{ color: T, fontSize: 13, fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <ExternalLink style={{ width: 13, height: 13 }} />View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
