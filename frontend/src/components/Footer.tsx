import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, MapPin, Phone, Mail } from 'lucide-react';
import { getFooter, subscribeNewsletter } from '../api';
import type { FooterData } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';
const DARK2 = '#152828';

function SocialLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-white transition-colors"
      style={{ backgroundColor: 'rgba(255,255,255,0.07)' }}
      onMouseEnter={e => { (e.currentTarget).style.backgroundColor = T; }}
      onMouseLeave={e => { (e.currentTarget).style.backgroundColor = 'rgba(255,255,255,0.07)'; }}
    >
      {label}
    </a>
  );
}

const DEFAULT_LINKS = [
  { title: 'About Us', url: '/about' },
  { title: 'Academics', url: '/academics' },
  { title: 'Admissions', url: '/admissions' },
  { title: 'News & Events', url: '/news' },
  { title: 'Gallery', url: '/gallery' },
  { title: 'Contact Us', url: '/contact' },
];

export default function Footer() {
  const [data, setData] = useState<FooterData | null>(null);
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const [subDone, setSubDone] = useState(false);

  useEffect(() => {
    getFooter().then(r => setData(r.data)).catch(() => {});
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await subscribeNewsletter(email);
      setSubMsg('Thank you! You are subscribed.');
      setSubDone(true);
      setEmail('');
    } catch {
      setSubMsg('Could not subscribe. Please try again.');
    }
  };

  const links = data?.quick_links?.length ? data.quick_links : DEFAULT_LINKS;

  return (
    <footer style={{ backgroundColor: DARK, color: '#9ca3af', borderTop: `1px solid rgba(13,148,136,0.2)` }}>
      <div className="max-w-7xl mx-auto px-4 pt-14 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">

          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: T }}>
                <BookOpen className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="leading-tight">
                <span className="block text-white font-bold text-sm">{data?.school_name || 'Excellence &'}</span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider" style={{ color: T }}>Development School</span>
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
                    <span style={{ color: T }}>›</span> {l.title}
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
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: T }} />
                  <span>{data?.address || 'Accra, Greater Accra, Ghana'}</span>
                </li>
              )}
              {(data?.phone || !data) && (
                <li className="flex items-center gap-2.5 text-sm">
                  <Phone className="w-4 h-4 flex-shrink-0" style={{ color: T }} />
                  <span>{data?.phone || '+233 24 000 0000'}</span>
                </li>
              )}
              {data?.email && (
                <li className="flex items-center gap-2.5 text-sm">
                  <Mail className="w-4 h-4 flex-shrink-0" style={{ color: T }} />
                  <span>{data.email}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Newsletter</h4>
            <p className="text-sm text-gray-400 mb-4">Get school updates, news, and announcements delivered to your inbox.</p>
            {subDone ? (
              <p className="text-sm font-medium" style={{ color: T }}>{subMsg}</p>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm outline-none text-white"
                  style={{ backgroundColor: DARK2, border: '1px solid rgba(13,148,136,0.25)' }}
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg text-sm font-semibold transition-colors text-white"
                  style={{ backgroundColor: T }}
                  onMouseEnter={e => { (e.currentTarget).style.backgroundColor = '#0f766e'; }}
                  onMouseLeave={e => { (e.currentTarget).style.backgroundColor = T; }}
                >
                  Subscribe
                </button>
                {subMsg && !subDone && <p className="text-xs text-red-400">{subMsg}</p>}
              </form>
            )}
          </div>
        </div>

        {/* Bottom */}
        <div
          className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          <span>
            {data?.copyright_text || `© ${new Date().getFullYear()} Excellence & Development School. All rights reserved.`}
          </span>
          <Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link>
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
