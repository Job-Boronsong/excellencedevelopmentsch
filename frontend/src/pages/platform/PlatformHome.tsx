import { Link } from 'react-router-dom';
import { CheckCircle, Globe, Users, BarChart3, ShieldCheck, Zap, Star } from 'lucide-react';

const NAVY = '#1e3a6e';
const DARK = '#0f1f3d';
const GOLD = '#c8960c';

const FEATURES = [
  { icon: Globe, title: 'School Website', text: 'Beautiful, SEO-optimised school website with content management, news, gallery, and admissions — live in minutes.' },
  { icon: Users, title: 'Student Operations', text: 'Student records, attendance, feeding register, fee collection, and parent notifications in one place.' },
  { icon: BarChart3, title: 'Analytics & Reports', text: 'Real-time academic performance dashboards, term-end report cards graded A1–F9, and admin insights.' },
  { icon: ShieldCheck, title: 'Secure & Isolated', text: 'Each school gets its own private database schema. Your data is fully isolated from other schools.' },
  { icon: Zap, title: 'Instant Provisioning', text: 'Sign up, pay, and your school is live within seconds — subdomain, admin panel, and all.' },
  { icon: Star, title: 'GES-Aligned', text: 'Built specifically for Ghanaian schools. Curriculum, grading, and terminology match GES standards.' },
];

const PLANS = [
  { name: 'Starter', price: 150, features: ['School website', 'News & announcements', 'Photo gallery', 'Contact & admissions form', 'WhatsApp integration', 'Mobile responsive'] },
  { name: 'Growth', price: 350, popular: true, features: ['Everything in Starter', 'Student records', 'Attendance tracking', 'Fee collection module', 'Feeding register', 'Parent SMS/WhatsApp alerts'] },
  { name: 'Pro', price: 600, features: ['Everything in Growth', 'Report cards (A1–F9)', 'Multi-class management', 'Analytics dashboard', 'Priority support', 'Custom domain'] },
];

export default function PlatformHome() {
  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif', color: '#111', backgroundColor: '#fff' }}>

      {/* ── NAV ── */}
      <header style={{ backgroundColor: DARK, padding: '0 2rem', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 2px 12px rgba(0,0,0,0.35)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, overflow: 'hidden', flexShrink: 0, borderRadius: 8 }}>
            <img src="/logo.png" alt="EduBase" style={{ width: 36, height: 58, objectFit: 'cover', objectPosition: 'top center' }} />
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 800, fontSize: 16, lineHeight: 1.1 }}>Torrential EduBase</div>
            <div style={{ color: GOLD, fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>School Management SaaS</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link to="/pricing" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: 500, textDecoration: 'none' }}>Pricing</Link>
          <Link to="/superadmin/login" style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, textDecoration: 'none' }}>Admin</Link>
          <Link to="/register" style={{ backgroundColor: GOLD, color: '#fff', padding: '8px 20px', borderRadius: 8, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>Register Your School</Link>
        </div>
      </header>

      {/* ── HERO ── */}
      <section style={{ background: `linear-gradient(135deg, ${DARK} 0%, #0a1220 60%, ${NAVY} 100%)`, padding: '7rem 2rem 6rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(rgba(200,150,12,0.06) 1px, transparent 1px)`, backgroundSize: '28px 28px', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 780, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(200,150,12,0.12)', border: '1px solid rgba(200,150,12,0.3)', borderRadius: 999, padding: '6px 18px', marginBottom: '2rem' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: GOLD, display: 'inline-block' }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: GOLD, letterSpacing: '0.07em', textTransform: 'uppercase' }}>Built for Ghanaian Schools</span>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, color: '#fff', lineHeight: 1.1, marginBottom: '1.5rem' }}>
            Launch Your School's<br /><span style={{ color: GOLD }}>Digital Presence</span><br />in Minutes
          </h1>
          <p style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, marginBottom: '2.5rem', maxWidth: 580, margin: '0 auto 2.5rem' }}>
            Torrential EduBase gives every school a professional website, student management system, and admin dashboard — all under your own subdomain, starting at GHS 150/month.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" style={{ backgroundColor: GOLD, color: '#fff', padding: '14px 32px', borderRadius: 10, fontWeight: 800, fontSize: 15, textDecoration: 'none', display: 'inline-block' }}>
              Get Started Free →
            </Link>
            <Link to="/pricing" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#fff', padding: '14px 32px', borderRadius: 10, fontWeight: 600, fontSize: 15, textDecoration: 'none', border: '1px solid rgba(255,255,255,0.15)', display: 'inline-block' }}>
              View Pricing
            </Link>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, marginTop: '1.5rem' }}>14-day free trial · No credit card required</p>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#f9fafb' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: DARK }}>Everything your school needs</h2>
            <p style={{ color: '#6b7280', fontSize: '1.05rem', marginTop: 8 }}>One platform — website, operations, and analytics.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} style={{ background: '#fff', borderRadius: 14, padding: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: 'rgba(30,58,110,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <Icon style={{ width: 22, height: 22, color: NAVY }} />
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: DARK, marginBottom: 8 }}>{title}</h3>
                <p style={{ color: '#6b7280', fontSize: '0.9rem', lineHeight: 1.65 }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING PREVIEW ── */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#fff' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: DARK }}>Simple, transparent pricing</h2>
            <p style={{ color: '#6b7280', fontSize: '1.05rem', marginTop: 8 }}>Pay monthly, cancel anytime. Prices in Ghanaian Cedis.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            {PLANS.map(p => (
              <div key={p.name} style={{ borderRadius: 16, border: p.popular ? `2px solid ${GOLD}` : '1px solid #e5e7eb', padding: '2rem', position: 'relative', boxShadow: p.popular ? '0 8px 32px rgba(200,150,12,0.15)' : 'none' }}>
                {p.popular && (
                  <div style={{ position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)', backgroundColor: GOLD, color: '#fff', fontSize: 11, fontWeight: 800, padding: '4px 16px', borderRadius: 999, letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>MOST POPULAR</div>
                )}
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: DARK }}>{p.name}</h3>
                <div style={{ margin: '1rem 0' }}>
                  <span style={{ fontSize: '2.2rem', fontWeight: 900, color: GOLD }}>GHS {p.price}</span>
                  <span style={{ color: '#9ca3af', fontSize: 14 }}>/month</span>
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: '1.5rem 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {p.features.map(f => (
                    <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', color: '#374151' }}>
                      <CheckCircle style={{ width: 16, height: 16, color: NAVY, flexShrink: 0 }} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/register" style={{ display: 'block', textAlign: 'center', backgroundColor: p.popular ? GOLD : 'transparent', color: p.popular ? '#fff' : NAVY, border: `2px solid ${p.popular ? GOLD : NAVY}`, borderRadius: 9, padding: '11px 0', fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>
                  Start with {p.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ background: `linear-gradient(135deg, ${DARK}, ${NAVY})`, padding: '5rem 2rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', marginBottom: 16 }}>Ready to get started?</h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 32, fontSize: '1.05rem' }}>Join schools already growing with Torrential EduBase.</p>
        <Link to="/register" style={{ backgroundColor: GOLD, color: '#fff', padding: '14px 36px', borderRadius: 10, fontWeight: 800, fontSize: 15, textDecoration: 'none', display: 'inline-block' }}>
          Register Your School Today →
        </Link>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ backgroundColor: '#111', padding: '2rem', textAlign: 'center', color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>
        © {new Date().getFullYear()} Torrential EduBase · Built by{' '}
        <span style={{ color: GOLD, fontWeight: 600 }}>Torrential Technologies</span>
      </footer>
    </div>
  );
}
