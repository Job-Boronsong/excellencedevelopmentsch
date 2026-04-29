import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Menu, X } from 'lucide-react';

interface NavbarProps {
  onContactOpen: () => void;
}

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/academics', label: 'Academics' },
  { to: '/school-life', label: 'School Life' },
  { to: '/news', label: 'News' },
];

export default function Navbar({ onContactOpen }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full" style={{ backgroundColor: '#1e2a2a', borderBottom: '1px solid rgba(111,191,184,0.15)', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0"
               style={{ background: 'linear-gradient(135deg, #6fbfb8, #34d399)', boxShadow: '0 0 18px rgba(111,191,184,0.35)' }}>
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div className="leading-tight">
            <span className="block text-white font-bold text-base tracking-tight">Excellence &amp;</span>
            <span className="block text-xs font-semibold uppercase tracking-wider" style={{ color: '#6fbfb8' }}>Development School</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className="px-4 py-2 text-sm font-medium transition-colors rounded-md"
              style={{
                color: pathname === link.to ? '#6fbfb8' : 'rgba(255,255,255,0.75)',
                borderBottom: pathname === link.to ? '2px solid #6fbfb8' : '2px solid transparent',
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <div className="hidden lg:flex">
          <button
            onClick={onContactOpen}
            className="px-6 py-2.5 rounded-full font-bold text-sm transition-all"
            style={{ background: '#6fbfb8', color: '#1e2a2a', boxShadow: '0 0 18px rgba(111,191,184,0.3)' }}
            onMouseEnter={e => { (e.target as HTMLElement).style.background = '#34d399'; }}
            onMouseLeave={e => { (e.target as HTMLElement).style.background = '#6fbfb8'; }}
          >
            Contact Us
          </button>
        </div>

        {/* Mobile toggle */}
        <button
          className="lg:hidden text-white p-2"
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden px-4 pb-4 space-y-1" style={{ backgroundColor: '#1e2a2a' }}>
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className="block px-4 py-3 rounded-lg text-sm font-medium transition-colors"
              style={{ color: pathname === link.to ? '#6fbfb8' : 'rgba(255,255,255,0.75)' }}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <button
            onClick={() => { setOpen(false); onContactOpen(); }}
            className="w-full mt-2 px-6 py-3 rounded-full font-bold text-sm"
            style={{ background: '#6fbfb8', color: '#1e2a2a' }}
          >
            Contact Us
          </button>
        </div>
      )}
    </header>
  );
}
