import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Menu, X } from 'lucide-react';

const T = '#0d9488';
const DARK = '#0f2020';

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
      style={{ backgroundColor: DARK, borderBottom: '1px solid rgba(13,148,136,0.2)', boxShadow: '0 2px 12px rgba(0,0,0,0.35)' }}
    >
      <div className="nav-bar max-w-7xl mx-auto h-[72px] flex items-center justify-between" style={{ padding: '0 2.5rem' }}>

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 flex-shrink-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: T }}
          >
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight hidden sm:block lg:hidden xl:block">
            <span className="block text-white font-bold text-sm">Excellence &amp;</span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider" style={{ color: T }}>
              Development School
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
                color: active(to) ? T : 'rgba(255,255,255,0.78)',
              }}
            >
              {label}
              {active(to) && (
                <span
                  className="absolute left-0 bottom-0 w-full"
                  style={{ height: '2px', backgroundColor: T, borderRadius: '2px' }}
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
          style={{ backgroundColor: DARK, borderTop: '1px solid rgba(13,148,136,0.15)', padding: '0.75rem 1.5rem 1rem' }}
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
                color: active(to) ? T : 'rgba(255,255,255,0.80)',
                backgroundColor: active(to) ? 'rgba(13,148,136,0.12)' : 'transparent',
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
