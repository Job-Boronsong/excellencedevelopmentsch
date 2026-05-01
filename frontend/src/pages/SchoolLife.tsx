import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getSchoolLife } from '../api';
import { useTenant } from '../contexts/TenantContext';
import { Calendar, MapPin, Clock, ChevronRight } from 'lucide-react';
import type { GalleryCategory, Event } from '../types';

const P  = 'var(--school-primary, #012a4a)';
const PL = 'var(--school-primary-light, #013a63)';
const S  = 'var(--school-secondary, #c8960c)';
const WRAP = { maxWidth: '1100px', margin: '0 auto' } as const;

function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '40vh' }}>
      <div className="spinner" />
    </div>
  );
}

export default function SchoolLife() {
  const { schoolApiBase } = useTenant();
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    getSchoolLife(schoolApiBase)
      .then(r => { setCategories(r.data.categories); setEvents(r.data.events); setLoading(false); })
      .catch(() => setLoading(false));
  }, [schoolApiBase]);

  if (loading) return <Spinner />;

  return (
    <div className="fade-up">

      {/* ══════════ HERO ══════════ */}
      <section style={{ background: `linear-gradient(135deg, ${P} 0%, ${PL} 60%, ${P} 100%)`, paddingTop: '5rem', paddingBottom: '5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '380px', height: '380px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.08)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${S}22 1px, transparent 1px)`, backgroundSize: '28px 28px', pointerEvents: 'none' }} />

        <div className="rw" style={{ ...WRAP, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.4)' }} className="hover:text-white transition-colors">Home</Link>
            <ChevronRight style={{ width: 14, height: 14 }} />
            <span style={{ color: S }}>School Life</span>
          </div>

          <div className="rg-hero resp-gap" style={{ alignItems: 'center' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '999px', padding: '0.35rem 1rem', marginBottom: '1.5rem' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: S, display: 'inline-block' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: S, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Beyond the Classroom</span>
              </div>
              <h1 className="hero-title" style={{ fontSize: '3.5rem', fontWeight: 900, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
                School<br /><span style={{ color: S }}>Life</span>
              </h1>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, maxWidth: '420px' }}>
                Explore the vibrant life at our school — events, sports, arts, and memorable moments that shape our community.
              </p>
            </div>

            <div className="rg4" style={{ gap: '1rem' }}>
              {[
                { n: events.length || '0', label: 'Upcoming Events' },
                { n: categories.length || '0', label: 'Activity Areas' },
                { n: categories.reduce((s, c) => s + c.images.length, 0) || '0', label: 'Photos' },
                { n: '✦', label: 'School Memories' },
              ].map(({ n, label }) => (
                <div key={label} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '16px', padding: '1.5rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>{n}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ MAIN CONTENT ══════════ */}
      <div className="rw" style={{ ...WRAP, paddingTop: '4rem', paddingBottom: '5rem' }}>

        {/* ── Upcoming Events ── */}
        {events.length > 0 && (
          <section style={{ marginBottom: '4rem' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: S, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.6rem' }}>Calendar</p>
            <h2 style={{ fontSize: '2rem', fontWeight: 900, color: P, letterSpacing: '-0.01em', marginBottom: '2rem' }}>Upcoming Events</h2>
            <div className="rg3" style={{ gap: '1.25rem' }}>
              {events.map(ev => (
                <div key={ev.id} style={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid #e5e7eb', background: '#fff', display: 'flex', flexDirection: 'column', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem 1.5rem', background: P }}>
                    <div style={{ width: '52px', height: '52px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0, backgroundColor: S }}>
                      <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--school-secondary-font, #111827)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {new Date(ev.date).toLocaleDateString('en-GB', { month: 'short' })}
                      </span>
                      <span style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--school-secondary-font, #111827)', lineHeight: 1 }}>{new Date(ev.date).getDate()}</span>
                    </div>
                    <h5 style={{ color: '#fff', fontWeight: 700, fontSize: '15px', lineHeight: 1.4 }}>{ev.title}</h5>
                  </div>
                  <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                    {ev.time && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '13px', color: '#555' }}>
                        <Clock style={{ width: 14, height: 14, color: S, flexShrink: 0 }} />
                        <span>{ev.time}</span>
                      </div>
                    )}
                    {ev.location && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '13px', color: '#555' }}>
                        <MapPin style={{ width: 14, height: 14, color: S, flexShrink: 0 }} />
                        <span>{ev.location}</span>
                      </div>
                    )}
                    {ev.description && (
                      <p style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.65, marginTop: '0.25rem' }}>
                        {ev.description.slice(0, 100)}{ev.description.length > 100 ? '…' : ''}
                      </p>
                    )}
                    {ev.slug && (
                      <div style={{ marginTop: 'auto', paddingTop: '0.875rem' }}>
                        <Link to={`/school-life/events/${ev.slug}`}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '13px', fontWeight: 700, color: S, textDecoration: 'none' }}>
                          More details <ChevronRight style={{ width: 14, height: 14 }} />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Gallery by category ── */}
        {categories.map(cat => cat.images.length > 0 && (
          <section key={cat.id} style={{ marginBottom: '3.5rem' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: S, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>{cat.name}</p>
            {cat.description && <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '1.5rem', lineHeight: 1.7 }}>{cat.description}</p>}
            <div className="rg4" style={{ gap: '0.875rem' }}>
              {cat.images.map(img => (
                <div key={img.id} style={{ position: 'relative', height: '200px', borderRadius: '14px', overflow: 'hidden', cursor: 'pointer' }}
                  onClick={() => setLightbox(img.image)}>
                  <img src={img.image} alt={img.title || cat.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.08)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')} />
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.3s', background: 'rgba(0,0,0,0.55)' }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '0')}>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>View</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* Empty state */}
        {categories.length === 0 && events.length === 0 && (
          <div style={{ textAlign: 'center', padding: '5rem 0', color: '#9ca3af' }}>
            <Calendar style={{ width: 48, height: 48, margin: '0 auto 1rem', opacity: 0.3 }} />
            <p style={{ fontSize: '16px' }}>School life content coming soon.</p>
          </div>
        )}
      </div>

      {/* ══════════ LIGHTBOX ══════════ */}
      {lightbox && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', backgroundColor: 'rgba(0,0,0,0.9)' }}
          onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Gallery" style={{ maxHeight: '85vh', maxWidth: '90vw', borderRadius: '16px', objectFit: 'contain' }} />
        </div>
      )}
    </div>
  );
}
