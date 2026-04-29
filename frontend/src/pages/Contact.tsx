import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle, ChevronRight } from 'lucide-react';
import { submitContact, getFooter } from '../api';
import type { FooterData } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';
const WRAP = { maxWidth: '1100px', margin: '0 auto', padding: '0 3rem' } as const;
const SEC_PAD = { paddingTop: '5rem', paddingBottom: '5rem' } as const;

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '0.75rem 1rem', borderRadius: '10px',
  border: '1.5px solid #e5e7eb', fontSize: '14px', color: DARK,
  outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
  transition: 'border-color 0.2s', backgroundColor: '#fff',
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

export default function Contact() {
  const [footer, setFooter] = useState<FooterData | null>(null);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [focused, setFocused] = useState<string | null>(null);

  useEffect(() => {
    getFooter().then(r => setFooter(r.data)).catch(() => {});
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      await submitContact(form);
      setStatus('success');
      setMsg('Thank you! Your message has been sent. We will get back to you within 24 hours.');
    } catch {
      setStatus('error');
      setMsg('Something went wrong. Please try again or call us directly.');
    }
  };

  const getInput = (name: string): React.CSSProperties => ({
    ...inputStyle,
    borderColor: focused === name ? T : '#e5e7eb',
    boxShadow: focused === name ? `0 0 0 3px rgba(13,148,136,0.08)` : 'none',
  });

  const contactItems = [
    { icon: MapPin, label: 'Address', value: footer?.address || 'Accra, Greater Accra, Ghana' },
    { icon: Phone, label: 'Phone', value: footer?.phone || '+233 24 000 0000' },
    { icon: Mail, label: 'Email', value: footer?.email || 'info@excellencedevelopmentschool.com' },
    { icon: Clock, label: 'Office Hours', value: 'Monday – Friday: 7:30 AM – 4:00 PM' },
  ];

  return (
    <div className="fade-up">

      {/* ══════════ HERO ══════════ */}
      <section style={{ background: `linear-gradient(135deg, ${DARK} 0%, #0a1a1a 60%, #122828 100%)`, paddingTop: '5rem', paddingBottom: '5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '380px', height: '380px', borderRadius: '50%', border: '1px solid rgba(13,148,136,0.12)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(13,148,136,0.07) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

        <div style={{ ...WRAP, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.4)' }} className="hover:text-white transition-colors">Home</Link>
            <ChevronRight style={{ width: 14, height: 14 }} />
            <span style={{ color: T }}>Contact</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(13,148,136,0.12)', border: '1px solid rgba(13,148,136,0.25)', borderRadius: '999px', padding: '0.35rem 1rem', marginBottom: '1.5rem' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: T, display: 'inline-block' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: T, letterSpacing: '0.06em', textTransform: 'uppercase' }}>We Are Here to Help</span>
              </div>
              <h1 style={{ fontSize: '3.5rem', fontWeight: 900, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
                Get in<br /><span style={{ color: T }}>Touch</span>
              </h1>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, maxWidth: '400px' }}>
                Have a question or want to learn more? We would love to hear from you — reach out any time.
              </p>
            </div>

            {/* Quick contact pills */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {[
                { icon: <Phone style={{ width: 18, height: 18, color: T }} />, label: 'Call Us', value: footer?.phone || '+233 24 000 0000' },
                { icon: <Mail style={{ width: 18, height: 18, color: T }} />, label: 'Email Us', value: footer?.email || 'info@excellencedevelopmentschool.com' },
                { icon: <Clock style={{ width: 18, height: 18, color: T }} />, label: 'Office Hours', value: 'Mon – Fri: 7:30 AM – 4:00 PM' },
              ].map(({ icon, label, value }) => (
                <div key={label} style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(13,148,136,0.15)', borderRadius: '14px', padding: '1rem 1.25rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(13,148,136,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
                  <div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{label}</div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', marginTop: '0.15rem' }}>{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ MAIN CONTENT ══════════ */}
      <section style={{ backgroundColor: '#f8fafb', ...SEC_PAD }}>
        <div style={WRAP}>
          <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '3rem', alignItems: 'start' }}>

            {/* ── Left: Info Panel ── */}
            <div style={{ position: 'sticky', top: '100px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

              {/* Contact cards */}
              {contactItems.map(({ icon: Icon, label, value }) => (
                <div key={label} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', background: '#fff', borderRadius: '16px', padding: '1.25rem 1.5rem', boxShadow: '0 2px 12px rgba(15,32,32,0.05)' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'rgba(13,148,136,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon style={{ width: 20, height: 20, color: T }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '11px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.3rem' }}>{label}</p>
                    <p style={{ fontSize: '14px', fontWeight: 600, color: DARK, lineHeight: 1.5 }}>{value}</p>
                  </div>
                </div>
              ))}

              {/* WhatsApp */}
              {footer?.whatsapp && (
                <a
                  href={`https://wa.me/${footer.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', padding: '1rem', borderRadius: '16px', backgroundColor: '#25d366', color: '#fff', fontWeight: 800, fontSize: '15px', textDecoration: 'none' }}
                >
                  <svg viewBox="0 0 24 24" style={{ width: 22, height: 22, fill: '#fff' }}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  Chat on WhatsApp
                </a>
              )}

              {/* Map */}
              {footer?.map_embed && (
                <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid #f3f4f6' }}>
                  <div dangerouslySetInnerHTML={{ __html: footer.map_embed }} style={{ display: 'block' }}
                    className="[&>iframe]:w-full [&>iframe]:h-52 [&>iframe]:block"
                  />
                </div>
              )}
            </div>

            {/* ── Right: Form ── */}
            <div style={{ background: '#fff', borderRadius: '24px', boxShadow: '0 4px 24px rgba(15,32,32,0.08)', overflow: 'hidden' }}>
              <div style={{ height: '4px', background: T }} />
              <div style={{ padding: '2.5rem 3rem' }}>
                {status === 'success' ? (
                  <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                    <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                      <CheckCircle style={{ width: 36, height: 36, color: '#16a34a' }} />
                    </div>
                    <h3 style={{ fontSize: '1.75rem', fontWeight: 900, color: DARK, marginBottom: '0.75rem' }}>Message Sent!</h3>
                    <p style={{ fontSize: '15px', color: '#6b7280', lineHeight: 1.7, marginBottom: '2.5rem' }}>{msg}</p>
                    <button
                      onClick={() => { setStatus('idle'); setForm({ full_name: '', email: '', phone: '', subject: '', message: '' }); }}
                      style={{ backgroundColor: T, color: '#fff', fontWeight: 800, fontSize: '15px', padding: '0.875rem 2rem', borderRadius: '12px', border: 'none', cursor: 'pointer' }}
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: T, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.4rem' }}>Send a Message</p>
                      <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: DARK }}>How can we help you?</h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                      <Field label="Full Name" required>
                        <input name="full_name" value={form.full_name} onChange={handleChange} required placeholder="Your name"
                          style={getInput('full_name')} onFocus={() => setFocused('full_name')} onBlur={() => setFocused(null)} />
                      </Field>
                      <Field label="Phone Number">
                        <input name="phone" value={form.phone} onChange={handleChange} placeholder="+233 ..."
                          style={getInput('phone')} onFocus={() => setFocused('phone')} onBlur={() => setFocused(null)} />
                      </Field>
                    </div>

                    <Field label="Email Address" required>
                      <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="your@email.com"
                        style={getInput('email')} onFocus={() => setFocused('email')} onBlur={() => setFocused(null)} />
                    </Field>

                    <Field label="Subject">
                      <input name="subject" value={form.subject} onChange={handleChange} placeholder="What is this about?"
                        style={getInput('subject')} onFocus={() => setFocused('subject')} onBlur={() => setFocused(null)} />
                    </Field>

                    <Field label="Message" required>
                      <textarea
                        name="message" value={form.message} onChange={handleChange} required rows={5}
                        placeholder="Tell us more…"
                        style={{ ...getInput('message'), resize: 'none' } as React.CSSProperties}
                        onFocus={() => setFocused('message')} onBlur={() => setFocused(null)}
                      />
                    </Field>

                    {status === 'error' && (
                      <div style={{ padding: '1rem 1.25rem', borderRadius: '12px', backgroundColor: '#fef2f2', border: '1px solid #fecaca' }}>
                        <p style={{ fontSize: '14px', color: '#dc2626' }}>{msg}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={status === 'loading'}
                      style={{ width: '100%', padding: '1rem', borderRadius: '14px', border: 'none', backgroundColor: T, color: '#fff', fontWeight: 800, fontSize: '16px', cursor: status === 'loading' ? 'not-allowed' : 'pointer', opacity: status === 'loading' ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                    >
                      <Send style={{ width: 18, height: 18 }} />
                      {status === 'loading' ? 'Sending…' : 'Send Message'}
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
