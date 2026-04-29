import { useState, useEffect } from 'react';
import { getAcademics } from '../api';
import type { AcademicLevel, AcademicsPage as AcademicsPageType } from '../types';

export default function Academics() {
  const [page, setPage] = useState<AcademicsPageType | null>(null);
  const [levels, setLevels] = useState<AcademicLevel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAcademics().then(r => { setPage(r.data.page); setLevels(r.data.levels); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64" style={{ color: '#6fbfb8' }}><div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: '#6fbfb8', borderTopColor: 'transparent' }} /></div>;

  return (
    <div className="page-transition">
      {/* Hero */}
      <div className="py-20 px-4 text-white" style={{ background: 'linear-gradient(135deg, #1e2a2a 0%, #0a524a 100%)' }}>
        <div className="max-w-4xl mx-auto">
          <h1 className="font-black text-4xl md:text-5xl mb-4">Academics</h1>
          <p className="text-lg" style={{ color: 'rgba(255,255,255,0.8)' }}>Explore our curriculum, teaching approach, and the range of subjects we offer.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">

        {page && (
          <>
            {page.curriculum && (
              <section>
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>Our Approach</p>
                <h2 className="font-black text-3xl mb-6" style={{ color: '#1e2a2a' }}>Curriculum</h2>
                <div className="text-base leading-relaxed" style={{ color: '#444' }}>
                  {page.curriculum.split('\n').map((p, i) => p.trim() && <p key={i} className="mb-4">{p}</p>)}
                </div>
              </section>
            )}

            {page.teaching_approach && (
              <section className="rounded-2xl p-10" style={{ background: '#f8faf9' }}>
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>How We Teach</p>
                <h2 className="font-black text-3xl mb-6" style={{ color: '#1e2a2a' }}>Teaching Approach</h2>
                <div className="text-base leading-relaxed" style={{ color: '#444' }}>
                  {page.teaching_approach.split('\n').map((p, i) => p.trim() && <p key={i} className="mb-4">{p}</p>)}
                </div>
              </section>
            )}

            {page.class_structure && (
              <section>
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>Structure</p>
                <h2 className="font-black text-3xl mb-6" style={{ color: '#1e2a2a' }}>Class Structure</h2>
                <div className="text-base leading-relaxed" style={{ color: '#444' }}>
                  {page.class_structure.split('\n').map((p, i) => p.trim() && <p key={i} className="mb-4">{p}</p>)}
                </div>
              </section>
            )}
          </>
        )}

        {/* Academic Levels */}
        {levels.length > 0 && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>Programs</p>
            <h2 className="font-black text-3xl mb-8" style={{ color: '#1e2a2a' }}>Academic Levels &amp; Subjects</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {levels.map(level => (
                <div key={level.id} className="rounded-2xl overflow-hidden border" style={{ borderColor: '#e2e8f0' }}>
                  <div className="px-6 py-4" style={{ background: '#1e2a2a' }}>
                    <h3 className="text-white font-bold text-lg">{level.name}</h3>
                  </div>
                  <div className="px-6 py-5" style={{ background: '#fff' }}>
                    {level.subjects.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {level.subjects.map(s => (
                          <span key={s.id} className="px-3 py-1 rounded-full text-xs font-medium"
                                style={{ background: 'rgba(111,191,184,0.12)', color: '#1e2a2a' }}>
                            {s.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm italic" style={{ color: '#999' }}>Subjects to be announced.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
