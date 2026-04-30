import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useTenant } from '../contexts/TenantContext';
import { getSchoolProfile } from '../api';

const DARK = '#012a4a';
const GOLD = '#c8960c';
const BLUE = '#0096c7';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/academics', label: 'Academics' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/news', label: 'News' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

interface SchoolProfile { school_name: string; tagline: string }

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { schoolApiBase, mode } = useTenant();
  const [profile, setProfile] = useState<SchoolProfile | null>(null);

  useEffect(() => {
    if (mode === 'school') {
      getSchoolProfile(schoolApiBase)
        .then(r => setProfile(r.data))
        .catch(() => null);
    }
  }, [schoolApiBase, mode]);

  const active = (to: string) =>
    pathname === to || (to !== '/' && pathname.startsWith(to));

  const schoolName = profile?.school_name || 'School';
  const nameParts = schoolName.split(' ');
  const firstName = nameParts[0];
  const restName = nameParts.slice(1).join(' ');

  return (
    <header
      className="sticky top-0 z-50 w-full"
      style={{ backgroundColor: DARK, borderBottom: `1px solid ${BLUE}22`, boxShadow: '0 2px 16px rgba(0,0,0,0.4)' }}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto', height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem' }}>

        {/* Logo + School Name */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ width: 44, height: 44, overflow: 'hidden', flexShrink: 0, borderRadius: 6 }}>
            <img
              src="/logo.png"
              alt={schoolName}
              style={{ width: 44, height: 72, objectFit: 'cover', objectPosition: 'top center' }}
            />
          </div>
          <div className="hidden sm:block" style={{ lineHeight: 1.2 }}>
            <span style={{ display: 'block', color: '#fff', fontWeight: 800, fontSize: 14, letterSpacing: '-0.01em' }}>
              {firstName}
            </span>
            {restName && (
              <span style={{ display: 'block', color: GOLD, fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {restName}
              </span>
            )}
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex" style={{ alignItems: 'center', gap: '2rem' }}>
          {NAV.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              style={{
                position: 'relative',
                paddingBottom: 4,
                fontSize: 14,
                fontWeight: active(to) ? 700 : 500,
                color: active(to) ? GOLD : 'rgba(255,255,255,0.80)',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                transition: 'color 0.15s',
              }}
            >
              {label}
              {active(to) && (
                <span style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: 2, backgroundColor: GOLD, borderRadius: 2 }} />
              )}
            </Link>
          ))}
        </nav>

        {/* CTA + Mobile toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link
            to="/admissions"
            className="hidden lg:block"
            style={{ backgroundColor: GOLD, color: '#fff', fontWeight: 700, fontSize: 13, padding: '8px 18px', borderRadius: 8, textDecoration: 'none' }}
          >
            Apply Now
          </Link>

          <button
            className="lg:hidden"
            onClick={() => setOpen(o => !o)}
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            aria-label="Toggle menu"
          >
            {open ? <X style={{ width: 22, height: 22 }} /> : <Menu style={{ width: 22, height: 22 }} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div
          className="lg:hidden"
          style={{ backgroundColor: DARK, borderTop: `1px solid ${BLUE}33`, padding: '0.5rem 1.25rem 1rem' }}
        >
          {NAV.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              style={{
                display: 'block',
                padding: '0.7rem 1rem',
                borderRadius: 10,
                fontSize: 15,
                fontWeight: active(to) ? 700 : 500,
                color: active(to) ? GOLD : 'rgba(255,255,255,0.82)',
                backgroundColor: active(to) ? 'rgba(200,150,12,0.12)' : 'transparent',
                textDecoration: 'none',
                marginBottom: 2,
              }}
            >
              {label}
            </Link>
          ))}
          <Link
            to="/admissions"
            onClick={() => setOpen(false)}
            style={{ display: 'block', marginTop: 10, backgroundColor: GOLD, color: '#fff', fontWeight: 700, fontSize: 14, padding: '10px 0', borderRadius: 10, textAlign: 'center', textDecoration: 'none' }}
          >
            Apply Now
          </Link>
        </div>
      )}
    </header>
  );
}
