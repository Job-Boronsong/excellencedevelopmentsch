import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getNews } from '../api';
import { useTenant } from '../contexts/TenantContext';
import { ArrowRight, Calendar, ChevronRight } from 'lucide-react';
import type { News as NewsType, Event } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';
const WRAP = { maxWidth: '1100px', margin: '0 auto' } as const;

function formatDate(d: string, opts: Intl.DateTimeFormatOptions) {
  return new Date(d).toLocaleDateString('en-GB', opts);
}

function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '40vh' }}>
      <div className="spinner" />
    </div>
  );
}

export default function News() {
  const { schoolApiBase } = useTenant();
  const [posts, setPosts] = useState<NewsType[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getNews(schoolApiBase)
      .then(r => { setPosts(r.data.posts || []); setEvents(r.data.events || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [schoolApiBase]);

  if (loading) return <Spinner />;

  const featured = posts.find(p => p.is_featured);
  const rest = posts.filter(p => !p.is_featured);

  return (
    <div className="fade-up">

      {/* ══════════ HERO ══════════ */}
      <section style={{ background: `linear-gradient(135deg, ${DARK} 0%, #0a1a1a 60%, #122828 100%)`, paddingTop: '5rem', paddingBottom: '5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '380px', height: '380px', borderRadius: '50%', border: '1px solid rgba(13,148,136,0.12)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(13,148,136,0.07) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

        <div className="rw" style={{ ...WRAP, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.4)' }} className="hover:text-white transition-colors">Home</Link>
            <ChevronRight style={{ width: 14, height: 14 }} />
            <span style={{ color: T }}>News &amp; Events</span>
          </div>

          <div className="rg-hero resp-gap" style={{ alignItems: 'center' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(13,148,136,0.12)', border: '1px solid rgba(13,148,136,0.25)', borderRadius: '999px', padding: '0.35rem 1rem', marginBottom: '1.5rem' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: T, display: 'inline-block' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: T, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Stay Informed</span>
              </div>
              <h1 className="hero-title" style={{ fontSize: '3.5rem', fontWeight: 900, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
                News &amp;<br /><span style={{ color: T }}>Events</span>
              </h1>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, maxWidth: '400px' }}>
                The latest happenings, announcements, and upcoming events at Torrential Academy.
              </p>
            </div>

            <div className="rg4" style={{ gap: '1rem' }}>
              {[
                { n: posts.length || '0', label: 'News Articles' },
                { n: events.length || '0', label: 'Upcoming Events' },
                { n: posts.filter(p => p.is_featured).length || '0', label: 'Featured Stories' },
                { n: new Date().getFullYear().toString(), label: 'Current Year' },
              ].map(({ n, label }) => (
                <div key={label} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(13,148,136,0.18)', borderRadius: '16px', padding: '1.5rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>{n}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ CONTENT ══════════ */}
      <section style={{ backgroundColor: '#f8fafb', paddingTop: '4rem', paddingBottom: '5rem' }}>
        <div className="rw" style={WRAP}>
          <div className="rg-news" style={{ gap: '3rem', alignItems: 'start' }}>

            {/* ── News column ── */}
            <div>
              {/* Featured */}
              {featured && (
                <div style={{ background: '#fff', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 4px 24px rgba(15,32,32,0.08)', marginBottom: '2rem' }}>
                  <div style={{ height: '4px', background: T }} />
                  <div style={{ padding: '2.25rem 2.5rem 2.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                      <span style={{ display: 'inline-block', padding: '0.3rem 0.9rem', borderRadius: '999px', fontSize: '12px', fontWeight: 800, backgroundColor: T, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Featured</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '13px', color: '#9ca3af' }}>
                        <Calendar style={{ width: 13, height: 13 }} />
                        {formatDate(featured.published, { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: DARK, lineHeight: 1.25, letterSpacing: '-0.01em', marginBottom: '1rem' }}>{featured.title}</h2>
                    <p style={{ fontSize: '15px', color: '#6b7280', lineHeight: 1.8, marginBottom: '1.75rem' }}>
                      {featured.content.slice(0, 240)}…
                    </p>
                    <Link
                      to={`/news/${featured.slug}`}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '14px', fontWeight: 700, color: T, textDecoration: 'none' }}
                    >
                      Read Full Story <ArrowRight style={{ width: 16, height: 16 }} />
                    </Link>
                  </div>
                </div>
              )}

              {/* Regular posts */}
              {rest.length > 0 && (
                <>
                  {rest.length > 0 && featured && (
                    <p style={{ fontSize: '13px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1.25rem' }}>More Stories</p>
                  )}
                  <div className="rg2" style={{ gap: '1.25rem' }}>
                    {rest.map(post => (
                      <Link
                        key={post.id}
                        to={`/news/${post.slug}`}
                        style={{ display: 'block', background: '#fff', borderRadius: '18px', padding: '1.75rem', boxShadow: '0 2px 12px rgba(15,32,32,0.06)', textDecoration: 'none', borderBottom: `3px solid transparent`, transition: 'box-shadow 0.2s' }}
                        className="hover:shadow-md"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '12px', color: '#9ca3af', marginBottom: '0.75rem' }}>
                          <Calendar style={{ width: 12, height: 12 }} />
                          {formatDate(post.published, { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                        <h3 style={{ fontWeight: 800, fontSize: '16px', color: DARK, lineHeight: 1.4, marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{post.title}</h3>
                        <p style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.7, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '1.25rem' }}>{post.content}</p>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '13px', fontWeight: 700, color: T }}>
                          Read More <ArrowRight style={{ width: 14, height: 14 }} />
                        </span>
                      </Link>
                    ))}
                  </div>
                </>
              )}

              {posts.length === 0 && (
                <div style={{ textAlign: 'center', padding: '5rem 0', color: '#9ca3af' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📰</div>
                  <p style={{ fontSize: '16px' }}>No news posts yet. Check back soon!</p>
                </div>
              )}
            </div>

            {/* ── Events sidebar ── */}
            <div className="resp-sticky" style={{ position: 'sticky', top: '100px' }}>
              <div style={{ background: '#fff', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(15,32,32,0.07)' }}>
                <div style={{ background: DARK, padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Calendar style={{ width: 18, height: 18, color: T }} />
                  <h3 style={{ fontWeight: 800, fontSize: '15px', color: '#fff' }}>Upcoming Events</h3>
                </div>
                <div style={{ padding: '1.5rem' }}>
                  {events.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      {events.map((ev, i) => (
                        <div key={ev.id}>
                          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                            <div style={{ width: '52px', height: '52px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0, backgroundColor: 'rgba(13,148,136,0.08)', border: `1px solid rgba(13,148,136,0.2)` }}>
                              <span style={{ fontSize: '10px', fontWeight: 800, color: T, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                {formatDate(ev.date, { month: 'short' })}
                              </span>
                              <span style={{ fontSize: '1.25rem', fontWeight: 900, color: DARK, lineHeight: 1 }}>{new Date(ev.date).getDate()}</span>
                            </div>
                            <div>
                              <h4 style={{ fontWeight: 700, fontSize: '14px', color: DARK, lineHeight: 1.4, marginBottom: '0.3rem' }}>{ev.title}</h4>
                              {ev.description && (
                                <p style={{ fontSize: '12px', color: '#6b7280', lineHeight: 1.6 }}>{ev.description.slice(0, 100)}</p>
                              )}
                            </div>
                          </div>
                          {i < events.length - 1 && <div style={{ height: '1px', backgroundColor: '#f3f4f6', marginTop: '1.25rem' }} />}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: '14px', color: '#9ca3af', fontStyle: 'italic', textAlign: 'center', padding: '1.5rem 0' }}>No upcoming events scheduled.</p>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
