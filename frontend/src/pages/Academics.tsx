import { useState, useEffect } from 'react';
import { getAcademics } from '../api';
import type { AcademicLevel, AcademicsPage as AcademicsData } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';

function Spinner() {
  return <div className="flex items-center justify-center h-64"><div className="spinner" /></div>;
}

function TextBlock({ text }: { text: string }) {
  return (
    <div className="space-y-3">
      {text.split('\n').filter(p => p.trim()).map((line, i) => {
        const isLabel = line.includes(':') && line.indexOf(':') < 30 && !line.startsWith(' ');
        const [label, ...rest] = isLabel ? line.split(':') : [];
        return isLabel && rest.length ? (
          <div key={i} className="flex gap-2">
            <span className="font-semibold text-gray-800 flex-shrink-0">{label}:</span>
            <span className="text-gray-600">{rest.join(':').trim()}</span>
          </div>
        ) : (
          <p key={i} className="text-gray-600 leading-relaxed">{line}</p>
        );
      })}
    </div>
  );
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

      {/* Page Hero */}
      <div className="py-24 px-6 text-white" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)` }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: T }}>What We Offer</p>
          <h1 className="text-4xl md:text-5xl font-black mb-5">Academics</h1>
          <p className="text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
            Explore our curriculum, teaching approach, and the full range of subjects we offer — from Creche to JHS 3.
          </p>
        </div>
      </div>

      {/* Curriculum */}
      {page?.curriculum && (
        <section className="py-20 bg-white">
          <div className="max-w-5xl mx-auto px-6">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: T }}>Our Approach</p>
            <h2 className="text-3xl font-black text-gray-900 mb-8">Curriculum</h2>
            <TextBlock text={page.curriculum} />
          </div>
        </section>
      )}

      {/* Teaching Approach */}
      {page?.teaching_approach && (
        <section className="py-20" style={{ backgroundColor: '#f0f9f8' }}>
          <div className="max-w-5xl mx-auto px-6">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: T }}>How We Teach</p>
            <h2 className="text-3xl font-black text-gray-900 mb-8">Teaching Approach</h2>
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <TextBlock text={page.teaching_approach} />
            </div>
          </div>
        </section>
      )}

      {/* Class Structure */}
      {page?.class_structure && (
        <section className="py-20 bg-white">
          <div className="max-w-5xl mx-auto px-6">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: T }}>How We're Organised</p>
            <h2 className="text-3xl font-black text-gray-900 mb-8">Class Structure</h2>
            <TextBlock text={page.class_structure} />
          </div>
        </section>
      )}

      {/* Levels & Subjects */}
      {levels.length > 0 && (
        <section className="py-20" style={{ backgroundColor: '#f0f9f8' }}>
          <div className="max-w-5xl mx-auto px-6">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: T }}>Academic Programmes</p>
            <h2 className="text-3xl font-black text-gray-900 mb-10">Levels &amp; Subjects</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {levels.map(level => (
                <div key={level.id} className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                  <div className="px-6 py-4" style={{ backgroundColor: DARK }}>
                    <h3 className="text-white font-bold text-base">{level.name}</h3>
                  </div>
                  <div className="px-6 py-5 bg-white">
                    {level.subjects.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {level.subjects.map(s => (
                          <span
                            key={s.id}
                            className="px-3 py-1.5 rounded-full text-xs font-medium"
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
          </div>
        </section>
      )}

      {!page && levels.length === 0 && (
        <div className="text-center py-24 text-gray-400">
          <p>Academic details coming soon.</p>
        </div>
      )}

    </div>
  );
}
