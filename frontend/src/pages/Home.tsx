import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getHomepage } from '../api';
import { GraduationCap, Users, BookOpen, Trophy, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlide, HomepageSection, News, GalleryImage } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';

interface HomeData {
  slides: HeroSlide[];
  homepage: HomepageSection | null;
  featured_news: News[];
  gallery_preview: GalleryImage[];
}

const WHY_US = [
  { icon: GraduationCap, title: 'Academic Excellence', text: 'A rigorous, student-centred curriculum that prepares learners for top senior high schools across Ghana.' },
  { icon: Users, title: 'Caring Educators', text: 'Experienced, passionate teachers dedicated to the individual growth and success of every student.' },
  { icon: BookOpen, title: 'Holistic Development', text: 'Beyond academics — sport, arts, technology and values education for well-rounded individuals.' },
  { icon: Trophy, title: 'Modern Facilities', text: 'Science labs, computer labs, a well-stocked library, and safe recreational spaces for optimal learning.' },
];

function Spinner() {
  return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="spinner" />
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState<HomeData | null>(null);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHomepage()
      .then(r => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const slides = (data?.slides || []).filter(s => {
    const t = s.title?.trim() || '';
    return t.length > 8 && t.includes(' ');
  });

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setIdx(i => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  if (loading) return <Spinner />;

  const slide = slides[idx];
  const hp = data?.homepage;
  const news = data?.featured_news || [];
  const gallery = data?.gallery_preview || [];

  return (
    <div className="fade-up">

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden" style={{ minHeight: '100vh', backgroundColor: DARK }}>

        {/* Background image or gradient */}
        {slide ? (
          <div className="absolute inset-0">
            <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(120deg, rgba(15,32,32,0.97) 0%, rgba(15,32,32,0.85) 50%, rgba(15,32,32,0.5) 100%)' }} />
          </div>
        ) : (
          <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #0a1a1a 0%, #0f2828 50%, #112222 100%)' }} />
        )}

        {/* Decorative radial glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute" style={{ width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(13,148,136,0.12) 0%, transparent 70%)', top: '-10%', right: '-5%' }} />
          <div className="absolute" style={{ width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(13,148,136,0.07) 0%, transparent 70%)', bottom: '10%', left: '30%' }} />
        </div>

        {/* Decorative rings (top-right) */}
        <div className="absolute top-0 right-0 pointer-events-none" style={{ opacity: 0.12 }}>
          <svg width="520" height="520" viewBox="0 0 520 520" fill="none">
            <circle cx="420" cy="100" r="200" stroke="#0d9488" strokeWidth="1.5" />
            <circle cx="420" cy="100" r="280" stroke="#0d9488" strokeWidth="1" />
            <circle cx="420" cy="100" r="360" stroke="#0d9488" strokeWidth="0.5" />
          </svg>
        </div>

        {/* Dot grid pattern */}
        <div className="absolute inset-0 pointer-events-none" style={{ opacity: 0.04, backgroundImage: 'radial-gradient(circle, #5eead4 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        {/* Content */}
        <div className="relative z-10 w-full flex items-center" style={{ minHeight: '100vh', paddingTop: '5.5rem', paddingBottom: '4rem' }}>
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center" style={{ padding: '0 2.5rem' }}>

          {/* Left: Text */}
          <div>
            <div
              className="inline-flex items-center gap-3 rounded-full font-semibold mb-8"
              style={{ background: 'rgba(13,148,136,0.15)', border: '1px solid rgba(13,148,136,0.35)', color: '#5eead4', fontSize: '13px', padding: '10px 20px' }}
            >
              <span className="w-2 h-2 rounded-full animate-pulse flex-shrink-0" style={{ backgroundColor: '#34d399' }} />
              Admissions Open — 2025/2026
            </div>

            <h1 className="font-black text-white leading-[1.1] mb-6" style={{ fontSize: 'clamp(2.2rem,4.2vw,3.6rem)' }}>
              {slide ? slide.title : (
                <>
                  Empowering the<br />
                  <span style={{ color: T }}>Next Generation</span><br />
                  of Leaders
                </>
              )}
            </h1>

            <p className="text-lg leading-relaxed mb-10" style={{ color: 'rgba(255,255,255,0.68)', maxWidth: 500 }}>
              {slide?.subtitle?.trim().length > 5
                ? slide.subtitle
                : 'A premier school in Ghana dedicated to academic excellence, character development, and shaping well-rounded global citizens.'}
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/admissions"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  padding: '16px 32px', borderRadius: '12px', fontWeight: '700',
                  color: '#ffffff', backgroundColor: '#14b8a6',
                  boxShadow: '0 4px 24px rgba(13,148,136,0.55)',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#0d9488'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#14b8a6'; }}
              >
                Apply Now →
              </Link>
              <Link
                to="/about"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  padding: '16px 32px', borderRadius: '12px', fontWeight: '700',
                  color: '#ffffff', border: '2px solid rgba(255,255,255,0.35)',
                  background: 'rgba(255,255,255,0.08)', transition: 'all 0.2s'
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.15)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.55)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.35)'; }}
              >
                Discover Our School
              </Link>
            </div>


          </div>

          {/* Right: Visual card */}
          <div className="hidden lg:flex justify-center items-center">
            <div className="relative w-full max-w-sm">
              {/* Main card */}
              <div className="rounded-3xl overflow-hidden shadow-2xl" style={{ border: '1px solid rgba(13,148,136,0.25)', background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(8px)' }}>
                {slide ? (
                  <img src={slide.image} alt="School" className="w-full h-72 object-cover" />
                ) : (
                  <div className="w-full h-72 flex flex-col items-center justify-center gap-4" style={{ background: 'linear-gradient(135deg, rgba(13,148,136,0.15) 0%, rgba(13,148,136,0.05) 100%)' }}>
                    <GraduationCap className="w-16 h-16" style={{ color: T, opacity: 0.7 }} />
                    <p className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.5)' }}>Torrential Academy</p>
                  </div>
                )}
                <div style={{ padding: '1.25rem 1.5rem 3.5rem' }}>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: T, letterSpacing: '0.08em', marginBottom: '0.5rem' }}>Creche — JHS 3</p>
                  <p className="text-white font-bold" style={{ fontSize: '15px', lineHeight: '1.4', marginBottom: '0.5rem' }}>Quality education from early years to junior high</p>
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>Accra, Greater Accra Region, Ghana</p>
                </div>
              </div>

              {/* Floating stat badge */}
              <div
                className="absolute -top-4 -right-4 px-4 py-3 rounded-2xl text-center shadow-xl"
                style={{ background: T, minWidth: 100 }}
              >
                <div className="text-white font-black text-xl">50+</div>
                <div className="text-white text-[10px] font-medium opacity-85">Educators</div>
              </div>

              {/* Floating bottom badge */}
              <div
                className="absolute -bottom-4 -left-4 flex items-center gap-4 rounded-2xl shadow-xl"
                style={{ background: 'rgba(15,32,32,0.95)', border: '1px solid rgba(13,148,136,0.3)', padding: '14px 20px' }}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'rgba(13,148,136,0.2)' }}>
                  <Trophy className="w-5 h-5" style={{ color: T }} />
                </div>
                <div>
                  <div className="text-white font-bold" style={{ fontSize: '13px' }}>Top Performers</div>
                  <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>BECE 2024</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>

        {/* Carousel controls */}
        {slides.length > 1 && (
          <>
            <button
              onClick={() => setIdx(i => (i - 1 + slides.length) % slides.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full flex items-center justify-center text-white transition-colors"
              style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIdx(i => (i + 1) % slides.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full flex items-center justify-center text-white transition-colors"
              style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 opacity-40">
          <span className="text-white text-[10px] uppercase tracking-widest">Scroll</span>
          <ChevronRight className="w-4 h-4 text-white rotate-90" />
        </div>
      </section>

      {/* ═══ STATS BAR ═══ */}
      <div style={{ backgroundColor: T }}>
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4">
          {[['500+', 'Students'], ['50+', 'Educators'], ['15 yrs', 'Experience'], ['98%', 'BECE Pass Rate']].map(([n, l], i) => (
            <div key={i} className="py-7 px-4 text-center text-white" style={{ borderRight: i < 3 ? '1px solid rgba(255,255,255,0.18)' : 'none' }}>
              <div className="text-3xl font-black">{n}</div>
              <div className="text-xs font-medium mt-1 opacity-85 uppercase tracking-wider">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ WELCOME ═══ */}
      {hp && (hp.welcome_title || hp.welcome_text) && (
        <section style={{ backgroundColor: '#fff', paddingTop: '5rem', paddingBottom: '5rem' }}>
          <div className="rw" style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
            {hp.welcome_title && (
              <h2 className="font-black" style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', color: DARK, marginBottom: '1.5rem', letterSpacing: '-0.01em', lineHeight: 1.2 }}>
                {hp.welcome_title}
              </h2>
            )}
            <div style={{ width: '48px', height: '4px', backgroundColor: T, borderRadius: '2px', margin: '0 auto 2rem' }} />
            {hp.welcome_text && (
              <div>
                {hp.welcome_text.split('\n').filter((p: string) => p.trim()).map((p: string, i: number) => (
                  <p key={i} style={{ fontSize: '16px', color: '#4b5563', lineHeight: 1.9, marginBottom: '1rem' }}>{p}</p>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ═══ WHY CHOOSE US ═══ */}
      <section style={{ backgroundColor: '#f0f9f8', paddingTop: '5rem', paddingBottom: '5rem' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div style={{ textAlign: 'center', marginBottom: '3rem', padding: '0 1.5rem' }}>
            <p className="font-bold uppercase tracking-widest mb-3" style={{ color: T, fontSize: '15px' }}>Why Choose Us</p>
            <h2 className="text-3xl font-black text-gray-900" style={{ letterSpacing: '-0.01em', marginBottom: '1rem' }}>Building foundations for a brighter tomorrow</h2>
            <p style={{ color: '#6b7280', fontSize: '15px', maxWidth: '560px', margin: '0 auto', lineHeight: '1.7' }}>
              We provide a nurturing, inclusive environment where every child discovers their potential.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6" style={{ maxWidth: '960px', margin: '0 auto' }}>
            {WHY_US.map(({ icon: Icon, title, text }, i) => (
              <div
                key={i}
                className="flex flex-col items-center text-center rounded-2xl"
                style={{ background: '#f8fafb', padding: '2.5rem 2rem', borderTop: `3px solid ${T}` }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: 'rgba(13,148,136,0.1)' }}
                >
                  <Icon className="w-6 h-6" style={{ color: T }} />
                </div>
                <h3 className="font-extrabold text-gray-900 mb-2" style={{ fontSize: '16px' }}>{title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ MISSION / VISION / VALUES ═══ */}
      {hp && (hp.mission || hp.vision || hp.core_values_list?.length) && (
        <section style={{ backgroundColor: '#f0f9f8', paddingTop: '5rem', paddingBottom: '5rem' }}>
          <div className="rw" style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div className="text-center mb-14">
              <p className="font-bold uppercase tracking-widest mb-2" style={{ color: T, fontSize: '14px' }}>Our Guiding Principles</p>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900">Mission, Vision &amp; Values</h2>
            </div>
            <div className="rg3" style={{ gap: '1.75rem', maxWidth: '960px', margin: '0 auto', paddingTop: '1.5rem' }}>
              {hp.mission && (
                <div className="rounded-2xl text-white" style={{ backgroundColor: DARK, padding: '2.25rem 2.25rem 3rem' }}>
                  <div className="w-11 h-11 rounded-full flex items-center justify-center font-black text-base mb-6" style={{ backgroundColor: 'rgba(13,148,136,0.25)', color: T }}>M</div>
                  <h3 className="text-lg font-bold mb-4">Our Mission</h3>
                  <p className="text-sm leading-7" style={{ color: 'rgba(255,255,255,0.68)' }}>{hp.mission}</p>
                </div>
              )}
              {hp.vision && (
                <div className="rounded-2xl text-white" style={{ backgroundColor: '#1a3030', padding: '2.25rem 2.25rem 3rem' }}>
                  <div className="w-11 h-11 rounded-full flex items-center justify-center font-black text-base mb-6" style={{ backgroundColor: 'rgba(52,211,153,0.15)', color: '#34d399' }}>V</div>
                  <h3 className="text-lg font-bold mb-4">Our Vision</h3>
                  <p className="text-sm leading-7" style={{ color: 'rgba(255,255,255,0.68)' }}>{hp.vision}</p>
                </div>
              )}
              {hp.core_values_list?.length > 0 && (
                <div className="rounded-2xl text-white" style={{ backgroundColor: '#142424', padding: '2.25rem 2.25rem 3rem' }}>
                  <div className="w-11 h-11 rounded-full flex items-center justify-center font-black text-base mb-6" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#e2e8f0' }}>C</div>
                  <h3 className="text-lg font-bold mb-4">Our Values</h3>
                  <ul className="space-y-3">
                    {hp.core_values_list.map((v, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm" style={{ color: 'rgba(255,255,255,0.72)' }}>
                        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: T }} />
                        {v}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ═══ FEATURED NEWS ═══ */}
      {news.length > 0 && (
        <section style={{ backgroundColor: '#fff', paddingTop: '5rem', paddingBottom: '5rem' }}>
          <div className="rw" style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem' }}>
              <div>
                <p className="font-bold uppercase tracking-widest mb-2" style={{ color: T, fontSize: '14px' }}>Latest</p>
                <h2 className="text-3xl font-black text-gray-900">News &amp; Announcements</h2>
              </div>
              <Link to="/news" className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: T }}>
                All News <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {(() => {
              const items = news.slice(0, 3);
              return (
                <div className="rg3" style={{ gap: '1.75rem', maxWidth: '960px', margin: '0 auto', paddingTop: '1.5rem' }}>
                  {items.map(post => (
                    <Link
                      key={post.id}
                      to={`/news/${post.slug}`}
                      className="block rounded-xl hover:shadow-md transition-shadow"
                      style={{ background: '#fff', border: '1px solid #e5e7eb', padding: '1.75rem' }}
                    >
                      <p className="text-xs font-medium text-gray-400 mb-3">
                        {new Date(post.published).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                      <h3 className="font-bold text-gray-900 mb-2.5 leading-snug" style={{ fontSize: '16px' }}>{post.title}</h3>
                      <p className="text-sm text-gray-500 leading-relaxed line-clamp-3">{post.content}</p>
                      <span className="inline-flex items-center gap-1.5 mt-5 text-xs font-semibold" style={{ color: T }}>
                        Read More <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              );
            })()}
          </div>
        </section>
      )}

      {/* ═══ GALLERY PREVIEW ═══ */}
      {gallery.length > 0 && (
        <section style={{ backgroundColor: '#f0f9f8', paddingTop: '5rem', paddingBottom: '5rem' }}>
          <div className="rw" style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem' }}>
              <div>
                <p className="font-bold uppercase tracking-widest mb-2" style={{ color: T, fontSize: '14px' }}>Photo Gallery</p>
                <h2 className="text-3xl font-black text-gray-900">Life at Our School</h2>
              </div>
              <Link to="/gallery" className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: T }}>
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="rg4" style={{ gap: '0.75rem', gridAutoRows: '180px', maxWidth: '960px', margin: '0 auto', paddingTop: '1.5rem' }}>
              {gallery.slice(0, 6).map((img, i) => (
                <div
                  key={img.id}
                  className="relative group rounded-xl overflow-hidden"
                  style={i === 0 ? { gridColumn: 'span 2', gridRow: 'span 2' } : {}}
                >
                  <img src={img.image} alt={img.title || 'School'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center" style={{ background: 'rgba(15,32,32,0.55)' }}>
                    <Link
                      to="/gallery"
                      className="font-semibold text-white rounded-xl transition-opacity"
                      style={{ backgroundColor: T, padding: '0.75rem 2rem', fontSize: '15px', letterSpacing: '0.01em' }}
                    >
                      View Gallery
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══ CTA BANNER ═══ */}
      <section style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)`, paddingTop: '5rem', paddingBottom: '5rem' }} className="text-white">
        <div className="rw" style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '2rem' }}>
          <div style={{ maxWidth: '520px' }}>
            <h2 className="text-3xl font-black mb-3">Ready to shape your child's future?</h2>
            <p className="text-gray-300 leading-relaxed">
              We are currently accepting applications for the upcoming academic year. Enrol early — spaces are limited.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link
              to="/admissions"
              className="rounded-xl font-semibold text-white transition-colors"
              style={{ backgroundColor: T, padding: '0.9rem 2.5rem', fontSize: '15px' }}
              onMouseEnter={e => { (e.currentTarget).style.backgroundColor = '#0f766e'; }}
              onMouseLeave={e => { (e.currentTarget).style.backgroundColor = T; }}
            >
              Apply Now →
            </Link>
            <Link
              to="/contact"
              className="rounded-xl font-semibold transition-colors"
              style={{ color: '#fff', border: '1.5px solid rgba(255,255,255,0.4)', background: 'transparent', padding: '0.9rem 2.5rem', fontSize: '15px' }}
              onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(255,255,255,0.1)'; }}
              onMouseLeave={e => { (e.currentTarget).style.background = 'transparent'; }}
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
