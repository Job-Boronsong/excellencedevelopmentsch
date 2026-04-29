import { useState, useEffect } from 'react';
import { getAbout } from '../api';
import { Quote, CheckCircle } from 'lucide-react';
import type { AboutPage as AboutData, Testimonial } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';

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

      {/* Page Hero */}
      <div className="py-24 px-6 text-white" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)` }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: T }}>Excellence &amp; Development School</p>
          <h1 className="text-4xl md:text-5xl font-black mb-5">About Our School</h1>
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
            Learn about our history, mission, and the people who make Excellence &amp; Development School great.
          </p>
        </div>
      </div>

      {/* School Background */}
      {about?.school_background && (
        <section className="py-20 bg-white">
          <div className="max-w-5xl mx-auto px-6">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: T }}>Our Story</p>
            <h2 className="text-3xl font-black text-gray-900 mb-8">School Background</h2>
            <div className="text-gray-600 leading-relaxed space-y-4 max-w-3xl text-base">
              {about.school_background.split('\n').filter(p => p.trim()).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mission / Vision / Values */}
      {about && (
        <section className="py-20" style={{ backgroundColor: '#f0f9f8' }}>
          <div className="max-w-5xl mx-auto px-6">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: T }}>What Drives Us</p>
            <h2 className="text-3xl font-black text-gray-900 mb-10">Mission, Vision &amp; Values</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="rounded-2xl p-8 text-white" style={{ backgroundColor: DARK }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg mb-6" style={{ background: 'rgba(13,148,136,0.2)', color: T }}>M</div>
                <h3 className="font-bold text-lg mb-3">Mission</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.72)' }}>{about.mission || '—'}</p>
              </div>
              <div className="rounded-2xl p-8 text-white" style={{ backgroundColor: '#1a3030' }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg mb-6" style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399' }}>V</div>
                <h3 className="font-bold text-lg mb-3">Vision</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.72)' }}>{about.vision || '—'}</p>
              </div>
              <div className="rounded-2xl p-8 text-white" style={{ backgroundColor: '#142020' }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-lg mb-6" style={{ background: 'rgba(255,255,255,0.08)', color: '#e2e8f0' }}>C</div>
                <h3 className="font-bold text-lg mb-3">Values</h3>
                <ul className="space-y-2.5">
                  {(about.core_values_list || []).map((v, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-sm" style={{ color: 'rgba(255,255,255,0.72)' }}>
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: T }} />
                      {v}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      {about?.reasons_list && about.reasons_list.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-5xl mx-auto px-6">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: T }}>Our Strengths</p>
            <h2 className="text-3xl font-black text-gray-900 mb-10">Why Choose Us</h2>
            <div className="grid md:grid-cols-2 gap-5">
              {about.reasons_list.map((r, i) => (
                <div key={i} className="flex items-start gap-4 p-6 rounded-xl" style={{ background: '#f8fafb', borderLeft: `3px solid ${T}` }}>
                  <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: T }} />
                  <p className="text-sm text-gray-600 leading-relaxed">{r}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Proprietor Message */}
      {about?.proprietor_name && (
        <section className="py-20" style={{ backgroundColor: '#f0f9f8' }}>
          <div className="max-w-5xl mx-auto px-6">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: T }}>Leadership</p>
            <h2 className="text-3xl font-black text-gray-900 mb-10">Message from the Proprietor</h2>
            <div className="bg-white rounded-2xl p-8 md:p-12 shadow-sm">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                {about.proprietor_photo && (
                  <img
                    src={about.proprietor_photo}
                    alt={about.proprietor_name}
                    className="w-28 h-28 rounded-full object-cover flex-shrink-0 shadow-md"
                  />
                )}
                <div>
                  <Quote className="w-8 h-8 mb-4" style={{ color: T, opacity: 0.35 }} />
                  <div className="text-gray-600 italic leading-relaxed mb-6 space-y-3 text-base">
                    {about.proprietor_message?.split('\n').filter(p => p.trim()).map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  <div className="font-bold text-gray-900">{about.proprietor_name}</div>
                  <div className="text-sm mt-1" style={{ color: T }}>Proprietor, Excellence &amp; Development School</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-5xl mx-auto px-6">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: T }}>What Parents Say</p>
            <h2 className="text-3xl font-black text-gray-900 mb-10">Parent Testimonials</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {testimonials.map(t => (
                <div key={t.id} className="rounded-2xl p-7 border border-gray-100 bg-white shadow-sm">
                  <Quote className="w-7 h-7 mb-4" style={{ color: T, opacity: 0.35 }} />
                  <p className="text-base text-gray-600 italic leading-relaxed mb-5">&ldquo;{t.message}&rdquo;</p>
                  <div className="font-semibold text-gray-900">{t.parent_name}</div>
                  {t.child_class && <div className="text-sm mt-1" style={{ color: T }}>Parent — {t.child_class}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
