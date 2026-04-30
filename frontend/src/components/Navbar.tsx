import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NAVY = '#0096c7';
const DARK = '#012a4a';
const GOLD = '#c8960c';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/academics', label: 'Academics' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/news', label: 'News' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const active = (to: string) =>
    pathname === to || (to !== '/' && pathname.startsWith(to));

  return (
    <header
      className="sticky top-0 z-50 w-full"
      style={{ backgroundColor: DARK, borderBottom: `1px solid ${NAVY}`, boxShadow: '0 2px 12px rgba(0,0,0,0.35)' }}
    >
      <div className="nav-bar max-w-7xl mx-auto h-[72px] flex items-center justify-between" style={{ padding: '0 2.5rem' }}>

        {/* Logo — shows emblem only (text part cropped) */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <div style={{ width: 44, height: 44, overflow: 'hidden', flexShrink: 0 }}>
            <img
              src="/logo.png"
              alt="Torrential EduBase"
              style={{ width: 44, height: 72, objectFit: 'cover', objectPosition: 'top center' }}
            />
          </div>
          <div className="leading-tight hidden sm:block lg:hidden xl:block">
            <span className="block text-white font-bold text-sm">Torrential</span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider" style={{ color: GOLD }}>
              EduBase
            </span>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center" style={{ gap: '2.5rem' }}>
          {NAV.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="relative pb-1 whitespace-nowrap transition-colors"
              style={{
                fontSize: '15px',
                fontWeight: active(to) ? '600' : '500',
                color: active(to) ? GOLD : 'rgba(255,255,255,0.78)',
              }}
            >
              {label}
              {active(to) && (
                <span
                  className="absolute left-0 bottom-0 w-full"
                  style={{ height: '2px', backgroundColor: GOLD, borderRadius: '2px' }}
                />
              )}
            </Link>
          ))}
        </nav>

        {/* Mobile toggle */}
        <button
          className="lg:hidden p-2 text-white"
          onClick={() => setOpen(o => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div
          className="lg:hidden"
          style={{ backgroundColor: DARK, borderTop: `1px solid ${NAVY}`, padding: '0.75rem 1.5rem 1rem' }}
        >
          {NAV.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              style={{
                display: 'block',
                padding: '0.65rem 1rem',
                borderRadius: '10px',
                fontSize: '15px',
                fontWeight: active(to) ? 700 : 500,
                color: active(to) ? GOLD : 'rgba(255,255,255,0.80)',
                backgroundColor: active(to) ? 'rgba(200,150,12,0.12)' : 'transparent',
                marginBottom: '2px',
              }}
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
