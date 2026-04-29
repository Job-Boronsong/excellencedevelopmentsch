import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getHomepage } from '../api';
import { GraduationCap, Users, BookOpen, Trophy, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlide, HomepageSection, News, GalleryImage, Event } from '../types';

interface HomeData {
  slides: HeroSlide[];
  homepage: HomepageSection | null;
  featured_news: News[];
  gallery_preview: GalleryImage[];
  events: Event[];
}

const WHY_CARDS = [
  { icon: GraduationCap, title: 'Academic Excellence', text: 'Rigorous curriculum designed to challenge students and foster critical thinking, preparing them for top senior high schools across Ghana.', border: '#6fbfb8' },
  { icon: Users, title: 'Dedicated Staff', text: 'Our experienced educators are passionate about teaching and committed to the individual growth of every student in their care.', border: '#34d399' },
  { icon: BookOpen, title: 'Holistic Education', text: 'Beyond academics, we focus on moral values, sports, arts, and technology to develop well-rounded individuals ready for life.', border: '#6fbfb8' },
  { icon: Trophy, title: 'Modern Facilities', text: 'Equipped with science and computer labs, a well-stocked library, and safe recreational areas for optimal learning and growth.', border: '#1e2a2a' },
];

export default function Home() {
  const [data, setData] = useState<HomeData | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHomepage().then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!data?.slides?.length) return;
    const t = setInterval(() => setSlideIdx(i => (i + 1) % data.slides.length), 5000);
    return () => clearInterval(t);
  }, [data?.slides?.length]);

  const slides = data?.slides || [];
  const homepage = data?.homepage;
  const gallery = data?.gallery_preview || [];
  const featuredNews = data?.featured_news || [];

  if (loading) return (
    <div className="flex items-center justify-center h-screen" style={{ color: '#6fbfb8' }}>
      <div className="w-10 h-10 border-4 rounded-full animate-spin" style={{ borderColor: '#6fbfb8', borderTopColor: 'transparent' }} />
    </div>
  );

  return (
    <div className="page-transition">

      {/* ── HERO ── */}
      <section className="relative overflow-hidden" style={{ minHeight: '90vh', backgroundColor: '#1e2a2a' }}>
        {/* Background image */}
        {slides.length > 0 && (
          <div className="absolute inset-0">
            <img
              src={slides[slideIdx].image}
              alt={slides[slideIdx].title}
              className="w-full h-full object-cover transition-opacity duration-700"
            />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(30,42,42,0.92) 0%, rgba(21,59,56,0.85) 50%, rgba(10,82,74,0.7) 100%)' }} />
          </div>
        )}

        {/* Decorative rings */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute" style={{ top: '15%', right: '5%', width: 380, height: 380, border: '1px solid rgba(111,191,184,0.1)', borderRadius: '50%', animation: 'spin-slow 60s linear infinite' }} />
          <div className="absolute" style={{ bottom: -60, right: -60, width: 560, height: 560, border: '1px solid rgba(111,191,184,0.15)', borderRadius: '50%', animation: 'spin-slow-reverse 40s linear infinite' }} />
          <div className="absolute w-3 h-3 rounded-full" style={{ top: '25%', left: 40, background: '#6fbfb8', animation: 'pulse 2s ease-in-out infinite' }} />
          <div className="absolute w-2 h-2 rounded-full" style={{ top: '35%', right: 80, background: '#34d399', opacity: 0.7 }} />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 flex flex-col justify-center" style={{ minHeight: '90vh' }}>
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 text-sm font-semibold"
                 style={{ background: 'rgba(111,191,184,0.1)', border: '1px solid rgba(111,191,184,0.3)', color: '#cfe5dd', letterSpacing: '0.5px' }}>
              <span className="w-2 h-2 rounded-full" style={{ background: '#6fbfb8', animation: 'pulse 2s ease-in-out infinite' }} />
              Admissions Open for 2025/2026
            </div>

            {/* Heading */}
            <h1 className="font-black text-white leading-tight mb-5" style={{ fontSize: 'clamp(2.4rem,5vw,4.5rem)' }}>
              {slides.length > 0 ? (
                slides[slideIdx].title
              ) : (
                <>Empowering the <span style={{ background: 'linear-gradient(90deg,#6fbfb8,#34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Next Generation</span> of Leaders.</>
              )}
            </h1>

            {slides.length > 0 && slides[slideIdx].subtitle && (
              <p className="text-lg mb-8 leading-relaxed" style={{ color: 'rgba(255,255,255,0.8)', maxWidth: 580 }}>
                {slides[slideIdx].subtitle}
              </p>
            )}
            {slides.length === 0 && (
              <p className="text-lg mb-8 leading-relaxed" style={{ color: 'rgba(255,255,255,0.8)', maxWidth: 580 }}>
                A premier educational institution in Ghana dedicated to academic excellence, character development, and shaping holistic global citizens.
              </p>
            )}

            {/* Buttons */}
            <div className="flex flex-wrap gap-4">
              {slides.length > 0 && slides[slideIdx].button_text ? (
                <a href={slides[slideIdx].button_link}
                   className="px-9 py-4 rounded-full font-bold text-base transition-all hover:scale-105"
                   style={{ background: '#6fbfb8', color: '#1e2a2a', boxShadow: '0 0 20px rgba(111,191,184,0.35)' }}>
                  {slides[slideIdx].button_text}
                </a>
              ) : (
                <Link to="/admissions"
                      className="px-9 py-4 rounded-full font-bold text-base transition-all hover:scale-105"
                      style={{ background: '#6fbfb8', color: '#1e2a2a', boxShadow: '0 0 20px rgba(111,191,184,0.35)' }}>
                  Apply Now
                </Link>
              )}
              <Link to="/about"
                    className="px-9 py-4 rounded-full font-bold text-base transition-all hover:scale-105"
                    style={{ background: 'transparent', color: '#6fbfb8', border: '2px solid rgba(111,191,184,0.6)' }}>
                Discover Our School
              </Link>
            </div>
          </div>
        </div>

        {/* Carousel controls */}
        {slides.length > 1 && (
          <>
            <button onClick={() => setSlideIdx(i => (i - 1 + slides.length) % slides.length)}
                    className="absolute left-5 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full flex items-center justify-center transition-all"
                    style={{ background: 'rgba(111,191,184,0.2)' }}>
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>
            <button onClick={() => setSlideIdx(i => (i + 1) % slides.length)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full flex items-center justify-center transition-all"
                    style={{ background: 'rgba(111,191,184,0.2)' }}>
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
              {slides.map((_, i) => (
                <button key={i} onClick={() => setSlideIdx(i)}
                        className="w-2 h-2 rounded-full transition-all"
                        style={{ background: i === slideIdx ? '#6fbfb8' : 'rgba(255,255,255,0.4)' }} />
              ))}
            </div>
          </>
        )}
      </section>

      {/* ── STATS ── */}
      <section style={{ background: '#0f766e' }}>
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4">
          {[['500+', 'Students Enrolled'], ['50+', 'Expert Teachers'], ['15', 'Years of Excellence'], ['98%', 'BECE Pass Rate']].map(([n, l], i) => (
            <div key={i} className="py-8 px-5 text-center text-white" style={{ borderRight: i < 3 ? '1px solid rgba(255,255,255,0.15)' : 'none' }}>
              <div className="font-black mb-1.5" style={{ fontSize: 'clamp(2rem,4vw,2.8rem)' }}>{n}</div>
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgba(207,229,221,0.9)' }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── WHY CHOOSE US ── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>Why Excellence &amp; Development</p>
            <h2 className="font-black mb-4" style={{ fontSize: 'clamp(2rem,4vw,3rem)', color: '#1e2a2a', lineHeight: 1.15 }}>
              Building the foundation for a brighter tomorrow.
            </h2>
            <p className="text-base max-w-2xl mx-auto" style={{ color: '#555' }}>
              We provide a nurturing environment where every child is encouraged to discover their potential and excel.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {WHY_CARDS.map(({ icon: Icon, title, text, border }, i) => (
              <div key={i} className="rounded-2xl p-8 transition-all duration-300 group cursor-default"
                   style={{ background: '#f8faf9', borderLeft: `4px solid ${border}` }}
                   onMouseEnter={e => { (e.currentTarget).style.transform = 'translateY(-6px)'; (e.currentTarget).style.boxShadow = '0 16px 45px rgba(0,0,0,0.1)'; }}
                   onMouseLeave={e => { (e.currentTarget).style.transform = ''; (e.currentTarget).style.boxShadow = ''; }}>
                <div className="w-16 h-16 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                     style={{ background: 'rgba(111,191,184,0.12)' }}>
                  <Icon className="w-8 h-8" style={{ color: '#6fbfb8' }} />
                </div>
                <h4 className="text-xl font-bold mb-3" style={{ color: '#1e2a2a' }}>{title}</h4>
                <p className="text-sm leading-relaxed" style={{ color: '#555' }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MISSION / VISION / VALUES ── */}
      {homepage && (
        <>
          {(homepage.welcome_title || homepage.welcome_text) && (
            <div className="bg-white py-12 text-center px-4">
              {homepage.welcome_title && <h2 className="font-black text-3xl mb-4" style={{ color: '#1e2a2a' }}>{homepage.welcome_title}</h2>}
              {homepage.welcome_text && <p className="text-base max-w-3xl mx-auto" style={{ color: '#555' }}>{homepage.welcome_text}</p>}
            </div>
          )}
          <div className="grid md:grid-cols-3">
            <div className="p-16 text-white" style={{ background: '#1e2a2a' }}>
              <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-xl mb-5" style={{ background: 'rgba(111,191,184,0.15)', color: '#6fbfb8' }}>M</div>
              <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.72)' }}>{homepage.mission}</p>
            </div>
            <div className="p-16 text-white" style={{ background: '#152020' }}>
              <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-xl mb-5" style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399' }}>V</div>
              <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.72)' }}>{homepage.vision}</p>
            </div>
            <div className="p-16 text-white" style={{ background: '#0f1717' }}>
              <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-xl mb-5" style={{ background: 'rgba(207,229,221,0.15)', color: '#cfe5dd' }}>V</div>
              <h3 className="text-2xl font-bold mb-4">Our Values</h3>
              <ul className="space-y-2.5">
                {homepage.core_values_list.map((v, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm" style={{ color: 'rgba(255,255,255,0.72)' }}>
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#6fbfb8' }} />
                    {v}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}

      {/* ── FEATURED NEWS ── */}
      {featuredNews.length > 0 && (
        <section className="py-24" style={{ background: '#f8faf9' }}>
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#6fbfb8' }}>Latest Updates</p>
                <h2 className="font-black text-3xl" style={{ color: '#1e2a2a' }}>News &amp; Announcements</h2>
              </div>
              <Link to="/news" className="flex items-center gap-2 text-sm font-bold transition-colors"
                    style={{ color: '#6fbfb8' }}>
                View All News <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {featuredNews.map(post => (
                <div key={post.id} className="bg-white rounded-2xl p-6 shadow-sm transition-all duration-300"
                     onMouseEnter={e => { (e.currentTarget).style.transform = 'translateY(-6px)'; (e.currentTarget).style.boxShadow = '0 16px 40px rgba(0,0,0,0.1)'; }}
                     onMouseLeave={e => { (e.currentTarget).style.transform = ''; (e.currentTarget).style.boxShadow = ''; }}>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#6fbfb8' }}>
                    📅 {new Date(post.published).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <h5 className="font-bold text-base mb-3" style={{ color: '#1e2a2a' }}>{post.title}</h5>
                  <p className="text-sm leading-relaxed" style={{ color: '#555' }}>{post.content.slice(0, 120)}...</p>
                  <Link to={`/news/${post.slug}`} className="inline-flex items-center gap-1.5 mt-4 text-xs font-bold uppercase tracking-wide transition-colors"
                        style={{ color: '#6fbfb8' }}>
                    Read More <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── GALLERY PREVIEW ── */}
      {gallery.length > 0 && (
        <section className="py-24" style={{ background: '#f0f7f5' }}>
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#6fbfb8' }}>School Life</p>
                <h2 className="font-black text-3xl" style={{ color: '#1e2a2a' }}>Experience Excellence</h2>
              </div>
              <Link to="/gallery" className="flex items-center gap-2 text-sm font-bold px-6 py-2.5 rounded-full border transition-all"
                    style={{ color: '#6fbfb8', borderColor: '#6fbfb8' }}>
                View Full Gallery <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3" style={{ gridAutoRows: '200px' }}>
              {gallery.slice(0, 6).map((img, i) => (
                <div key={img.id}
                     className="relative group rounded-xl overflow-hidden"
                     style={i === 0 ? { gridColumn: 'span 2', gridRow: 'span 2' } : {}}>
                  <img src={img.image} alt={img.title || 'School life'} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                       style={{ background: 'rgba(30,42,42,0.65)', backdropFilter: 'blur(2px)' }}>
                    <Link to="/gallery"
                          className="px-5 py-2.5 rounded-full font-bold text-sm transition-transform translate-y-3 group-hover:translate-y-0"
                          style={{ background: '#6fbfb8', color: '#1e2a2a' }}>
                      View More
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── ADMISSIONS CTA ── */}
      <section className="relative py-24 overflow-hidden" style={{ background: '#0a2e2a' }}>
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(10,46,42,0.95), rgba(15,118,110,0.6))' }} />
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <div className="max-w-2xl">
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-5"
                  style={{ background: 'rgba(111,191,184,0.15)', border: '1px solid rgba(111,191,184,0.3)', color: '#cfe5dd' }}>
              Admissions Open
            </span>
            <h2 className="font-black text-white mb-5" style={{ fontSize: 'clamp(2rem,4vw,3rem)', lineHeight: 1.2 }}>
              Ready to shape your child's future?
            </h2>
            <p className="text-lg mb-8 leading-relaxed" style={{ color: 'rgba(207,229,221,0.9)' }}>
              Join the Excellence &amp; Development family today. We are currently accepting applications for the upcoming academic year. Space is limited — enroll early.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/admissions"
                    className="px-10 py-4 rounded-full font-bold text-base transition-all hover:scale-105"
                    style={{ background: '#fff', color: '#1e2a2a', boxShadow: '0 8px 25px rgba(0,0,0,0.2)' }}>
                Start Application →
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
