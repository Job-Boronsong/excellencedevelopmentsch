import { useState, useEffect } from 'react';
import { getAcademics } from '../api';
import type { AcademicLevel, AcademicsPage as AcademicsData } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';

function Spinner() {
  return <div className="flex items-center justify-center h-64"><div className="spinner" /></div>;
}

export default function Academics() {
  const [page, setPage] = useState<AcademicsData | null>(null);
  const [levels, setLevels] = useState<AcademicLevel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAcademics()
      .then(r => { setPage(r.data.page); setLevels(r.data.levels || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="fade-up">
      {/* Hero */}
      <div className="py-16 px-4 text-white" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)` }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: T }}>What We Offer</p>
          <h1 className="text-4xl md:text-5xl font-black mb-4">Academics</h1>
          <p className="text-lg max-w-xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
            Explore our curriculum, teaching approach, and the full range of subjects we offer — from Creche to JHS 3.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">

        {page?.curriculum && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Our Approach</p>
            <h2 className="text-3xl font-black text-gray-900 mb-6">Curriculum</h2>
            <div className="text-gray-600 leading-relaxed space-y-4">
              {page.curriculum.split('\n').filter(p => p.trim()).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </section>
        )}

        {page?.teaching_approach && (
          <section className="rounded-xl p-8" style={{ background: '#f8fafb' }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>How We Teach</p>
            <h2 className="text-3xl font-black text-gray-900 mb-6">Teaching Approach</h2>
            <div className="text-gray-600 leading-relaxed space-y-4">
              {page.teaching_approach.split('\n').filter(p => p.trim()).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </section>
        )}

        {page?.class_structure && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>How We're Organised</p>
            <h2 className="text-3xl font-black text-gray-900 mb-6">Class Structure</h2>
            <div className="text-gray-600 leading-relaxed space-y-4">
              {page.class_structure.split('\n').filter(p => p.trim()).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </section>
        )}

        {levels.length > 0 && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Academic Programmes</p>
            <h2 className="text-3xl font-black text-gray-900 mb-8">Levels &amp; Subjects</h2>
            <div className="grid md:grid-cols-2 gap-5">
              {levels.map(level => (
                <div key={level.id} className="rounded-xl overflow-hidden border border-gray-100">
                  <div className="px-5 py-4" style={{ backgroundColor: DARK }}>
                    <h3 className="text-white font-bold">{level.name}</h3>
                  </div>
                  <div className="px-5 py-4 bg-white">
                    {level.subjects.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {level.subjects.map(s => (
                          <span
                            key={s.id}
                            className="px-3 py-1 rounded-full text-xs font-medium"
                            style={{ background: 'rgba(13,148,136,0.1)', color: T }}
                          >
                            {s.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm italic text-gray-400">Subjects to be announced.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {!page && levels.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p>Academic details coming soon.</p>
          </div>
        )}

      </div>
    </div>
  );
}
