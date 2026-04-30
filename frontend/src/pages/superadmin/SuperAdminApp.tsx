import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, School, TrendingUp, LogOut, Menu, X } from 'lucide-react';
import Overview from './Overview';
import Schools from './Schools';
import SchoolDetail from './SchoolDetail';
import Revenue from './Revenue';

const T = '#0d9488';
const DARK = '#0f2020';

const NAV = [
  { to: '/superadmin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/superadmin/schools', label: 'Schools', icon: School },
  { to: '/superadmin/revenue', label: 'Revenue', icon: TrendingUp },
];

export default function SuperAdminApp() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) navigate('/superadmin/login');
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/superadmin/login');
  };

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname.startsWith(to);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f3f4f6' }}>
      {/* Sidebar */}
      <aside style={{ width: 240, backgroundColor: DARK, display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: open ? 0 : -240, height: '100vh', zIndex: 40, transition: 'left 0.25s', boxShadow: '2px 0 12px rgba(0,0,0,0.3)' }} className="lg:left-0">
        <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/logo.png" alt="" style={{ width: 34, height: 34, borderRadius: 7, objectFit: 'contain' }} />
            <div>
              <div style={{ color: '#fff', fontWeight: 800, fontSize: 13, lineHeight: 1.2 }}>EduBase</div>
              <div style={{ color: T, fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Super Admin</div>
            </div>
          </div>
        </div>
        <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {NAV.map(({ to, label, icon: Icon, exact }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 9, textDecoration: 'none', color: isActive(to, exact) ? '#fff' : 'rgba(255,255,255,0.55)', backgroundColor: isActive(to, exact) ? 'rgba(13,148,136,0.25)' : 'transparent', fontWeight: isActive(to, exact) ? 700 : 500, fontSize: 14, borderLeft: isActive(to, exact) ? `3px solid ${T}` : '3px solid transparent' }}
            >
              <Icon style={{ width: 17, height: 17, flexShrink: 0 }} />{label}
            </Link>
          ))}
        </nav>
        <div style={{ padding: '1rem' }}>
          <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.45)', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', padding: '8px 12px', width: '100%' }}>
            <LogOut style={{ width: 15, height: 15 }} />Logout
          </button>
          <Link to="/" style={{ display: 'block', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 11, marginTop: 6, textDecoration: 'none' }}>← Back to platform</Link>
        </div>
      </aside>

      {/* Mobile toggle */}
      <button onClick={() => setOpen(o => !o)} style={{ position: 'fixed', top: 16, left: 16, zIndex: 50, background: DARK, border: 'none', color: '#fff', borderRadius: 8, padding: 8, cursor: 'pointer', display: 'none' }} className="lg:hidden">
        {open ? <X style={{ width: 20, height: 20 }} /> : <Menu style={{ width: 20, height: 20 }} />}
      </button>

      {/* Main content */}
      <main style={{ flex: 1, marginLeft: 240, padding: '2rem', minHeight: '100vh' }}>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/schools" element={<Schools />} />
          <Route path="/schools/:id" element={<SchoolDetail />} />
          <Route path="/revenue" element={<Revenue />} />
        </Routes>
      </main>
    </div>
  );
}
