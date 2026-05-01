import { useState, useEffect, type ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail } from 'lucide-react';
import { getFooter, subscribeNewsletter } from '../api';
import { useTenant } from '../contexts/TenantContext';
import type { FooterData } from '../types';

const SOCIAL_ICONS: Record<string, ReactElement> = {
  Fb: (
    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  In: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  ),
  Tw: (
    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  Yt: (
    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
      <polygon fill="white" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" />
    </svg>
  ),
};

function SocialLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      title={label}
      className="w-9 h-9 rounded-lg flex items-center justify-center text-white transition-colors"
      style={{ backgroundColor: 'rgba(255,255,255,0.07)' }}
      onMouseEnter={e => { (e.currentTarget).style.backgroundColor = 'var(--school-secondary, #c8960c)'; }}
      onMouseLeave={e => { (e.currentTarget).style.backgroundColor = 'rgba(255,255,255,0.07)'; }}
    >
      {SOCIAL_ICONS[label] ?? <span className="text-xs font-bold">{label}</span>}
    </a>
  );
}

const DEFAULT_LINKS = [
  { title: 'Home', url: '/' },
  { title: 'About', url: '/about' },
  { title: 'Academics', url: '/academics' },
  { title: 'Admissions', url: '/admissions' },
  { title: 'News & Events', url: '/news' },
  { title: 'Gallery', url: '/gallery' },
  { title: 'Contact Us', url: '/contact' },
];

export default function Footer() {
  const { schoolApiBase } = useTenant();
  const [data, setData] = useState<FooterData | null>(null);
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const [subDone, setSubDone] = useState(false);

  useEffect(() => {
    getFooter(schoolApiBase).then(r => setData(r.data)).catch(() => {});
  }, [schoolApiBase]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await subscribeNewsletter(schoolApiBase, email);
      setSubMsg('Thank you! You are subscribed.');
      setSubDone(true);
      setEmail('');
    } catch {
      setSubMsg('Could not subscribe. Please try again.');
    }
  };

  const logoSrc = (data as any)?.logo_url || '/logo.png';
  const links = DEFAULT_LINKS;

  return (
    <footer style={{ backgroundColor: 'var(--school-primary, #012a4a)', color: '#9ca3af', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
      <div className="footer-inner" style={{ maxWidth: '1100px', margin: '0 auto', padding: '3.5rem 3rem 1.5rem' }}>
        <div className="rg-footer" style={{ gap: '2.5rem', marginBottom: '2.5rem' }}>

          {/* Brand */}
          <div className="footer-brand">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div style={{ width: 40, height: 40, overflow: 'hidden', flexShrink: 0 }}>
                <img
                  src={logoSrc}
                  alt={data?.school_name || 'School'}
                  style={{ width: 40, height: 65, objectFit: 'cover', objectPosition: 'top center' }}
                  onError={e => { (e.currentTarget as HTMLImageElement).src = '/logo.png'; }}
                />
              </div>
              <div className="leading-tight">
                <span className="block text-white font-bold text-sm">{data?.school_name || 'Torrential'}</span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--school-secondary, #c8960c)' }}>EduBase</span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed mb-5 text-gray-400">
              {data?.description || 'Nurturing minds and building character for the next generation of leaders in Ghana.'}
            </p>
            <div className="flex gap-2">
              {data?.facebook && <SocialLink href={data.facebook} label="Fb" />}
              {data?.instagram && <SocialLink href={data.instagram} label="In" />}
              {data?.twitter && <SocialLink href={data.twitter} label="Tw" />}
              {data?.youtube && <SocialLink href={data.youtube} label="Yt" />}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2.5">
              {links.map((l, i) => (
                <li key={i}>
                  <Link
                    to={l.url}
                    className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span style={{ color: 'var(--school-secondary, #c8960c)' }}>›</span> {l.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Get in Touch</h4>
            <ul className="space-y-3.5">
              {(data?.address || !data) && (
                <li className="flex items-start gap-2.5 text-sm">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--school-secondary, #c8960c)' }} />
                  <span>{data?.address || 'Accra, Greater Accra, Ghana'}</span>
                </li>
              )}
              {(data?.phone || !data) && (
                <li className="flex items-center gap-2.5 text-sm">
                  <Phone className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--school-secondary, #c8960c)' }} />
                  <span>{data?.phone || '+233 24 000 0000'}</span>
                </li>
              )}
              {data?.email && (
                <li className="flex items-center gap-2.5 text-sm">
                  <Mail className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--school-secondary, #c8960c)' }} />
                  <span>{data.email}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="footer-newsletter">
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Newsletter</h4>
            <p className="text-sm text-gray-400 mb-4">Get school updates, news, and announcements delivered to your inbox.</p>
            {subDone ? (
              <p className="text-sm font-medium" style={{ color: 'var(--school-secondary, #c8960c)' }}>{subMsg}</p>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className="outline-none text-white"
                  style={{ width: '100%', backgroundColor: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '0.5rem', padding: '0.75rem 1rem', fontSize: '14px' }}
                />
                <button
                  type="submit"
                  className="font-semibold text-white transition-colors"
                  style={{ width: '100%', backgroundColor: 'var(--school-secondary, #c8960c)', color: 'var(--school-secondary-font, #fff)', borderRadius: '0.5rem', padding: '0.75rem 1rem', fontSize: '14px', border: 'none', cursor: 'pointer' }}
                  onMouseEnter={e => { (e.currentTarget).style.opacity = '0.85'; }}
                  onMouseLeave={e => { (e.currentTarget).style.opacity = '1'; }}
                >
                  Subscribe
                </button>
                {subMsg && !subDone && <p className="text-xs text-red-400">{subMsg}</p>}
              </form>
            )}
          </div>
        </div>

        {/* Map */}
        {data?.map_embed && (
          <div style={{ marginBottom: '2rem', borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div
              dangerouslySetInnerHTML={{ __html: data.map_embed }}
              className="[&>iframe]:w-full [&>iframe]:block"
              style={{ display: 'block', height: '220px', overflow: 'hidden' }}
            />
          </div>
        )}

        {/* Bottom */}
        <div
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', fontSize: '12px', color: '#6b7280', flexWrap: 'wrap' }}
        >
          <span>
            {data?.copyright_text || `© ${new Date().getFullYear()} Torrential Academy. All rights reserved.`}
          </span>
          <span>
            Built by <span style={{ color: 'var(--school-secondary, #c8960c)', fontWeight: 600 }}>Torrential Technologies</span>
          </span>
        </div>
      </div>

      {/* WhatsApp float button */}
      {data?.whatsapp && (
        <a
          href={`https://wa.me/${data.whatsapp.replace(/\D/g, '')}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-6 right-6 z-50 flex items-center justify-center rounded-full"
          style={{ width: 58, height: 58, backgroundColor: '#25d366', boxShadow: '0 4px 20px rgba(37,211,102,0.45)' }}
        >
          <svg viewBox="0 0 24 24" width="28" height="28" fill="white" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </a>
      )}
    </footer>
  );
}
