import { useState } from 'react';
import { X, Send, Mail } from 'lucide-react';
import { submitContact } from '../api';
import { useTenant } from '../contexts/TenantContext';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ContactModal({ open, onClose }: Props) {
  const { schoolApiBase } = useTenant();
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  if (!open) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      await submitContact(schoolApiBase, form);
      setStatus('success');
      setMsg('Your message has been sent successfully. We will get back to you shortly.');
      setForm({ full_name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      setStatus('error');
      setMsg('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}
         style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl"
           onClick={e => e.stopPropagation()}
           style={{ backgroundColor: '#fff' }}>

        {/* Header */}
        <div className="px-6 py-5 flex items-center justify-between"
             style={{ backgroundColor: '#1e2a2a', borderBottom: '1px solid rgba(111,191,184,0.2)' }}>
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5" style={{ color: '#6fbfb8' }} />
            <h3 className="text-white font-bold text-lg">Contact Torrential Academy</h3>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6">
          {status === 'success' ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4"
                   style={{ background: 'rgba(111,191,184,0.15)' }}>
                <Send className="w-8 h-8" style={{ color: '#6fbfb8' }} />
              </div>
              <p className="font-medium text-lg" style={{ color: '#1e2a2a' }}>{msg}</p>
              <button onClick={onClose} className="mt-6 px-8 py-3 rounded-full font-bold text-sm"
                      style={{ background: '#6fbfb8', color: '#1e2a2a' }}>
                Close
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: '#1e2a2a' }}>Full Name *</label>
                  <input name="full_name" value={form.full_name} onChange={handleChange} required
                         placeholder="Your full name"
                         className="w-full px-4 py-3 rounded-xl border text-sm outline-none focus:ring-2"
                         style={{ borderColor: '#e2e8f0' }} />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: '#1e2a2a' }}>Phone</label>
                  <input name="phone" value={form.phone} onChange={handleChange}
                         placeholder="+233 ..."
                         className="w-full px-4 py-3 rounded-xl border text-sm outline-none focus:ring-2"
                         style={{ borderColor: '#e2e8f0' }} />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-1" style={{ color: '#1e2a2a' }}>Email *</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required
                       placeholder="your@email.com"
                       className="w-full px-4 py-3 rounded-xl border text-sm outline-none focus:ring-2"
                       style={{ borderColor: '#e2e8f0' }} />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-1" style={{ color: '#1e2a2a' }}>Subject</label>
                <input name="subject" value={form.subject} onChange={handleChange}
                       placeholder="How can we help?"
                       className="w-full px-4 py-3 rounded-xl border text-sm outline-none focus:ring-2"
                       style={{ borderColor: '#e2e8f0' }} />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-1" style={{ color: '#1e2a2a' }}>Message *</label>
                <textarea name="message" value={form.message} onChange={handleChange} required rows={4}
                          placeholder="Tell us more..."
                          className="w-full px-4 py-3 rounded-xl border text-sm outline-none focus:ring-2 resize-none"
                          style={{ borderColor: '#e2e8f0' }} />
              </div>
              {status === 'error' && (
                <p className="text-red-500 text-sm mb-4">{msg}</p>
              )}
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={onClose}
                        className="px-6 py-3 rounded-full border font-medium text-sm transition-colors"
                        style={{ borderColor: '#e2e8f0', color: '#555' }}>
                  Cancel
                </button>
                <button type="submit" disabled={status === 'loading'}
                        className="px-8 py-3 rounded-full font-bold text-sm flex items-center gap-2"
                        style={{ background: '#6fbfb8', color: '#1e2a2a' }}>
                  <Send className="w-4 h-4" />
                  {status === 'loading' ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
