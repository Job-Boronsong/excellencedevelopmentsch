import { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from 'lucide-react';
import { submitContact, getFooter } from '../api';
import type { FooterData } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';

const inputCls = 'w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-200 transition-colors';

export default function Contact() {
  const [footer, setFooter] = useState<FooterData | null>(null);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');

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

  const info = [
    { icon: MapPin, label: 'Address', value: footer?.address || 'Accra, Greater Accra, Ghana' },
    { icon: Phone, label: 'Phone', value: footer?.phone || '+233 24 000 0000' },
    { icon: Mail, label: 'Email', value: footer?.email || 'info@excellencedevelopmentschool.com' },
    { icon: Clock, label: 'Office Hours', value: 'Monday – Friday: 7:30 AM – 4:00 PM' },
  ];

  return (
    <div className="fade-up">
      {/* Hero */}
      <div className="py-16 px-4 text-white" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)` }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: T }}>We're Here to Help</p>
          <h1 className="text-4xl md:text-5xl font-black mb-4">Contact Us</h1>
          <p className="text-lg max-w-xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
            Have a question, concern, or just want to learn more? Reach out to us — we'd love to hear from you.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-5 gap-12">

          {/* Left — contact info */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: T }}>Get in Touch</p>
              <h2 className="text-2xl font-black text-gray-900 mb-4">Contact Information</h2>
              <p className="text-sm text-gray-500 leading-relaxed">
                Our friendly team is available during school hours. You can also visit us in person.
              </p>
            </div>

            <div className="space-y-4">
              {info.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-4 p-4 rounded-xl" style={{ background: '#f8fafb' }}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'rgba(13,148,136,0.1)' }}>
                    <Icon className="w-5 h-5" style={{ color: T }} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
                    <p className="text-sm font-medium text-gray-800">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* WhatsApp */}
            {footer?.whatsapp && (
              <a
                href={`https://wa.me/${footer.whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 px-5 py-3.5 rounded-xl font-semibold text-white text-sm transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#25d366' }}
              >
                📲 Chat on WhatsApp
              </a>
            )}

            {/* Map embed */}
            {footer?.map_embed && (
              <div className="rounded-xl overflow-hidden border border-gray-100">
                <div dangerouslySetInnerHTML={{ __html: footer.map_embed }} className="[&>iframe]:w-full [&>iframe]:h-48" />
              </div>
            )}
          </div>

          {/* Right — contact form */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl border border-gray-100 p-8">
              {status === 'success' ? (
                <div className="text-center py-12">
                  <CheckCircle className="w-14 h-14 mx-auto mb-4 text-green-500" />
                  <h3 className="text-2xl font-black text-gray-900 mb-3">Message Sent!</h3>
                  <p className="text-gray-500 mb-6">{msg}</p>
                  <button
                    onClick={() => { setStatus('idle'); setForm({ full_name: '', email: '', phone: '', subject: '', message: '' }); }}
                    className="px-7 py-3 rounded-lg font-semibold text-white"
                    style={{ backgroundColor: T }}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: T }}>Send a Message</p>
                    <h2 className="text-2xl font-black text-gray-900">How can we help you?</h2>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name *</label>
                      <input name="full_name" value={form.full_name} onChange={handleChange} required placeholder="Your name" className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                      <input name="phone" value={form.phone} onChange={handleChange} placeholder="+233 ..." className={inputCls} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address *</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="your@email.com" className={inputCls} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
                    <input name="subject" value={form.subject} onChange={handleChange} placeholder="What is this about?" className={inputCls} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Message *</label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      required
                      rows={5}
                      placeholder="Tell us more…"
                      className={`${inputCls} resize-none`}
                    />
                  </div>

                  {status === 'error' && (
                    <div className="p-3 rounded-lg bg-red-50 text-sm text-red-600">{msg}</div>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full py-3.5 rounded-lg font-semibold text-white flex items-center justify-center gap-2 transition-colors"
                    style={{ backgroundColor: T }}
                    onMouseEnter={e => { (e.currentTarget).style.backgroundColor = '#0f766e'; }}
                    onMouseLeave={e => { (e.currentTarget).style.backgroundColor = T; }}
                  >
                    <Send className="w-4 h-4" />
                    {status === 'loading' ? 'Sending…' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
