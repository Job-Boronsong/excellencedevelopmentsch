import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTenant } from '../../contexts/TenantContext';
import { schoolLogin } from '../../api';

const T = '#0096c7';
const DARK = '#012a4a';

export default function SchoolAdminLogin() {
  const { schoolApiBase, schema } = useTenant();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const r = await schoolLogin(schoolApiBase, form.username, form.password);
      localStorage.setItem('school_access_token', r.data.access);
      localStorage.setItem('school_refresh_token', r.data.refresh);
      if (r.data.schema) {
        localStorage.setItem('school_schema', r.data.schema);
      }
      navigate('/school-admin');
    } catch {
      setError('Invalid credentials. Use your school admin account.');
    } finally {
      setLoading(false);
    }
  };

  const INPUT = { width: '100%', padding: '12px 14px', borderRadius: 9, border: '1px solid #d1d5db', fontSize: 14, outline: 'none', boxSizing: 'border-box' as const };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(135deg, ${DARK}, #0a2020)`, padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: '2.5rem', maxWidth: 420, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img src="/logo.png" alt="" style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'contain', marginBottom: 12 }} />
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: DARK }}>School Admin Login</h1>
          {schema && <p style={{ color: '#6b7280', fontSize: 13 }}>{schema}</p>}
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Email / Username</label>
            <input type="text" required value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} placeholder="info@yourschool.com" style={INPUT} />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Password</label>
            <input type="password" required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" style={INPUT} />
          </div>
          {error && <p style={{ color: '#dc2626', fontSize: 13 }}>{error}</p>}
          <button type="submit" disabled={loading} style={{ backgroundColor: T, color: '#fff', padding: '13px 0', borderRadius: 9, fontWeight: 800, fontSize: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Link to="/?school=torrentialacademy" style={{ color: '#9ca3af', fontSize: 13, textDecoration: 'none' }}>← Back to school website</Link>
        </div>
      </div>
    </div>
  );
}
