import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAbout } from '../api';
import { useTenant } from '../contexts/TenantContext';
import { ChevronRight, ChevronLeft, Star } from 'lucide-react';
import type { AboutPage as AboutData, Testimonial } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';
const WRAP = { maxWidth: '1100px', margin: '0 auto' } as const;
const SEC_PAD = { paddingTop: '5rem', paddingBottom: '5rem' } as const;

function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div className="spinner" />
    </div>
  );
}

export default function About() {
  const { schoolApiBase } = useTenant();
  const [about, setAbout] = useState<AboutData | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [tPage, setTPage] = useState(0);

  useEffect(() => {
    getAbout(schoolApiBase)
      .then(r => { setAbout(r.data.about); setTestimonials(r.data.testimonials || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [schoolApiBase]);

  if (loading) return <Spinner />;

  return (
    <div className="fade-up">

      {/* ══════════ HERO ══════════ */}
      <section style={{ background: `linear-gradient(135deg, ${DARK} 0%, #0a1a1a 60%, #122828 100%)`, paddingTop: '5rem', paddingBottom: '5rem', position: 'relative', overflow: 'hidden' }}>
        {/* Decorative ring */}
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '380px', height: '380px', borderRadius: '50%', border: '1px solid rgba(13,148,136,0.12)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '260px', height: '260px', borderRadius: '50%', border: '1px solid rgba(13,148,136,0.08)', pointerEvents: 'none' }} />
        {/* Dot grid */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(13,148,136,0.08) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

        <div className="rw" style={{ ...WRAP, position: 'relative', zIndex: 1 }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', fontSize: '13px', color: 'rgba(255,255,255,0.45)' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.45)' }} className="hover:text-white transition-colors">Home</Link>
            <ChevronRight style={{ width: 14, height: 14 }} />
            <span style={{ color: T }}>About</span>
          </div>

          <div className="rg-hero resp-gap" style={{ alignItems: 'center' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(13,148,136,0.12)', border: '1px solid rgba(13,148,136,0.25)', borderRadius: '999px', padding: '0.35rem 1rem', marginBottom: '1.5rem' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: T, display: 'inline-block' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: T, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Est. 2000</span>
              </div>
              <h1 className="hero-title" style={{ fontSize: '3.5rem', fontWeight: 900, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
                About Our<br /><span style={{ color: T }}>School</span>
              </h1>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.68)', lineHeight: 1.8, maxWidth: '420px' }}>
                Learn about our history, mission, and the people who make Torrential Academy a premier institution in Ghana.
              </p>
            </div>

            {/* Stats cluster */}
            <div className="rg4" style={{ gap: '1rem' }}>
              {[
                { n: '2000', label: 'Year Founded' },
                { n: '500+', label: 'Students Enrolled' },
                { n: '50+', label: 'Dedicated Educators' },
                { n: '98%', label: 'BECE Pass Rate' },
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

      {/* ══════════ OUR STORY ══════════ */}
      {about?.school_background && (
        <section style={{ backgroundColor: '#fff', ...SEC_PAD }}>
          <div className="rw" style={WRAP}>
            <div className="rg-editorial" style={{ gap: '3rem', alignItems: 'start' }}>
              {/* Left accent */}
              <div style={{ textAlign: 'center', paddingTop: '0.5rem' }}>
                <div style={{ fontSize: '6rem', fontWeight: 900, color: T, lineHeight: 1, opacity: 0.15, letterSpacing: '-0.04em' }}>OUR</div>
                <div style={{ width: '3px', height: '80px', backgroundColor: T, margin: '0.75rem auto', borderRadius: '2px', opacity: 0.6 }} />
                <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.12em' }}>Our Story</p>
              </div>
              {/* Right content */}
              <div>
                <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: DARK, marginBottom: '1.75rem', letterSpacing: '-0.01em', lineHeight: 1.2 }}>School Background</h2>
                <div style={{ color: '#4b5563', lineHeight: 1.9, fontSize: '16px' }}>
                  {about.school_background.split('\n').filter(p => p.trim()).map((p, i) => (
                    <p key={i} style={{ marginBottom: '1rem' }}>{p}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ══════════ MISSION / VISION / VALUES ══════════ */}
      {about && (
        <section style={{ backgroundColor: '#f0f9f8', ...SEC_PAD }}>
          <div className="rw" style={WRAP}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>What Drives Us</p>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: DARK, letterSpacing: '-0.01em' }}>Mission, Vision &amp; Values</h2>
            </div>

            <div className="rg3" style={{ gap: '1.5rem', maxWidth: '960px', margin: '0 auto' }}>
              {/* Mission */}
              <div style={{ background: '#fff', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(15,32,32,0.07)' }}>
                <div style={{ height: '4px', background: T }} />
                <div style={{ padding: '2rem 1.75rem 2.5rem' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'rgba(13,148,136,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                    <span style={{ fontSize: '18px', fontWeight: 900, color: T }}>M</span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: DARK, marginBottom: '0.75rem' }}>Mission</h3>
                  <p style={{ fontSize: '14px', color: '#6b7280', lineHeight: 1.8 }}>{about.mission || '—'}</p>
                </div>
              </div>

              {/* Vision */}
              <div style={{ background: DARK, borderRadius: '20px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(15,32,32,0.2)' }}>
                <div style={{ height: '4px', background: '#34d399' }} />
                <div style={{ padding: '2rem 1.75rem 2.5rem' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'rgba(52,211,153,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                    <span style={{ fontSize: '18px', fontWeight: 900, color: '#34d399' }}>V</span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#fff', marginBottom: '0.75rem' }}>Vision</h3>
                  <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.8 }}>{about.vision || '—'}</p>
                </div>
              </div>

              {/* Values */}
              <div style={{ background: '#fff', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(15,32,32,0.07)' }}>
                <div style={{ height: '4px', background: T }} />
                <div style={{ padding: '2rem 1.75rem 2.5rem' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'rgba(13,148,136,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                    <span style={{ fontSize: '18px', fontWeight: 900, color: T }}>C</span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: DARK, marginBottom: '0.75rem' }}>Core Values</h3>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {(about.core_values_list || []).map((v, i) => (
                      <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '14px', color: '#4b5563' }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: T, flexShrink: 0 }} />
                        {v}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ══════════ PROPRIETOR ══════════ */}
      {about?.proprietor_name && (
        <section style={{ background: `linear-gradient(135deg, ${DARK} 0%, #122828 100%)`, ...SEC_PAD, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(13,148,136,0.06) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />
          <div className="rw" style={{ ...WRAP, position: 'relative', zIndex: 1 }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>Leadership</p>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.01em' }}>Message from the Proprietor</h2>
            </div>

            <div style={{ maxWidth: '800px', margin: '0 auto', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(13,148,136,0.2)', borderRadius: '24px', padding: '3rem 3.5rem' }}>
              {/* Giant quote mark */}
              <div style={{ fontSize: '8rem', lineHeight: 0.8, fontFamily: 'Georgia, serif', color: T, opacity: 0.18, marginBottom: '1.5rem', userSelect: 'none' }}>"</div>

              <div style={{ fontSize: '17px', color: 'rgba(255,255,255,0.78)', lineHeight: 1.9, fontStyle: 'italic', marginBottom: '2.5rem' }}>
                {about.proprietor_message?.split('\n').filter(p => p.trim()).map((p, i) => (
                  <p key={i} style={{ marginBottom: '0.75rem' }}>{p}</p>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                {about.proprietor_photo && (
                  <img
                    src={about.proprietor_photo}
                    alt={about.proprietor_name}
                    style={{ width: '96px', height: '96px', borderRadius: '50%', objectFit: 'cover', objectPosition: 'top center', flexShrink: 0 }}
                  />
                )}
                <div>
                  <div style={{ fontWeight: 800, fontSize: '18px', color: '#fff' }}>{about.proprietor_name}</div>
                  <div style={{ fontSize: '13px', color: T, marginTop: '0.3rem' }}>Proprietor, Torrential Academy</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ══════════ WHY CHOOSE US ══════════ */}
      {about?.reasons_list && about.reasons_list.length > 0 && (
        <section style={{ backgroundColor: '#fff', ...SEC_PAD }}>
          <div className="rw" style={WRAP}>
            <div className="rg-why resp-gap" style={{ alignItems: 'center' }}>
              {/* Left heading */}
              <div>
                <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>Our Strengths</p>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 900, color: DARK, letterSpacing: '-0.02em', lineHeight: 1.15, marginBottom: '1.5rem' }}>Why Families Choose Us</h2>
                <p style={{ fontSize: '15px', color: '#6b7280', lineHeight: 1.8 }}>
                  We combine academic rigour with character development to produce well-rounded individuals ready for the world.
                </p>
                <div style={{ width: '48px', height: '4px', backgroundColor: T, borderRadius: '2px', marginTop: '2rem' }} />
              </div>

              {/* Right list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {about.reasons_list.map((r, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem', padding: '1.25rem 1.5rem', background: '#f8fafb', borderRadius: '14px', borderLeft: `3px solid ${T}` }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(13,148,136,0.1)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: '13px', fontWeight: 800, color: T }}>{i + 1}</span>
                    </div>
                    <p style={{ fontSize: '14px', color: '#374151', lineHeight: 1.7, marginTop: '0.1rem' }}>{r}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ══════════ TESTIMONIALS CAROUSEL ══════════ */}
      {testimonials.length > 0 && (() => {
        const PER_PAGE = 2;
        const totalPages = Math.ceil(testimonials.length / PER_PAGE);
        const visible = testimonials.slice(tPage * PER_PAGE, tPage * PER_PAGE + PER_PAGE);
        return (
          <section style={{ backgroundColor: '#f0f9f8', ...SEC_PAD }}>
            <div className="rw" style={WRAP}>
              {/* Header row */}
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.6rem' }}>What Parents Say</p>
                  <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: DARK, letterSpacing: '-0.01em' }}>Parent Testimonials</h2>
                </div>
                {totalPages > 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      onClick={() => setTPage(p => Math.max(0, p - 1))}
                      disabled={tPage === 0}
                      style={{ width: '40px', height: '40px', borderRadius: '50%', border: `2px solid ${tPage === 0 ? '#d1d5db' : T}`, background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: tPage === 0 ? 'not-allowed' : 'pointer', color: tPage === 0 ? '#d1d5db' : T, transition: 'all 0.2s' }}
                    >
                      <ChevronLeft style={{ width: 18, height: 18 }} />
                    </button>
                    <span style={{ fontSize: '13px', color: '#6b7280', minWidth: '60px', textAlign: 'center' }}>
                      {tPage + 1} / {totalPages}
                    </span>
                    <button
                      onClick={() => setTPage(p => Math.min(totalPages - 1, p + 1))}
                      disabled={tPage === totalPages - 1}
                      style={{ width: '40px', height: '40px', borderRadius: '50%', border: `2px solid ${tPage === totalPages - 1 ? '#d1d5db' : T}`, background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: tPage === totalPages - 1 ? 'not-allowed' : 'pointer', color: tPage === totalPages - 1 ? '#d1d5db' : T, transition: 'all 0.2s' }}
                    >
                      <ChevronRight style={{ width: 18, height: 18 }} />
                    </button>
                  </div>
                )}
              </div>

              {/* Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', maxWidth: '860px', margin: '0 auto' }}>
                {visible.map(t => (
                  <div key={t.id} style={{ background: '#fff', borderRadius: '20px', padding: '2rem 2rem 2.25rem', boxShadow: '0 2px 16px rgba(15,32,32,0.07)', borderTop: `3px solid ${T}` }}>
                    <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.25rem' }}>
                      {[1,2,3,4,5].map(s => <Star key={s} style={{ width: 15, height: 15, fill: '#f59e0b', color: '#f59e0b' }} />)}
                    </div>
                    <p style={{ fontSize: '15px', color: '#4b5563', lineHeight: 1.8, fontStyle: 'italic', marginBottom: '1.5rem' }}>"{t.message}"</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(13,148,136,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontWeight: 800, fontSize: '15px', color: T }}>{t.parent_name.charAt(0)}</span>
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '14px', color: DARK }}>{t.parent_name}</div>
                        {t.child_class && <div style={{ fontSize: '12px', color: T, marginTop: '0.15rem' }}>Parent — {t.child_class}</div>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dot indicators */}
              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setTPage(i)}
                      style={{ width: i === tPage ? '24px' : '8px', height: '8px', borderRadius: '999px', border: 'none', backgroundColor: i === tPage ? T : '#cbd5e1', cursor: 'pointer', transition: 'all 0.25s', padding: 0 }}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })()}

    </div>
  );
}
