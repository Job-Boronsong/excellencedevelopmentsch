import { useState, useEffect } from 'react';
import { getAbout } from '../api';
import { Quote } from 'lucide-react';
import type { AboutPage as AboutPageType, Testimonial } from '../types';

export default function About() {
  const [about, setAbout] = useState<AboutPageType | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAbout().then(r => {
      setAbout(r.data.about);
      setTestimonials(r.data.testimonials);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64" style={{ color: '#6fbfb8' }}><div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: '#6fbfb8', borderTopColor: 'transparent' }} /></div>;

  return (
    <div className="page-transition">
      {/* Hero */}
      <div className="py-20 px-4 text-white" style={{ background: 'linear-gradient(135deg, #1e2a2a 0%, #0a524a 100%)' }}>
        <div className="max-w-4xl mx-auto">
          <h1 className="font-black text-4xl md:text-5xl mb-4">About Our School</h1>
          <p className="text-lg" style={{ color: 'rgba(255,255,255,0.8)' }}>Learn about our history, mission, and the people who make Excellence &amp; Development School great.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">

        {/* Background */}
        {about?.school_background && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>Our Story</p>
            <h2 className="font-black text-3xl mb-6" style={{ color: '#1e2a2a' }}>School Background</h2>
            <div className="prose max-w-none text-base leading-relaxed" style={{ color: '#444' }}>
              {about.school_background.split('\n').map((p, i) => p.trim() && <p key={i} className="mb-4">{p}</p>)}
            </div>
          </section>
        )}

        {/* MVV */}
        {about && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>What Drives Us</p>
            <h2 className="font-black text-3xl mb-8" style={{ color: '#1e2a2a' }}>Mission, Vision &amp; Values</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="rounded-2xl p-8 text-white" style={{ background: '#1e2a2a' }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-xl mb-5" style={{ background: 'rgba(111,191,184,0.15)', color: '#6fbfb8' }}>M</div>
                <h3 className="text-xl font-bold mb-3">Our Mission</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.75)' }}>{about.mission}</p>
              </div>
              <div className="rounded-2xl p-8 text-white" style={{ background: '#152020' }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-xl mb-5" style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399' }}>V</div>
                <h3 className="text-xl font-bold mb-3">Our Vision</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.75)' }}>{about.vision}</p>
              </div>
              <div className="rounded-2xl p-8 text-white" style={{ background: '#0f1717' }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-xl mb-5" style={{ background: 'rgba(207,229,221,0.15)', color: '#cfe5dd' }}>V</div>
                <h3 className="text-xl font-bold mb-3">Our Values</h3>
                <ul className="space-y-2">
                  {about.core_values_list.map((v, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm" style={{ color: 'rgba(255,255,255,0.75)' }}>
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#6fbfb8' }} />{v}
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
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>Our Strengths</p>
            <h2 className="font-black text-3xl mb-8" style={{ color: '#1e2a2a' }}>Why Choose Us</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {about.reasons_list.map((r, i) => (
                <div key={i} className="flex items-start gap-3 p-5 rounded-xl" style={{ background: '#f8faf9' }}>
                  <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                        style={{ background: '#6fbfb8', color: '#1e2a2a' }}>{i + 1}</span>
                  <p className="text-sm leading-relaxed" style={{ color: '#444' }}>{r}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Proprietor */}
        {about?.proprietor_name && (
          <section className="rounded-2xl p-10" style={{ background: '#f8faf9' }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>Leadership</p>
            <h2 className="font-black text-3xl mb-8" style={{ color: '#1e2a2a' }}>Message from the Proprietor</h2>
            <div className="flex flex-col md:flex-row gap-8 items-start">
              {about.proprietor_photo && (
                <img src={about.proprietor_photo} alt={about.proprietor_name}
                     className="w-36 h-36 rounded-full object-cover flex-shrink-0 shadow-lg" />
              )}
              <div>
                <Quote className="w-10 h-10 mb-3 opacity-30" style={{ color: '#6fbfb8' }} />
                <div className="text-base leading-relaxed italic mb-4" style={{ color: '#444' }}>
                  {about.proprietor_message.split('\n').map((p, i) => p.trim() && <p key={i} className="mb-3">{p}</p>)}
                </div>
                <div className="font-bold" style={{ color: '#1e2a2a' }}>{about.proprietor_name}</div>
                <div className="text-sm" style={{ color: '#6fbfb8' }}>Proprietor, Excellence &amp; Development School</div>
              </div>
            </div>
          </section>
        )}

        {/* Testimonials */}
        {testimonials.length > 0 && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>What Parents Say</p>
            <h2 className="font-black text-3xl mb-8" style={{ color: '#1e2a2a' }}>Testimonials</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {testimonials.map(t => (
                <div key={t.id} className="rounded-2xl p-6 border" style={{ background: '#fff', borderColor: '#e2e8f0' }}>
                  <Quote className="w-8 h-8 mb-3 opacity-30" style={{ color: '#6fbfb8' }} />
                  <p className="text-sm italic leading-relaxed mb-4" style={{ color: '#444' }}>&ldquo;{t.message}&rdquo;</p>
                  <div className="font-bold text-sm" style={{ color: '#1e2a2a' }}>{t.parent_name}</div>
                  {t.child_class && <div className="text-xs" style={{ color: '#6fbfb8' }}>Parent, {t.child_class}</div>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
