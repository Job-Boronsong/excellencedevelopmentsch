import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useTenant } from '../contexts/TenantContext';
import { getSchoolProfile } from '../api';
import { applyBrandingVars, DEFAULT_PRIMARY, DEFAULT_SECONDARY } from '../utils/branding';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/academics', label: 'Academics' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/news', label: 'News' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

interface SchoolProfile {
  school_name: string;
  tagline: string;
  logo_url?: string | null;
  primary_color?: string;
  secondary_color?: string;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { schoolApiBase, mode } = useTenant();
  const [profile, setProfile] = useState<SchoolProfile | null>(null);

  useEffect(() => {
    if (mode === 'school') {
      getSchoolProfile(schoolApiBase)
        .then(r => {
          const p = r.data;
          setProfile(p);
          const primary = p.primary_color || DEFAULT_PRIMARY;
          const secondary = p.secondary_color || DEFAULT_SECONDARY;
          applyBrandingVars(primary, secondary);

          // ── Tab title ──────────────────────────────────────────────
          if (p.school_name) {
            document.title = p.school_name;
          }

          // ── Favicon ────────────────────────────────────────────────
          if (p.logo_url) {
            let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
            if (!link) {
              link = document.createElement('link');
              link.rel = 'icon';
              document.head.appendChild(link);
            }
            link.href = p.logo_url;
            link.type = p.logo_url.endsWith('.png') ? 'image/png' : 'image/x-icon';
          }
        })
        .catch(() => {
          applyBrandingVars(DEFAULT_PRIMARY, DEFAULT_SECONDARY);
        });
    } else {
      applyBrandingVars(DEFAULT_PRIMARY, DEFAULT_SECONDARY);
    }
  }, [schoolApiBase, mode]);

  const active = (to: string) =>
    pathname === to || (to !== '/' && pathname.startsWith(to));

  const schoolName = profile?.school_name || 'School';
  const nameParts = schoolName.split(' ');
  const firstName = nameParts[0];
  const restName = nameParts.slice(1).join(' ');
  const logoSrc = profile?.logo_url || '/logo.png';

  return (
    <header
      className="sticky top-0 z-50 w-full"
      style={{
        backgroundColor: 'var(--school-primary, #012a4a)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 2px 16px rgba(0,0,0,0.4)',
      }}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto', height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem' }}>

        {/* Logo + School Name */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ width: 44, height: 44, overflow: 'hidden', flexShrink: 0, borderRadius: 6 }}>
            <img
              src={logoSrc}
              alt={schoolName}
              style={{ width: 44, height: 72, objectFit: 'cover', objectPosition: 'top center' }}
              onError={e => { (e.currentTarget as HTMLImageElement).src = '/logo.png'; }}
            />
          </div>
          <div className="hidden sm:block" style={{ lineHeight: 1.2 }}>
            <span style={{ display: 'block', color: 'var(--school-font, #ffffff)', fontWeight: 800, fontSize: 14, letterSpacing: '-0.01em' }}>
              {firstName}
            </span>
            {restName && (
              <span style={{ display: 'block', color: 'var(--school-secondary, #c8960c)', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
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
                color: active(to) ? 'var(--school-secondary, #c8960c)' : 'rgba(255,255,255,0.80)',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                transition: 'color 0.15s',
              }}
            >
              {label}
              {active(to) && (
                <span style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: 2, backgroundColor: 'var(--school-secondary, #c8960c)', borderRadius: 2 }} />
              )}
            </Link>
          ))}
        </nav>

        {/* CTA + Mobile toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link
            to="/admissions"
            className="hidden lg:block"
            style={{ backgroundColor: 'var(--school-secondary, #c8960c)', color: 'var(--school-secondary-font, #fff)', fontWeight: 700, fontSize: 13, padding: '8px 18px', borderRadius: 8, textDecoration: 'none' }}
          >
            Apply Now
          </Link>

          <button
            className="lg:hidden"
            onClick={() => setOpen(o => !o)}
            style={{ background: 'none', border: 'none', color: 'var(--school-font, #ffffff)', cursor: 'pointer', padding: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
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
          style={{ backgroundColor: 'var(--school-primary, #012a4a)', borderTop: '1px solid rgba(255,255,255,0.1)', padding: '0.5rem 1.25rem 1rem' }}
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
                color: active(to) ? 'var(--school-secondary, #c8960c)' : 'rgba(255,255,255,0.82)',
                backgroundColor: active(to) ? 'rgba(255,255,255,0.08)' : 'transparent',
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
            style={{ display: 'block', marginTop: 10, backgroundColor: 'var(--school-secondary, #c8960c)', color: 'var(--school-secondary-font, #fff)', fontWeight: 700, fontSize: 14, padding: '10px 0', borderRadius: 10, textAlign: 'center', textDecoration: 'none' }}
          >
            Apply Now
          </Link>
        </div>
      )}
    </header>
  );
}
