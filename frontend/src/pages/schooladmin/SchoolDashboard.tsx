import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Globe, Settings, LogOut, Edit, Image, FileText, Users, BookOpen, MessageSquare } from 'lucide-react';
import { schoolApi } from '../../api';
import { useTenant } from '../../contexts/TenantContext';

const T = '#0d9488';
const DARK = '#0f2020';

interface Me { username: string; email: string; is_staff: boolean; school: string | null; tier: string | null }

const MODULES = [
  { icon: Globe, label: 'View School Website', desc: 'See your school website as visitors do', href: '/', color: T },
  { icon: Edit, label: 'Edit Homepage', desc: 'Update welcome message, mission, vision', href: '/admin/', color: '#6366f1' },
  { icon: FileText, label: 'Manage News', desc: 'Publish news articles and events', href: '/admin/core/news/', color: '#f59e0b' },
  { icon: Image, label: 'Photo Gallery', desc: 'Upload and organise school photos', href: '/admin/core/galleryimage/', color: '#10b981' },
  { icon: BookOpen, label: 'Academics', desc: 'Update academic levels and subjects', href: '/admin/core/academiclevel/', color: '#8b5cf6' },
  { icon: Users, label: 'Admissions', desc: 'Review admission applications', href: '/admin/core/admission/', color: '#ec4899' },
  { icon: MessageSquare, label: 'Contact Messages', desc: 'View messages from website visitors', href: '/admin/core/contactmessage/', color: '#06b6d4' },
  { icon: Settings, label: 'School Settings', desc: 'Update footer, contact details', href: '/admin/core/footer/', color: '#374151' },
];

export default function SchoolDashboard() {
  const { schoolApiBase, schema } = useTenant();
  const navigate = useNavigate();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('school_access_token');
    if (!token) { navigate('/school-admin/login'); return; }
    schoolApi(schoolApiBase).get('/auth/me/').then(r => setMe(r.data)).catch(() => navigate('/school-admin/login'));
  }, [schoolApiBase, navigate]);

  const logout = () => {
    localStorage.removeItem('school_access_token');
    localStorage.removeItem('school_refresh_token');
    navigate('/school-admin/login');
  };

  if (!me) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9fafb' }}>
      <div style={{ width: 36, height: 36, border: `3px solid ${T}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );

  const tierBadge: Record<string, { label: string; color: string }> = {
    starter: { label: 'Starter', color: '#6b7280' },
    growth: { label: 'Growth', color: T },
    pro: { label: 'Pro', color: '#6366f1' },
  };
  const badge = me.tier ? tierBadge[me.tier] : null;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Top Bar */}
      <header style={{ backgroundColor: DARK, padding: '0 2rem', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src="/logo.png" alt="" style={{ width: 30, height: 30, borderRadius: 7, objectFit: 'contain' }} />
          <div>
            <div style={{ color: '#fff', fontWeight: 800, fontSize: 14 }}>{me.school || 'School Admin'}</div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11 }}>{me.email}</div>
          </div>
          {badge && (
            <span style={{ fontSize: 11, fontWeight: 800, color: '#fff', backgroundColor: badge.color, borderRadius: 999, padding: '3px 10px', textTransform: 'uppercase' }}>{badge.label}</span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link to="/?school=torrentialacademy" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Globe style={{ width: 14, height: 14 }} />Website
          </Link>
          <button onClick={logout} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.45)', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 5 }}>
            <LogOut style={{ width: 14, height: 14 }} />Logout
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2.5rem 1.5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: DARK }}>School Admin Panel</h1>
          <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4 }}>
            Manage your school's website content and operations.
            {schema && <span style={{ marginLeft: 6, color: T, fontWeight: 600 }}>({schema})</span>}
          </p>
        </div>

        {/* Django Admin Link */}
        <div style={{ background: `linear-gradient(135deg, ${DARK}, #0a1a1a)`, borderRadius: 14, padding: '1.5rem 2rem', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: '1rem' }}>Django Admin Panel</div>
            <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13 }}>Full content management with file uploads and advanced settings</div>
          </div>
          <a href="/admin/" target="_blank" rel="noreferrer" style={{ backgroundColor: T, color: '#fff', padding: '10px 22px', borderRadius: 9, fontWeight: 700, fontSize: 13, textDecoration: 'none', display: 'inline-block' }}>
            Open Django Admin →
          </a>
        </div>

        {/* Quick Access Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {MODULES.map(({ icon: Icon, label, desc, href, color }) => (
            <a key={label} href={href} target={href.startsWith('/admin') ? '_blank' : '_self'} rel="noreferrer" style={{ background: '#fff', borderRadius: 14, padding: '1.4rem', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', display: 'flex', gap: 14, alignItems: 'flex-start', textDecoration: 'none', border: '1px solid #f3f4f6', transition: 'box-shadow 0.2s' }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, backgroundColor: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon style={{ width: 20, height: 20, color }} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: DARK, fontSize: 14, marginBottom: 3 }}>{label}</div>
                <div style={{ color: '#9ca3af', fontSize: 12, lineHeight: 1.5 }}>{desc}</div>
              </div>
            </a>
          ))}
        </div>

        {/* Upgrade notice for starter */}
        {me.tier === 'starter' && (
          <div style={{ marginTop: 24, background: `rgba(13,148,136,0.06)`, border: `1px solid rgba(13,148,136,0.2)`, borderRadius: 12, padding: '1.2rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontWeight: 700, color: DARK, fontSize: '0.9rem' }}>Upgrade to Growth or Pro</div>
              <div style={{ color: '#6b7280', fontSize: 13 }}>Unlock student records, attendance, fee collection, and more.</div>
            </div>
            <Link to="/?school=torrentialacademy#pricing" style={{ backgroundColor: T, color: '#fff', padding: '9px 20px', borderRadius: 8, fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>Upgrade →</Link>
          </div>
        )}
      </div>
    </div>
  );
}
