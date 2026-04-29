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
      <section className="relative overflow-hidden" style={{ minHeight: '92vh', backgroundColor: DARK }}>
        {slide && (
          <div className="absolute inset-0">
            <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(15,32,32,0.88) 0%, rgba(15,32,32,0.55) 100%)' }} />
          </div>
        )}
        {!slide && (
          <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #0f2020 0%, #1a3a3a 100%)' }} />
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-6 flex flex-col justify-center" style={{ minHeight: '92vh', paddingTop: '5rem', paddingBottom: '5rem' }}>
          <div className="max-w-2xl">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-6"
              style={{ background: 'rgba(13,148,136,0.15)', border: '1px solid rgba(13,148,136,0.4)', color: '#5eead4' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
              Admissions Open — 2025/2026
            </div>

            <h1 className="font-black text-white leading-tight mb-5" style={{ fontSize: 'clamp(2.2rem,5vw,4rem)' }}>
              {slide ? slide.title : (
                <>Empowering the <span style={{ color: T }}>Next Generation</span> of Leaders</>
              )}
            </h1>

            <p className="text-lg leading-relaxed mb-8" style={{ color: 'rgba(255,255,255,0.78)', maxWidth: 560 }}>
              {slide?.subtitle?.trim().length > 5
                ? slide.subtitle
                : 'A premier school in Ghana dedicated to academic excellence, character development, and shaping well-rounded global citizens.'}
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/admissions"
                className="px-8 py-3.5 rounded-lg font-semibold text-white transition-colors"
                style={{ backgroundColor: T }}
                onMouseEnter={e => { (e.currentTarget).style.backgroundColor = '#0f766e'; }}
                onMouseLeave={e => { (e.currentTarget).style.backgroundColor = T; }}
              >
                Apply Now
              </Link>
              <Link
                to="/about"
                className="px-8 py-3.5 rounded-lg font-semibold transition-colors"
                style={{ color: '#5eead4', border: '1.5px solid rgba(94,234,212,0.5)', background: 'transparent' }}
                onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(13,148,136,0.15)'; }}
                onMouseLeave={e => { (e.currentTarget).style.background = 'transparent'; }}
              >
                Discover Our School
              </Link>
            </div>
          </div>
        </div>

        {/* Carousel controls */}
        {slides.length > 1 && (
          <>
            <button
              onClick={() => setIdx(i => (i - 1 + slides.length) % slides.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full flex items-center justify-center text-white transition-colors"
              style={{ background: 'rgba(255,255,255,0.12)' }}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIdx(i => (i + 1) % slides.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full flex items-center justify-center text-white transition-colors"
              style={{ background: 'rgba(255,255,255,0.12)' }}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  className="rounded-full transition-all"
                  style={{ width: i === idx ? 24 : 8, height: 8, backgroundColor: i === idx ? T : 'rgba(255,255,255,0.4)' }}
                />
              ))}
            </div>
          </>
        )}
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

      {/* ═══ WHY CHOOSE US ═══ */}
      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Why Choose Us</p>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900">Building foundations for a brighter tomorrow</h2>
            <p className="mt-3 text-gray-500 max-w-xl mx-auto">
              We provide a nurturing, inclusive environment where every child discovers their potential.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {WHY_US.map(({ icon: Icon, title, text }, i) => (
              <div
                key={i}
                className="flex gap-5 p-7 rounded-xl"
                style={{ background: '#f8fafb', borderLeft: `3px solid ${T}` }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'rgba(13,148,136,0.1)' }}
                >
                  <Icon className="w-6 h-6" style={{ color: T }} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1.5">{title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ MISSION / VISION / VALUES ═══ */}
      {hp && (hp.mission || hp.vision || hp.core_values_list?.length) && (
        <section style={{ backgroundColor: '#f0f9f8' }} className="py-24">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-14">
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Our Guiding Principles</p>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900">Mission, Vision &amp; Values</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {hp.mission && (
                <div className="rounded-xl p-8 text-white" style={{ backgroundColor: DARK }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg mb-5" style={{ backgroundColor: 'rgba(13,148,136,0.2)', color: T }}>M</div>
                  <h3 className="text-lg font-bold mb-3">Our Mission</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.72)' }}>{hp.mission}</p>
                </div>
              )}
              {hp.vision && (
                <div className="rounded-xl p-8 text-white" style={{ backgroundColor: '#1a3030' }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg mb-5" style={{ backgroundColor: 'rgba(52,211,153,0.15)', color: '#34d399' }}>V</div>
                  <h3 className="text-lg font-bold mb-3">Our Vision</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.72)' }}>{hp.vision}</p>
                </div>
              )}
              {hp.core_values_list?.length > 0 && (
                <div className="rounded-xl p-8 text-white" style={{ backgroundColor: '#142424' }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg mb-5" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#e2e8f0' }}>C</div>
                  <h3 className="text-lg font-bold mb-3">Our Values</h3>
                  <ul className="space-y-2">
                    {hp.core_values_list.map((v, i) => (
                      <li key={i} className="flex items-center gap-2.5 text-sm" style={{ color: 'rgba(255,255,255,0.72)' }}>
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
        <section className="py-24 bg-white">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Latest</p>
                <h2 className="text-3xl font-black text-gray-900">News &amp; Announcements</h2>
              </div>
              <Link to="/news" className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: T }}>
                All News <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {news.slice(0, 3).map(post => (
                <Link
                  key={post.id}
                  to={`/news/${post.slug}`}
                  className="block rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow bg-white"
                >
                  <p className="text-xs font-medium text-gray-400 mb-2">
                    {new Date(post.published).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{post.title}</h3>
                  <p className="text-sm text-gray-500 line-clamp-3">{post.content}</p>
                  <span className="inline-flex items-center gap-1 mt-4 text-xs font-semibold" style={{ color: T }}>
                    Read More <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══ GALLERY PREVIEW ═══ */}
      {gallery.length > 0 && (
        <section className="py-24" style={{ backgroundColor: '#f0f9f8' }}>
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Photo Gallery</p>
                <h2 className="text-3xl font-black text-gray-900">Life at Our School</h2>
              </div>
              <Link to="/gallery" className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: T }}>
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3" style={{ gridAutoRows: 180 }}>
              {gallery.slice(0, 6).map((img, i) => (
                <div
                  key={img.id}
                  className="relative group rounded-xl overflow-hidden"
                  style={i === 0 ? { gridColumn: 'span 2', gridRow: 'span 2' } : {}}
                >
                  <img src={img.image} alt={img.title || 'School'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center" style={{ background: 'rgba(15,32,32,0.55)' }}>
                    <Link to="/gallery" className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{ backgroundColor: T }}>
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
      <section className="py-24 text-white" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)` }}>
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-3xl font-black mb-3">Ready to shape your child's future?</h2>
            <p className="text-gray-300 leading-relaxed">
              We are currently accepting applications for the upcoming academic year. Enrol early — spaces are limited.
            </p>
          </div>
          <div className="flex gap-4 flex-wrap">
            <Link
              to="/admissions"
              className="px-8 py-3.5 rounded-lg font-semibold text-white transition-colors"
              style={{ backgroundColor: T }}
              onMouseEnter={e => { (e.currentTarget).style.backgroundColor = '#0f766e'; }}
              onMouseLeave={e => { (e.currentTarget).style.backgroundColor = T; }}
            >
              Apply Now →
            </Link>
            <Link
              to="/contact"
              className="px-8 py-3.5 rounded-lg font-semibold transition-colors"
              style={{ color: '#fff', border: '1.5px solid rgba(255,255,255,0.4)', background: 'transparent' }}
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
