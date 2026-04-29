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
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-full text-sm font-semibold text-white shadow-lg"
          style={{ backgroundColor: '#25d366' }}
        >
          📲 WhatsApp
        </a>
      )}
    </footer>
  );
}
