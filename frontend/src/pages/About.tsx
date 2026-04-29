import { useState, useEffect } from 'react';
import { getAbout } from '../api';
import { Quote } from 'lucide-react';
import type { AboutPage as AboutData, Testimonial } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';

function PageHero({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="py-16 px-4 text-white" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)` }}>
      <div className="max-w-5xl mx-auto">
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: T }}>Excellence &amp; Development School</p>
        <h1 className="text-4xl md:text-5xl font-black mb-4">{title}</h1>
        <p className="text-lg max-w-xl" style={{ color: 'rgba(255,255,255,0.75)' }}>{subtitle}</p>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="spinner" />
    </div>
  );
}

export default function About() {
  const [about, setAbout] = useState<AboutData | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAbout()
      .then(r => { setAbout(r.data.about); setTestimonials(r.data.testimonials || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="fade-up">
      <PageHero
        title="About Our School"
        subtitle="Learn about our history, mission, and the people who make Excellence & Development School great."
      />

      <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">

        {/* School Background */}
        {about?.school_background && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Our Story</p>
            <h2 className="text-3xl font-black text-gray-900 mb-6">School Background</h2>
            <div className="text-gray-600 leading-relaxed space-y-4">
              {about.school_background.split('\n').filter(p => p.trim()).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        )}

        {/* Mission / Vision / Values */}
        {about && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>What Drives Us</p>
            <h2 className="text-3xl font-black text-gray-900 mb-8">Mission, Vision &amp; Values</h2>
            <div className="grid md:grid-cols-3 gap-5">
              <div className="rounded-xl p-7 text-white" style={{ backgroundColor: DARK }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-black mb-5" style={{ background: 'rgba(13,148,136,0.2)', color: T }}>M</div>
                <h3 className="font-bold text-lg mb-3">Mission</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.72)' }}>{about.mission || '—'}</p>
              </div>
              <div className="rounded-xl p-7 text-white" style={{ backgroundColor: '#1a3030' }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-black mb-5" style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399' }}>V</div>
                <h3 className="font-bold text-lg mb-3">Vision</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.72)' }}>{about.vision || '—'}</p>
              </div>
              <div className="rounded-xl p-7 text-white" style={{ backgroundColor: '#142020' }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-black mb-5" style={{ background: 'rgba(255,255,255,0.08)', color: '#e2e8f0' }}>C</div>
                <h3 className="font-bold text-lg mb-3">Values</h3>
                <ul className="space-y-2">
                  {(about.core_values_list || []).map((v, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm" style={{ color: 'rgba(255,255,255,0.72)' }}>
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: T }} />
                      {v}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Why Choose Us */}
        {about?.reasons_list && about.reasons_list.length > 0 && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Our Strengths</p>
            <h2 className="text-3xl font-black text-gray-900 mb-8">Why Choose Us</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {about.reasons_list.map((r, i) => (
                <div key={i} className="flex items-start gap-3 p-5 rounded-xl" style={{ background: '#f8fafb' }}>
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 text-white"
                    style={{ backgroundColor: T }}
                  >
                    {i + 1}
                  </span>
                  <p className="text-sm text-gray-600 leading-relaxed">{r}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Proprietor Message */}
        {about?.proprietor_name && (
          <section className="rounded-xl p-8 md:p-10" style={{ background: '#f8fafb' }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Leadership</p>
            <h2 className="text-3xl font-black text-gray-900 mb-8">Message from the Proprietor</h2>
            <div className="flex flex-col md:flex-row gap-8 items-start">
              {about.proprietor_photo && (
                <img
                  src={about.proprietor_photo}
                  alt={about.proprietor_name}
                  className="w-32 h-32 rounded-full object-cover flex-shrink-0 shadow-md"
                />
              )}
              <div>
                <Quote className="w-8 h-8 mb-3" style={{ color: T, opacity: 0.4 }} />
                <div className="text-gray-600 italic leading-relaxed mb-4 space-y-3">
                  {about.proprietor_message.split('\n').filter(p => p.trim()).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                <div className="font-bold text-gray-900">{about.proprietor_name}</div>
                <div className="text-sm" style={{ color: T }}>Proprietor, Excellence &amp; Development School</div>
              </div>
            </div>
          </section>
        )}

        {/* Testimonials */}
        {testimonials.length > 0 && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>What Parents Say</p>
            <h2 className="text-3xl font-black text-gray-900 mb-8">Parent Testimonials</h2>
            <div className="grid md:grid-cols-2 gap-5">
              {testimonials.map(t => (
                <div key={t.id} className="rounded-xl p-6 border border-gray-100 bg-white">
                  <Quote className="w-7 h-7 mb-3" style={{ color: T, opacity: 0.35 }} />
                  <p className="text-sm text-gray-600 italic leading-relaxed mb-4">&ldquo;{t.message}&rdquo;</p>
                  <div className="font-semibold text-sm text-gray-900">{t.parent_name}</div>
                  {t.child_class && <div className="text-xs mt-0.5" style={{ color: T }}>Parent — {t.child_class}</div>}
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
