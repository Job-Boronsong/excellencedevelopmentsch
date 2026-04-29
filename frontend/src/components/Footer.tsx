import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, MapPin, Phone, Mail } from 'lucide-react';
import { getFooter, subscribeNewsletter } from '../api';
import type { FooterData } from '../types';

const SocialIcons = {
  Facebook: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
    </svg>
  ),
  Instagram: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
    </svg>
  ),
  Twitter: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  ),
  Youtube: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12z"/>
    </svg>
  ),
};

export default function Footer() {
  const [footer, setFooter] = useState<FooterData | null>(null);
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');

  useEffect(() => {
    getFooter().then(r => setFooter(r.data)).catch(() => {});
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await subscribeNewsletter(email);
      setSubMsg(r.data.message);
      setEmail('');
    } catch {
      setSubMsg('Something went wrong. Try again.');
    }
  };

  const defaultLinks = [
    { title: 'About Us', url: '/about' },
    { title: 'Academics', url: '/academics' },
    { title: 'Admissions', url: '/admissions' },
    { title: 'School Life', url: '/school-life' },
    { title: 'Latest News', url: '/news' },
  ];

  const quickLinks = footer?.quick_links?.length ? footer.quick_links : defaultLinks;

  return (
    <footer style={{ backgroundColor: '#152020', color: '#94a3a8', borderTop: '1px solid rgba(15,118,110,0.3)' }}>
      <div className="max-w-7xl mx-auto px-4 pt-16 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                   style={{ background: '#6fbfb8' }}>
                <BookOpen className="w-5 h-5" style={{ color: '#1e2a2a' }} />
              </div>
              <div className="leading-tight">
                <span className="block text-white font-bold text-sm">{footer?.school_name || 'Excellence &'}</span>
                <span className="block text-xs font-semibold uppercase tracking-wider" style={{ color: '#6fbfb8' }}>Development School</span>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-4" style={{ color: '#94a3a8' }}>
              {footer?.description || 'Nurturing minds, building character, and empowering the next generation of leaders in Ghana since 2009.'}
            </p>
            <div className="flex gap-3">
              {([
                { url: footer?.facebook, Icon: SocialIcons.Facebook },
                { url: footer?.instagram, Icon: SocialIcons.Instagram },
                { url: footer?.twitter, Icon: SocialIcons.Twitter },
                { url: footer?.youtube, Icon: SocialIcons.Youtube },
              ] as { url: string | undefined; Icon: () => JSX.Element }[]).filter(s => s.url).map(({ url, Icon }, i) => (
                <a key={i} href={url} target="_blank" rel="noreferrer"
                   className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
                   style={{ backgroundColor: '#1e2a2a', color: '#fff' }}
                   onMouseEnter={e => { (e.currentTarget).style.backgroundColor = '#6fbfb8'; (e.currentTarget).style.color = '#1e2a2a'; }}
                   onMouseLeave={e => { (e.currentTarget).style.backgroundColor = '#1e2a2a'; (e.currentTarget).style.color = '#fff'; }}>
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="text-white font-bold mb-5">Quick Links</h5>
            <ul className="space-y-3">
              {quickLinks.map((link, i) => (
                <li key={i}>
                  <Link to={link.url} className="text-sm flex items-center gap-2 transition-colors"
                        style={{ color: '#94a3a8' }}
                        onMouseEnter={e => { (e.currentTarget).style.color = '#6fbfb8'; }}
                        onMouseLeave={e => { (e.currentTarget).style.color = '#94a3a8'; }}>
                    <span style={{ color: '#6fbfb8' }}>›</span> {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h5 className="text-white font-bold mb-5">Contact Us</h5>
            <ul className="space-y-4">
              {footer?.address && (
                <li className="flex items-start gap-3 text-sm">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#6fbfb8' }} />
                  <span>{footer.address}</span>
                </li>
              )}
              {footer?.phone && (
                <li className="flex items-center gap-3 text-sm">
                  <Phone className="w-4 h-4 flex-shrink-0" style={{ color: '#6fbfb8' }} />
                  <span>{footer.phone}</span>
                </li>
              )}
              {footer?.email && (
                <li className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 flex-shrink-0" style={{ color: '#6fbfb8' }} />
                  <span>{footer.email}</span>
                </li>
              )}
              {!footer && (
                <>
                  <li className="flex items-center gap-3 text-sm">
                    <MapPin className="w-4 h-4 flex-shrink-0" style={{ color: '#6fbfb8' }} />
                    <span>Accra, Greater Accra, Ghana</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 flex-shrink-0" style={{ color: '#6fbfb8' }} />
                    <span>+233 24 000 0000</span>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h5 className="text-white font-bold mb-5">Newsletter</h5>
            <p className="text-sm mb-4" style={{ color: '#94a3a8' }}>Subscribe to receive school updates and news directly.</p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                className="w-full px-4 py-3 rounded-xl text-sm outline-none focus:ring-2"
                style={{ backgroundColor: '#1e2a2a', border: '1px solid rgba(111,191,184,0.2)', color: '#fff' }}
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-sm transition-all"
                style={{ background: '#6fbfb8', color: '#1e2a2a' }}
                onMouseEnter={e => { (e.currentTarget).style.background = '#34d399'; }}
                onMouseLeave={e => { (e.currentTarget).style.background = '#6fbfb8'; }}
              >
                Subscribe
              </button>
              {subMsg && <p className="text-xs" style={{ color: '#6fbfb8' }}>{subMsg}</p>}
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs"
             style={{ borderTop: '1px solid rgba(111,191,184,0.1)', color: '#64748b' }}>
          <span>{footer?.copyright_text || `© ${new Date().getFullYear()} Excellence & Development School. All rights reserved.`}</span>
          <div className="flex gap-5">
            <a href="#" className="hover:text-teal-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-teal-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>

      {/* WhatsApp float */}
      {footer?.whatsapp && (
        <a
          href={`https://wa.me/${footer.whatsapp}`}
          target="_blank"
          rel="noreferrer"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-full font-bold text-sm transition-all hover:scale-105 text-white"
          style={{ background: '#25d366', boxShadow: '0 6px 20px rgba(37,211,102,0.4)' }}
        >
          📲 WhatsApp Us
        </a>
      )}
    </footer>
  );
}
