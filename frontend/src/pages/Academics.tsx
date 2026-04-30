import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAcademics } from '../api';
import { useTenant } from '../contexts/TenantContext';
import { ChevronRight, BookOpen, Users, Award, Layers } from 'lucide-react';
import type { AcademicLevel, AcademicsPage as AcademicsData } from '../types';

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

function parseTextBlocks(text: string) {
  return text.split('\n').filter(p => p.trim()).map((line, i) => {
    const hasLabel = line.includes(':') && line.indexOf(':') < 35 && !line.startsWith(' ');
    if (hasLabel) {
      const colon = line.indexOf(':');
      const label = line.slice(0, colon);
      const rest = line.slice(colon + 1).trim();
      return (
        <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem' }}>
          <span style={{ fontWeight: 700, color: DARK, flexShrink: 0 }}>{label}:</span>
          <span style={{ color: '#4b5563' }}>{rest}</span>
        </div>
      );
    }
    return <p key={i} style={{ color: '#4b5563', lineHeight: 1.85, marginBottom: '0.75rem' }}>{line}</p>;
  });
}

export default function Academics() {
  const { schoolApiBase } = useTenant();
  const [page, setPage] = useState<AcademicsData | null>(null);
  const [levels, setLevels] = useState<AcademicLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeLevel, setActiveLevel] = useState(0);

  useEffect(() => {
    getAcademics(schoolApiBase)
      .then(r => { setPage(r.data.page); setLevels(r.data.levels || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [schoolApiBase]);

  if (loading) return <Spinner />;

  const currentLevel = levels[activeLevel];
  const totalSubjects = levels.reduce((sum, l) => sum + l.subjects.length, 0);

  return (
    <div className="fade-up">

      {/* ══════════ HERO ══════════ */}
      <section style={{ background: `linear-gradient(135deg, ${DARK} 0%, #0a1a1a 60%, #122828 100%)`, paddingTop: '5rem', paddingBottom: '5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '380px', height: '380px', borderRadius: '50%', border: '1px solid rgba(13,148,136,0.12)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '260px', height: '260px', borderRadius: '50%', border: '1px solid rgba(13,148,136,0.08)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(13,148,136,0.07) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

        <div className="rw" style={{ ...WRAP, position: 'relative', zIndex: 1 }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.4)' }} className="hover:text-white transition-colors">Home</Link>
            <ChevronRight style={{ width: 14, height: 14 }} />
            <span style={{ color: T }}>Academics</span>
          </div>

          <div className="rg-hero resp-gap" style={{ alignItems: 'center' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(13,148,136,0.12)', border: '1px solid rgba(13,148,136,0.25)', borderRadius: '999px', padding: '0.35rem 1rem', marginBottom: '1.5rem' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: T, display: 'inline-block' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: T, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Creche to JHS 3</span>
              </div>
              <h1 className="hero-title" style={{ fontSize: '3.5rem', fontWeight: 900, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
                Academic<br /><span style={{ color: T }}>Excellence</span>
              </h1>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, maxWidth: '400px' }}>
                A rigorous, well-rounded curriculum designed to nurture curious minds and build confident learners at every stage.
              </p>
            </div>

            {/* Stats */}
            <div className="rg4" style={{ gap: '1rem' }}>
              {[
                { n: levels.length || '6+', label: 'Academic Levels' },
                { n: totalSubjects || '20+', label: 'Subjects Offered' },
                { n: 'GES', label: 'Aligned Curriculum' },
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

      {/* ══════════ THREE PILLARS ══════════ */}
      <section style={{ backgroundColor: '#fff', paddingTop: '4rem', paddingBottom: '4rem' }}>
        <div className="rw" style={WRAP}>
          <div className="rg3" style={{ gap: '1.5rem' }}>
            {[
              { icon: <BookOpen style={{ width: 22, height: 22, color: T }} />, title: 'Broad Curriculum', desc: 'A comprehensive programme aligned with Ghana Education Service standards, covering core and elective subjects.' },
              { icon: <Users style={{ width: 22, height: 22, color: T }} />, title: 'Learner-Centred Teaching', desc: 'Our teachers engage pupils through discovery, discussion, and hands-on activities that make learning stick.' },
              { icon: <Layers style={{ width: 22, height: 22, color: T }} />, title: 'Structured Progression', desc: 'Well-defined class levels from Creche through JHS ensure seamless academic growth and readiness at each stage.' },
            ].map(({ icon, title, desc }) => (
              <div key={title} style={{ display: 'flex', gap: '1.25rem', padding: '2rem', background: '#f8fafb', borderRadius: '18px', alignItems: 'flex-start' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(13,148,136,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {icon}
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: DARK, marginBottom: '0.5rem' }}>{title}</h3>
                  <p style={{ fontSize: '14px', color: '#6b7280', lineHeight: 1.75 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ LEVELS & SUBJECTS (TABS) ══════════ */}
      {levels.length > 0 && (
        <section style={{ backgroundColor: '#f0f9f8', ...SEC_PAD }}>
          <div className="rw" style={WRAP}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.6rem' }}>Academic Programmes</p>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: DARK, letterSpacing: '-0.01em' }}>Levels &amp; Subjects</h2>
              <p style={{ fontSize: '15px', color: '#6b7280', marginTop: '0.75rem' }}>Select a level to explore the subjects offered.</p>
            </div>

            {/* Tab strip */}
            <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem', marginBottom: '2rem', scrollbarWidth: 'none' }}>
              {levels.map((level, i) => (
                <button
                  key={level.id}
                  onClick={() => setActiveLevel(i)}
                  style={{
                    whiteSpace: 'nowrap', flexShrink: 0,
                    padding: '0.6rem 1.4rem', borderRadius: '999px', border: 'none',
                    fontWeight: 700, fontSize: '14px', cursor: 'pointer',
                    backgroundColor: activeLevel === i ? T : '#fff',
                    color: activeLevel === i ? '#fff' : '#374151',
                    boxShadow: activeLevel === i ? `0 4px 14px rgba(13,148,136,0.3)` : '0 1px 4px rgba(0,0,0,0.08)',
                    transition: 'all 0.2s',
                  }}
                >
                  {level.name}
                </button>
              ))}
            </div>

            {/* Active level card */}
            {currentLevel && (
              <div style={{ background: '#fff', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 24px rgba(15,32,32,0.09)' }}>
                {/* Card header */}
                <div style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3030 100%)`, padding: '2rem 2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.4rem' }}>Academic Level</div>
                    <h3 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff' }}>{currentLevel.name}</h3>
                  </div>
                  <div style={{ background: 'rgba(13,148,136,0.15)', border: '1px solid rgba(13,148,136,0.3)', borderRadius: '12px', padding: '0.75rem 1.25rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fff' }}>{currentLevel.subjects.length}</div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '0.2rem' }}>Subjects</div>
                  </div>
                </div>

                {/* Subjects grid */}
                <div style={{ padding: '2.5rem' }}>
                  {currentLevel.subjects.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                      {currentLevel.subjects.map((s, idx) => (
                        <div
                          key={s.id}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.55rem 1.1rem', borderRadius: '10px', background: idx % 3 === 0 ? 'rgba(13,148,136,0.08)' : idx % 3 === 1 ? '#f8fafb' : 'rgba(15,32,32,0.05)', border: '1px solid rgba(13,148,136,0.12)' }}
                        >
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: T, flexShrink: 0 }} />
                          <span style={{ fontSize: '14px', fontWeight: 600, color: DARK }}>{s.name}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af', fontStyle: 'italic' }}>Subjects to be announced.</div>
                  )}
                </div>

                {/* Level navigation */}
                {levels.length > 1 && (
                  <div style={{ borderTop: '1px solid #f3f4f6', padding: '1.25rem 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button
                      onClick={() => setActiveLevel(p => Math.max(0, p - 1))}
                      disabled={activeLevel === 0}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '13px', fontWeight: 600, color: activeLevel === 0 ? '#d1d5db' : T, background: 'none', border: 'none', cursor: activeLevel === 0 ? 'not-allowed' : 'pointer', padding: 0 }}
                    >
                      <ChevronRight style={{ width: 16, height: 16, transform: 'rotate(180deg)' }} />
                      {activeLevel > 0 ? levels[activeLevel - 1].name : 'Previous'}
                    </button>
                    <span style={{ fontSize: '13px', color: '#9ca3af' }}>{activeLevel + 1} of {levels.length}</span>
                    <button
                      onClick={() => setActiveLevel(p => Math.min(levels.length - 1, p + 1))}
                      disabled={activeLevel === levels.length - 1}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '13px', fontWeight: 600, color: activeLevel === levels.length - 1 ? '#d1d5db' : T, background: 'none', border: 'none', cursor: activeLevel === levels.length - 1 ? 'not-allowed' : 'pointer', padding: 0 }}
                    >
                      {activeLevel < levels.length - 1 ? levels[activeLevel + 1].name : 'Next'}
                      <ChevronRight style={{ width: 16, height: 16 }} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ══════════ CURRICULUM ══════════ */}
      {page?.curriculum && (
        <section style={{ backgroundColor: '#fff', ...SEC_PAD }}>
          <div className="rw" style={WRAP}>
            <div className="rg-editorial" style={{ gap: '3rem', alignItems: 'start' }}>
              <div style={{ textAlign: 'center', paddingTop: '0.5rem' }}>
                <BookOpen style={{ width: 40, height: 40, color: T, margin: '0 auto', opacity: 0.4, marginBottom: '1rem' }} />
                <div style={{ width: '3px', height: '80px', backgroundColor: T, margin: '0.5rem auto', borderRadius: '2px', opacity: 0.5 }} />
                <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Curriculum</p>
              </div>
              <div>
                <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.6rem' }}>Our Approach</p>
                <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: DARK, letterSpacing: '-0.01em', marginBottom: '1.75rem' }}>What We Teach</h2>
                <div style={{ fontSize: '15px' }}>{parseTextBlocks(page.curriculum)}</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ══════════ TEACHING APPROACH ══════════ */}
      {page?.teaching_approach && (
        <section style={{ background: `linear-gradient(135deg, ${DARK} 0%, #122828 100%)`, ...SEC_PAD, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(13,148,136,0.06) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />
          <div className="rw" style={{ ...WRAP, position: 'relative', zIndex: 1 }}>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: 'rgba(13,148,136,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Users style={{ width: 24, height: 24, color: T }} />
                </div>
                <div>
                  <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em' }}>How We Teach</p>
                  <h2 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.01em' }}>Teaching Approach</h2>
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(13,148,136,0.18)', borderRadius: '20px', padding: '2.5rem 3rem', fontSize: '15px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.85 }}>
                {page.teaching_approach.split('\n').filter(p => p.trim()).map((line, i) => (
                  <p key={i} style={{ marginBottom: '0.75rem' }}>{line}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ══════════ CLASS STRUCTURE ══════════ */}
      {page?.class_structure && (
        <section style={{ backgroundColor: '#fff', ...SEC_PAD }}>
          <div className="rw" style={WRAP}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.6rem' }}>Organisation</p>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: DARK, letterSpacing: '-0.01em' }}>Class Structure</h2>
            </div>
            <div style={{ maxWidth: '760px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0' }}>
              {page.class_structure.split('\n').filter(p => p.trim()).map((line, i, arr) => {
                const hasLabel = line.includes(':') && line.indexOf(':') < 35;
                const colon = line.indexOf(':');
                const label = hasLabel ? line.slice(0, colon) : null;
                const rest = hasLabel ? line.slice(colon + 1).trim() : line;
                return (
                  <div key={i} style={{ display: 'flex', gap: '1.5rem', paddingBottom: i < arr.length - 1 ? '1.25rem' : 0, marginBottom: i < arr.length - 1 ? '0' : 0, position: 'relative' }}>
                    {/* Timeline line */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: T, flexShrink: 0, marginTop: '4px' }} />
                      {i < arr.length - 1 && <div style={{ width: '2px', flex: 1, backgroundColor: 'rgba(13,148,136,0.15)', marginTop: '4px', minHeight: '24px' }} />}
                    </div>
                    <div style={{ paddingBottom: i < arr.length - 1 ? '1.25rem' : 0 }}>
                      {label ? (
                        <>
                          <span style={{ fontWeight: 800, fontSize: '15px', color: DARK }}>{label}: </span>
                          <span style={{ fontSize: '15px', color: '#4b5563' }}>{rest}</span>
                        </>
                      ) : (
                        <p style={{ fontSize: '15px', color: '#4b5563', lineHeight: 1.75 }}>{rest}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ══════════ CTA STRIP ══════════ */}
      <section style={{ backgroundColor: T, paddingTop: '4rem', paddingBottom: '4rem' }}>
        <div className="rw" style={{ ...WRAP, textAlign: 'center' }}>
          <Award style={{ width: 40, height: 40, color: 'rgba(255,255,255,0.5)', margin: '0 auto 1.25rem' }} />
          <h2 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', marginBottom: '0.75rem', letterSpacing: '-0.01em' }}>Ready to Join Our School?</h2>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.8)', marginBottom: '2rem', maxWidth: '480px', margin: '0 auto 2rem' }}>
            Give your child the academic foundation they deserve. Admissions are open — apply today.
          </p>
          <Link
            to="/admissions"
            style={{ display: 'inline-block', backgroundColor: '#fff', color: T, fontWeight: 800, fontSize: '15px', padding: '0.9rem 2.5rem', borderRadius: '12px', textDecoration: 'none' }}
          >
            Apply Now
          </Link>
        </div>
      </section>

      {!page && levels.length === 0 && (
        <div style={{ textAlign: 'center', padding: '6rem 0', color: '#9ca3af' }}>
          <p>Academic details coming soon.</p>
        </div>
      )}

    </div>
  );
}
