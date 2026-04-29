import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdmissions, submitAdmission } from '../api';
import { ChevronRight, Upload, CheckCircle, Phone, Mail, FileText, User } from 'lucide-react';
import type { AdmissionSetting } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';
const WRAP = { maxWidth: '1100px', margin: '0 auto', padding: '0 3rem' } as const;
const SEC_PAD = { paddingTop: '5rem', paddingBottom: '5rem' } as const;

const CLASS_CHOICES = [
  'Creche', 'Nursery', 'KG 1', 'KG 2',
  'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6',
  'JHS 1', 'JHS 2', 'JHS 3',
];

const STEPS = [
  { n: '01', title: 'Review Requirements', desc: 'Check the admission requirements for the class you are applying for and gather your documents.', icon: <FileText style={{ width: 20, height: 20, color: T }} /> },
  { n: '02', title: 'Fill the Form', desc: 'Complete the application form below with accurate details for both parent and child.', icon: <User style={{ width: 20, height: 20, color: T }} /> },
  { n: '03', title: 'Attach Documents', desc: 'Upload a passport photo, birth certificate, and previous school report if available.', icon: <Upload style={{ width: 20, height: 20, color: T }} /> },
  { n: '04', title: 'Await Confirmation', desc: 'Our admissions team will contact you within 3 working days of your submission.', icon: <CheckCircle style={{ width: 20, height: 20, color: T }} /> },
];

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '0.75rem 1rem', borderRadius: '10px',
  border: '1.5px solid #e5e7eb', fontSize: '14px', color: DARK,
  outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
  transition: 'border-color 0.2s',
};

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#374151', marginBottom: '0.5rem' }}>
        {label}{required && <span style={{ color: T, marginLeft: '2px' }}>*</span>}
      </label>
      {children}
    </div>
  );
}

