import { useState, useEffect } from 'react';
import { getAdmissions, submitAdmission } from '../api';
import { CheckCircle, Upload } from 'lucide-react';
import type { AdmissionSetting } from '../types';

const CLASS_CHOICES = [
  'Creche','Nursery','KG 1','KG 2',
  'Primary 1','Primary 2','Primary 3','Primary 4','Primary 5','Primary 6',
  'JHS 1','JHS 2','JHS 3',
];

const STEPS = [
  { num: '01', title: 'Check Requirements', desc: 'Review the admission requirements for the class you are applying to.' },
  { num: '02', title: 'Complete Application', desc: 'Fill in the form below with accurate parent and child details.' },
  { num: '03', title: 'Submit Documents', desc: 'Attach the required documents: passport photo and birth certificate.' },
  { num: '04', title: 'Await Response', desc: 'Our admissions team will contact you within 3 working days.' },
];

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

  useEffect(() => {
    getAdmissions().then(r => setSettings(r.data.settings)).catch(() => {});
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files?.[0]) setForm(f => ({ ...f, [name]: files[0] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v as string | Blob); });
    try {
      await submitAdmission(fd);
      setStatus('success');
      setMsg('Application submitted successfully! Our admissions team will contact you within 3 working days.');
      setForm({ full_name: '', phone: '', email: '', child_name: '', class_applying: '', passport_photo: null, birth_certificate: null, previous_report: null });
    } catch (err: unknown) {
      setStatus('error');
      const axiosErr = err as { response?: { data?: Record<string, string[]> } };
      const errors = axiosErr.response?.data;
      if (errors) {
        const messages = Object.entries(errors).map(([k, v]) => `${k}: ${v.join(', ')}`).join('\n');
        setMsg(messages);
      } else {
        setMsg('Submission failed. Please check your details and try again.');
      }
    }
  };

  return (
    <div className="page-transition">
      {/* Hero */}
      <div className="py-20 px-4 text-white" style={{ background: 'linear-gradient(135deg, #1e2a2a 0%, #0a524a 100%)' }}>
        <div className="max-w-4xl mx-auto">
          <h1 className="font-black text-4xl md:text-5xl mb-4">Admissions</h1>
          <p className="text-lg" style={{ color: 'rgba(255,255,255,0.8)' }}>Join the Excellence &amp; Development family. We welcome students from Creche through JHS 3.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">

        {/* Steps */}
        <section>
          <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>How to Apply</p>
          <h2 className="font-black text-3xl mb-8" style={{ color: '#1e2a2a' }}>Application Process</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map(s => (
              <div key={s.num} className="rounded-2xl p-6" style={{ background: '#f8faf9' }}>
                <div className="text-3xl font-black mb-3" style={{ color: 'rgba(111,191,184,0.4)' }}>{s.num}</div>
                <h4 className="font-bold mb-2" style={{ color: '#1e2a2a' }}>{s.title}</h4>
                <p className="text-sm leading-relaxed" style={{ color: '#555' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Settings */}
        {settings.length > 0 && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>Requirements</p>
            <h2 className="font-black text-3xl mb-8" style={{ color: '#1e2a2a' }}>Admission Information</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {settings.map(s => (
                <div key={s.id} className="rounded-2xl p-6 border" style={{ background: '#fff', borderColor: '#e2e8f0' }}>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold" style={{ color: '#1e2a2a' }}>{s.class_name}</h4>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: 'rgba(111,191,184,0.12)', color: '#0f766e' }}>
                      {new Date(s.term_start).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })} – {new Date(s.term_end).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  {s.requirements && <p className="text-sm leading-relaxed" style={{ color: '#555' }}>{s.requirements}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Application Form */}
        <section>
          <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#6fbfb8' }}>Apply Now</p>
          <h2 className="font-black text-3xl mb-8" style={{ color: '#1e2a2a' }}>Application Form</h2>

          {status === 'success' ? (
            <div className="rounded-2xl p-12 text-center" style={{ background: '#f0fdf4' }}>
              <CheckCircle className="w-16 h-16 mx-auto mb-4" style={{ color: '#16a34a' }} />
              <h3 className="font-black text-2xl mb-3" style={{ color: '#1e2a2a' }}>Application Submitted!</h3>
              <p className="text-base mb-6" style={{ color: '#555' }}>{msg}</p>
              <button onClick={() => setStatus('idle')}
                      className="px-8 py-3 rounded-full font-bold"
                      style={{ background: '#6fbfb8', color: '#1e2a2a' }}>
                Submit Another Application
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="rounded-2xl p-8 border" style={{ background: '#fff', borderColor: '#e2e8f0' }}>
              <div className="mb-8">
                <h3 className="font-bold text-lg mb-5 pb-3 border-b" style={{ color: '#1e2a2a', borderColor: '#e2e8f0' }}>Parent / Guardian Information</h3>
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e2a2a' }}>Full Name *</label>
                    <input name="full_name" value={form.full_name} onChange={handleChange} required
                           placeholder="Parent / Guardian full name"
                           className="w-full px-4 py-3 rounded-xl border text-sm outline-none"
                           style={{ borderColor: '#e2e8f0' }} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e2a2a' }}>Phone Number *</label>
                    <input name="phone" value={form.phone} onChange={handleChange} required
                           placeholder="+233 ..."
                           className="w-full px-4 py-3 rounded-xl border text-sm outline-none"
                           style={{ borderColor: '#e2e8f0' }} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e2a2a' }}>Email Address</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange}
                           placeholder="your@email.com"
                           className="w-full px-4 py-3 rounded-xl border text-sm outline-none"
                           style={{ borderColor: '#e2e8f0' }} />
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="font-bold text-lg mb-5 pb-3 border-b" style={{ color: '#1e2a2a', borderColor: '#e2e8f0' }}>Child Information</h3>
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e2a2a' }}>Child's Full Name *</label>
                    <input name="child_name" value={form.child_name} onChange={handleChange} required
                           placeholder="Child's full name"
                           className="w-full px-4 py-3 rounded-xl border text-sm outline-none"
                           style={{ borderColor: '#e2e8f0' }} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e2a2a' }}>Class Applying For *</label>
                    <select name="class_applying" value={form.class_applying} onChange={handleChange} required
                            className="w-full px-4 py-3 rounded-xl border text-sm outline-none"
                            style={{ borderColor: '#e2e8f0' }}>
                      <option value="">Select a class...</option>
                      {CLASS_CHOICES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="font-bold text-lg mb-5 pb-3 border-b" style={{ color: '#1e2a2a', borderColor: '#e2e8f0' }}>Documents</h3>
                <div className="grid md:grid-cols-3 gap-5">
                  {[
                    { name: 'passport_photo', label: "Passport Photo", accept: 'image/*' },
                    { name: 'birth_certificate', label: "Birth Certificate", accept: 'image/*,.pdf' },
                    { name: 'previous_report', label: "Previous Report (optional)", accept: 'image/*,.pdf' },
                  ].map(field => (
                    <div key={field.name}>
                      <label className="block text-sm font-semibold mb-1.5" style={{ color: '#1e2a2a' }}>{field.label}</label>
                      <label className="flex flex-col items-center justify-center h-28 rounded-xl border-2 border-dashed cursor-pointer transition-colors"
                             style={{ borderColor: '#e2e8f0' }}
                             onMouseEnter={e => { (e.currentTarget).style.borderColor = '#6fbfb8'; }}
                             onMouseLeave={e => { (e.currentTarget).style.borderColor = '#e2e8f0'; }}>
                        <Upload className="w-6 h-6 mb-2" style={{ color: '#6fbfb8' }} />
                        <span className="text-xs font-medium" style={{ color: '#555' }}>
                          {(form as Record<string, unknown>)[field.name] ? ((form as Record<string, File | null>)[field.name]?.name ?? 'File selected') : 'Click to upload'}
                        </span>
                        <input type="file" name={field.name} accept={field.accept} className="hidden" onChange={handleFile} />
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {status === 'error' && (
                <div className="mb-5 p-4 rounded-xl text-sm" style={{ background: '#fef2f2', color: '#dc2626' }}>
                  {msg.split('\n').map((m, i) => <p key={i}>{m}</p>)}
                </div>
              )}

              <button type="submit" disabled={status === 'loading'}
                      className="w-full py-4 rounded-full font-bold text-base transition-all"
                      style={{ background: '#6fbfb8', color: '#1e2a2a' }}>
                {status === 'loading' ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
