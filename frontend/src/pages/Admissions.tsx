import { useState, useEffect } from 'react';
import { getAdmissions, submitAdmission } from '../api';
import { CheckCircle, Upload } from 'lucide-react';
import type { AdmissionSetting } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';

const CLASS_CHOICES = [
  'Creche', 'Nursery', 'KG 1', 'KG 2',
  'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6',
  'JHS 1', 'JHS 2', 'JHS 3',
];

const STEPS = [
  { n: '01', title: 'Review Requirements', desc: 'Check the admission requirements for the class you are applying for.' },
  { n: '02', title: 'Fill the Form', desc: 'Complete the application form with accurate details for parent and child.' },
  { n: '03', title: 'Attach Documents', desc: 'Upload a passport photo, birth certificate, and previous school report.' },
  { n: '04', title: 'Await Confirmation', desc: 'Our team will contact you within 3 working days of your submission.' },
];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const inputCls = 'w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-200 transition-colors';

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

  return (
    <div className="fade-up">
      {/* Hero */}
      <div className="py-16 px-4 text-white" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)` }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: T }}>Join Our Family</p>
          <h1 className="text-4xl md:text-5xl font-black mb-4">Admissions</h1>
          <p className="text-lg max-w-xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
            We welcome students from Creche through JHS 3. Start your application today.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">

        {/* Steps */}
        <section>
          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>How to Apply</p>
          <h2 className="text-3xl font-black text-gray-900 mb-8">Application Process</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map(s => (
              <div key={s.n} className="p-6 rounded-xl" style={{ background: '#f8fafb' }}>
                <div className="text-3xl font-black mb-3" style={{ color: 'rgba(13,148,136,0.25)' }}>{s.n}</div>
                <h4 className="font-bold text-gray-900 mb-2">{s.title}</h4>
                <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Admission Info from DB */}
        {settings.length > 0 && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Requirements</p>
            <h2 className="text-3xl font-black text-gray-900 mb-8">Admission Information</h2>
            <div className="grid md:grid-cols-2 gap-5">
              {settings.map(s => (
                <div key={s.id} className="rounded-xl p-6 border border-gray-100 bg-white">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h4 className="font-bold text-gray-900">{s.class_name}</h4>
                    {s.term_start && (
                      <span className="text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0" style={{ background: 'rgba(13,148,136,0.1)', color: T }}>
                        {new Date(s.term_start).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                  {s.requirements && <p className="text-sm text-gray-600 leading-relaxed">{s.requirements}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Application Form */}
        <section>
          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Apply Now</p>
          <h2 className="text-3xl font-black text-gray-900 mb-8">Application Form</h2>

          {status === 'success' ? (
            <div className="rounded-xl p-12 text-center bg-green-50">
              <CheckCircle className="w-14 h-14 mx-auto mb-4 text-green-500" />
              <h3 className="text-2xl font-black text-gray-900 mb-3">Application Submitted!</h3>
              <p className="text-gray-600 mb-6">Our admissions team will contact you within 3 working days.</p>
              <button
                onClick={() => setStatus('idle')}
                className="px-8 py-3 rounded-lg font-semibold text-white"
                style={{ backgroundColor: T }}
              >
                Submit Another Application
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="rounded-xl border border-gray-100 bg-white p-8 space-y-8">

              {/* Parent */}
              <div>
                <h3 className="font-semibold text-gray-900 pb-3 mb-5 border-b border-gray-100">Parent / Guardian Information</h3>
                <div className="grid md:grid-cols-2 gap-5">
                  <Field label="Full Name *">
                    <input name="full_name" value={form.full_name} onChange={handleChange} required placeholder="Parent / Guardian full name" className={inputCls} />
                  </Field>
                  <Field label="Phone Number *">
                    <input name="phone" value={form.phone} onChange={handleChange} required placeholder="+233 ..." className={inputCls} />
                  </Field>
                  <div className="md:col-span-2">
                    <Field label="Email Address">
                      <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="your@email.com" className={inputCls} />
                    </Field>
                  </div>
                </div>
              </div>

              {/* Child */}
              <div>
                <h3 className="font-semibold text-gray-900 pb-3 mb-5 border-b border-gray-100">Child Information</h3>
                <div className="grid md:grid-cols-2 gap-5">
                  <Field label="Child's Full Name *">
                    <input name="child_name" value={form.child_name} onChange={handleChange} required placeholder="Child's full name" className={inputCls} />
                  </Field>
                  <Field label="Class Applying For *">
                    <select name="class_applying" value={form.class_applying} onChange={handleChange} required className={inputCls}>
                      <option value="">Select class...</option>
                      {CLASS_CHOICES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </Field>
                </div>
              </div>

              {/* Documents */}
              <div>
                <h3 className="font-semibold text-gray-900 pb-3 mb-5 border-b border-gray-100">Required Documents</h3>
                <div className="grid md:grid-cols-3 gap-5">
                  {[
                    { name: 'passport_photo', label: 'Passport Photo', accept: 'image/*' },
                    { name: 'birth_certificate', label: 'Birth Certificate', accept: 'image/*,.pdf' },
                    { name: 'previous_report', label: 'Previous Report (optional)', accept: 'image/*,.pdf' },
                  ].map(field => (
                    <Field key={field.name} label={field.label}>
                      <label
                        className="flex flex-col items-center justify-center h-28 rounded-lg border-2 border-dashed cursor-pointer transition-colors hover:border-teal-400"
                        style={{ borderColor: '#e5e7eb' }}
                      >
                        <Upload className="w-5 h-5 mb-2 text-gray-400" />
                        <span className="text-xs text-gray-400">
                          {(form as Record<string, unknown>)[field.name]
                            ? ((form as Record<string, File | null>)[field.name]?.name ?? 'File selected')
                            : 'Click to upload'}
                        </span>
                        <input type="file" name={field.name} accept={field.accept} className="hidden" onChange={handleFile} />
                      </label>
                    </Field>
                  ))}
                </div>
              </div>

              {status === 'error' && (
                <div className="p-4 rounded-lg bg-red-50 text-sm text-red-600">
                  {msg.split('\n').map((m, i) => <p key={i}>{m}</p>)}
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full py-3.5 rounded-lg font-semibold text-white transition-colors"
                style={{ backgroundColor: T }}
                onMouseEnter={e => { (e.currentTarget).style.backgroundColor = '#0f766e'; }}
                onMouseLeave={e => { (e.currentTarget).style.backgroundColor = T; }}
              >
                {status === 'loading' ? 'Submitting…' : 'Submit Application'}
              </button>
            </form>
          )}
        </section>

      </div>
    </div>
  );
}