export default function Admissions() {
  const [settings, setSettings] = useState<AdmissionSetting[]>([]);
  const [form, setForm] = useState({
    full_name: '', phone: '', email: '', child_name: '', class_applying: '',
    passport_photo: null as File | null,
    birth_certificate: null as File | null,
    previous_report: null as File | null,
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [focused, setFocused] = useState<string | null>(null);

  useEffect(() => {
    getAdmissions().then(r => setSettings(r.data.settings || [])).catch(() => {});
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setForm(f => ({ ...f, [e.target.name]: e.target.files![0] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v as string | Blob); });
    try {
      await submitAdmission(fd);
      setStatus('success');
    } catch (err: unknown) {
      setStatus('error');
      const axErr = err as { response?: { data?: Record<string, string[]> } };
      const errs = axErr.response?.data;
      setMsg(errs
        ? Object.entries(errs).map(([k, v]) => `${k}: ${v.join(', ')}`).join('\n')
        : 'Submission failed. Please check your details and try again.'
      );
    }
  };

  const getInput = (name: string) => ({
    ...inputStyle,
    borderColor: focused === name ? T : '#e5e7eb',
    boxShadow: focused === name ? `0 0 0 3px rgba(13,148,136,0.08)` : 'none',
  });

  return (
    <div className="fade-up">

      {/* ══════════ HERO ══════════ */}
      <section style={{ background: `linear-gradient(135deg, ${DARK} 0%, #0a1a1a 60%, #122828 100%)`, paddingTop: '5rem', paddingBottom: '5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '380px', height: '380px', borderRadius: '50%', border: '1px solid rgba(13,148,136,0.12)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '260px', height: '260px', borderRadius: '50%', border: '1px solid rgba(13,148,136,0.08)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(13,148,136,0.07) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

        <div style={{ ...WRAP, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.4)' }} className="hover:text-white transition-colors">Home</Link>
            <ChevronRight style={{ width: 14, height: 14 }} />
            <span style={{ color: T }}>Admissions</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(13,148,136,0.12)', border: '1px solid rgba(13,148,136,0.25)', borderRadius: '999px', padding: '0.35rem 1rem', marginBottom: '1.5rem' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: T, display: 'inline-block' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: T, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Admissions Open</span>
              </div>
              <h1 style={{ fontSize: '3.5rem', fontWeight: 900, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
                Join Our<br /><span style={{ color: T }}>School Family</span>
              </h1>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, maxWidth: '400px', marginBottom: '2rem' }}>
                We welcome students from Creche through JHS 3. Give your child the excellence they deserve — apply today.
              </p>
              <a
                href="#apply"
                style={{ display: 'inline-block', backgroundColor: T, color: '#fff', fontWeight: 800, fontSize: '15px', padding: '0.9rem 2.25rem', borderRadius: '12px', textDecoration: 'none' }}
              >
                Start Application
              </a>
            </div>

            {/* Info cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { icon: <CheckCircle style={{ width: 20, height: 20, color: T }} />, title: 'Open to All', desc: 'We accept applications for all classes — Creche to JHS 3.' },
                { icon: <Phone style={{ width: 20, height: 20, color: T }} />, title: '3-Day Response', desc: 'Our team will contact you within 3 working days of submission.' },
                { icon: <Mail style={{ width: 20, height: 20, color: T }} />, title: 'Simple Process', desc: "Fill the form, attach your documents, and you're done." },
              ].map(({ icon, title, desc }) => (
                <div key={title} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(13,148,136,0.15)', borderRadius: '16px', padding: '1.25rem 1.5rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(13,148,136,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '15px', color: '#fff', marginBottom: '0.2rem' }}>{title}</div>
                    <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ PROCESS STEPS ══════════ */}
      <section style={{ backgroundColor: '#fff', ...SEC_PAD }}>
        <div style={WRAP}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.6rem' }}>How to Apply</p>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: DARK, letterSpacing: '-0.01em' }}>Application Process</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0', position: 'relative', maxWidth: '960px', margin: '0 auto' }}>
            {/* Connecting line */}
            <div style={{ position: 'absolute', top: '28px', left: 'calc(12.5% + 1rem)', right: 'calc(12.5% + 1rem)', height: '2px', backgroundColor: 'rgba(13,148,136,0.15)', zIndex: 0 }} />

            {STEPS.map((s, i) => (
              <div key={s.n} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0 1.25rem', position: 'relative', zIndex: 1 }}>
                {/* Circle */}
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: i === 0 ? T : '#fff', border: `2px solid ${i === 0 ? T : 'rgba(13,148,136,0.25)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', boxShadow: i === 0 ? `0 4px 16px rgba(13,148,136,0.3)` : 'none' }}>
                  <span style={{ fontSize: '15px', fontWeight: 900, color: i === 0 ? '#fff' : T }}>{s.n}</span>
                </div>
                <h4 style={{ fontSize: '15px', fontWeight: 800, color: DARK, marginBottom: '0.5rem' }}>{s.title}</h4>
                <p style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ REQUIREMENTS (from DB) ══════════ */}
      {settings.length > 0 && (
        <section style={{ backgroundColor: '#f0f9f8', ...SEC_PAD }}>
          <div style={WRAP}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.6rem' }}>What You Need</p>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: DARK, letterSpacing: '-0.01em' }}>Admission Requirements</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem', maxWidth: '860px', margin: '0 auto' }}>
              {settings.map(s => (
                <div key={s.id} style={{ background: '#fff', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 2px 12px rgba(15,32,32,0.06)' }}>
                  <div style={{ background: DARK, padding: '1.1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h4 style={{ fontWeight: 800, fontSize: '15px', color: '#fff' }}>{s.class_name}</h4>
                    {s.term_start && (
                      <span style={{ fontSize: '12px', fontWeight: 600, color: T, background: 'rgba(13,148,136,0.15)', padding: '0.25rem 0.75rem', borderRadius: '999px', whiteSpace: 'nowrap' }}>
                        From {new Date(s.term_start).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                  <div style={{ padding: '1.25rem 1.5rem' }}>
                    {s.requirements && <p style={{ fontSize: '14px', color: '#4b5563', lineHeight: 1.8 }}>{s.requirements}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════ APPLICATION FORM ══════════ */}
      <section id="apply" style={{ backgroundColor: '#fff', ...SEC_PAD }}>
        <div style={WRAP}>
          <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '4rem', alignItems: 'start' }}>

            {/* Sidebar */}
            <div style={{ position: 'sticky', top: '100px' }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.6rem' }}>Apply Now</p>
              <h2 style={{ fontSize: '2rem', fontWeight: 900, color: DARK, letterSpacing: '-0.01em', lineHeight: 1.2, marginBottom: '1.25rem' }}>Application Form</h2>
              <p style={{ fontSize: '14px', color: '#6b7280', lineHeight: 1.8, marginBottom: '2rem' }}>
                Fill in the form accurately. Fields marked with <span style={{ color: T, fontWeight: 700 }}>*</span> are required.
              </p>

              {/* Documents checklist */}
              <div style={{ background: '#f0f9f8', borderRadius: '16px', padding: '1.5rem' }}>
                <p style={{ fontSize: '13px', fontWeight: 800, color: DARK, marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Documents Needed</p>
                {[
                  'Passport-size photo of child',
                  'Birth certificate (PDF or image)',
                  'Previous school report (optional)',
                ].map((doc, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'rgba(13,148,136,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: T, display: 'block' }} />
                    </div>
                    <p style={{ fontSize: '13px', color: '#374151', lineHeight: 1.6 }}>{doc}</p>
                  </div>
                ))}
              </div>

              {/* Contact */}
              <div style={{ marginTop: '1.5rem', borderTop: '1px solid #f3f4f6', paddingTop: '1.5rem' }}>
                <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '0.5rem' }}>Need help? Contact us:</p>
                <Link to="/contact" style={{ fontSize: '14px', fontWeight: 700, color: T, textDecoration: 'none' }}>Visit our Contact page →</Link>
              </div>
            </div>

            {/* Form */}
            <div>
              {status === 'success' ? (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '24px', padding: '4rem 3rem', textAlign: 'center' }}>
                  <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                    <CheckCircle style={{ width: 36, height: 36, color: '#16a34a' }} />
                  </div>
                  <h3 style={{ fontSize: '1.75rem', fontWeight: 900, color: DARK, marginBottom: '0.75rem' }}>Application Submitted!</h3>
                  <p style={{ fontSize: '15px', color: '#4b5563', marginBottom: '2.5rem', lineHeight: 1.7 }}>
                    Thank you for applying. Our admissions team will review your application and contact you within <strong>3 working days</strong>.
                  </p>
                  <button
                    onClick={() => { setStatus('idle'); setForm({ full_name: '', phone: '', email: '', child_name: '', class_applying: '', passport_photo: null, birth_certificate: null, previous_report: null }); }}
                    style={{ backgroundColor: T, color: '#fff', fontWeight: 800, fontSize: '15px', padding: '0.9rem 2.25rem', borderRadius: '12px', border: 'none', cursor: 'pointer' }}
                  >
                    Submit Another Application
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>

                  {/* Section 1: Parent */}
                  <div style={{ background: '#fff', border: '1.5px solid #f3f4f6', borderRadius: '20px', padding: '2rem 2.25rem', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1.75rem', paddingBottom: '1.25rem', borderBottom: '1px solid #f3f4f6' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: 'rgba(13,148,136,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontWeight: 900, fontSize: '14px', color: T }}>1</span>
                      </div>
                      <h3 style={{ fontWeight: 800, fontSize: '16px', color: DARK }}>Parent / Guardian Information</h3>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                      <Field label="Full Name" required>
                        <input
                          name="full_name" value={form.full_name} onChange={handleChange} required
                          placeholder="Parent / Guardian full name"
                          style={getInput('full_name')}
                          onFocus={() => setFocused('full_name')} onBlur={() => setFocused(null)}
                        />
                      </Field>
                      <Field label="Phone Number" required>
                        <input
                          name="phone" value={form.phone} onChange={handleChange} required
                          placeholder="+233 ..."
                          style={getInput('phone')}
                          onFocus={() => setFocused('phone')} onBlur={() => setFocused(null)}
                        />
                      </Field>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <Field label="Email Address">
                          <input
                            name="email" type="email" value={form.email} onChange={handleChange}
                            placeholder="your@email.com"
                            style={getInput('email')}
                            onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}
                          />
                        </Field>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Child */}
                  <div style={{ background: '#fff', border: '1.5px solid #f3f4f6', borderRadius: '20px', padding: '2rem 2.25rem', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1.75rem', paddingBottom: '1.25rem', borderBottom: '1px solid #f3f4f6' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: 'rgba(13,148,136,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontWeight: 900, fontSize: '14px', color: T }}>2</span>
                      </div>
                      <h3 style={{ fontWeight: 800, fontSize: '16px', color: DARK }}>Child Information</h3>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                      <Field label="Child's Full Name" required>
                        <input
                          name="child_name" value={form.child_name} onChange={handleChange} required
                          placeholder="Child's full name"
                          style={getInput('child_name')}
                          onFocus={() => setFocused('child_name')} onBlur={() => setFocused(null)}
                        />
                      </Field>
                      <Field label="Class Applying For" required>
                        <select
                          name="class_applying" value={form.class_applying} onChange={handleChange} required
                          style={{ ...getInput('class_applying'), appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.875rem center', paddingRight: '2.5rem', cursor: 'pointer' }}
                          onFocus={() => setFocused('class_applying')} onBlur={() => setFocused(null)}
                        >
                          <option value="">Select class...</option>
                          {CLASS_CHOICES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </Field>
                    </div>
                  </div>

                  {/* Section 3: Documents */}
                  <div style={{ background: '#fff', border: '1.5px solid #f3f4f6', borderRadius: '20px', padding: '2rem 2.25rem', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1.75rem', paddingBottom: '1.25rem', borderBottom: '1px solid #f3f4f6' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: 'rgba(13,148,136,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontWeight: 900, fontSize: '14px', color: T }}>3</span>
                      </div>
                      <h3 style={{ fontWeight: 800, fontSize: '16px', color: DARK }}>Required Documents</h3>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                      {[
                        { name: 'passport_photo', label: 'Passport Photo', accept: 'image/*', required: true },
                        { name: 'birth_certificate', label: 'Birth Certificate', accept: 'image/*,.pdf', required: true },
                        { name: 'previous_report', label: 'Previous Report', accept: 'image/*,.pdf', required: false },
                      ].map(field => {
                        const file = (form as unknown as Record<string, File | null>)[field.name];
                        return (
                          <Field key={field.name} label={field.label} required={field.required}>
                            <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '110px', borderRadius: '12px', border: `2px dashed ${file ? T : '#e5e7eb'}`, cursor: 'pointer', background: file ? 'rgba(13,148,136,0.04)' : '#fafafa', transition: 'all 0.2s' }}>
                              {file ? (
                                <>
                                  <CheckCircle style={{ width: 22, height: 22, color: T, marginBottom: '0.4rem' }} />
                                  <span style={{ fontSize: '12px', color: T, fontWeight: 600, textAlign: 'center', padding: '0 0.5rem', wordBreak: 'break-all' }}>{file.name}</span>
                                </>
                              ) : (
                                <>
                                  <Upload style={{ width: 20, height: 20, color: '#9ca3af', marginBottom: '0.4rem' }} />
                                  <span style={{ fontSize: '12px', color: '#9ca3af' }}>Click to upload</span>
                                </>
                              )}
                              <input type="file" name={field.name} accept={field.accept} style={{ display: 'none' }} onChange={handleFile} />
                            </label>
                          </Field>
                        );
                      })}
                    </div>
                  </div>

                  {/* Error */}
                  {status === 'error' && (
                    <div style={{ padding: '1rem 1.25rem', borderRadius: '12px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', marginBottom: '1.25rem' }}>
                      {msg.split('\n').map((m, i) => <p key={i} style={{ fontSize: '14px', color: '#dc2626' }}>{m}</p>)}
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    style={{ width: '100%', padding: '1rem', borderRadius: '14px', border: 'none', backgroundColor: T, color: '#fff', fontWeight: 800, fontSize: '16px', cursor: status === 'loading' ? 'not-allowed' : 'pointer', opacity: status === 'loading' ? 0.7 : 1, transition: 'all 0.2s' }}
                  >
                    {status === 'loading' ? 'Submitting…' : 'Submit Application →'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
