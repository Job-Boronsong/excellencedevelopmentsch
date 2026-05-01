import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FileText, Calendar, Image, Camera, Settings,
  Plus, Pencil, Trash2, X, Check, ChevronLeft,
  Globe, Phone, Mail, MapPin, Link2,
  ArrowLeft, AlertCircle, Loader2, ClipboardList,
  MessageSquare, Home, BookOpen, GraduationCap, BookMarked, Sliders,
  Upload, Palette,
} from 'lucide-react';
import {
  schoolApi,
  adminGetNews, adminCreateNews, adminUpdateNews, adminDeleteNews,
  adminGetEvents, adminCreateEvent, adminUpdateEvent, adminDeleteEvent,
  adminGetHeroSlides, adminCreateHeroSlide, adminUpdateHeroSlide, adminDeleteHeroSlide,
  adminGetGallery, adminAddGalleryImage, adminAddGalleryCategory, adminDeleteGalleryImage,
  adminGetFooter, adminUpdateFooter, adminUploadLogo, adminDeleteLogo,
  adminGetAdmissions, adminUpdateAdmissionStatus,
  adminGetContactMessages, adminDeleteContactMessage,
  adminGetHomepage, adminUpdateHomepage,
  adminGetAbout, adminUpdateAbout,
  adminGetAcademicLevels, adminCreateAcademicLevel, adminUpdateAcademicLevel, adminDeleteAcademicLevel,
  adminCreateSubject, adminDeleteSubject,
  adminGetAcademicsPage, adminUpdateAcademicsPage,
  adminGetAdmissionSettings, adminCreateAdmissionSetting, adminUpdateAdmissionSetting, adminDeleteAdmissionSetting,
} from '../../api';
import { useTenant } from '../../contexts/TenantContext';
import { getContrastColor, applyBrandingVars } from '../../utils/branding';

const T = '#0096c7';
const DARK = '#012a4a';
const GOLD = '#c8960c';

type Section = 'news' | 'events' | 'hero' | 'gallery' | 'admissions' | 'messages' | 'homepage' | 'about' | 'academic-levels' | 'academics-page' | 'admission-settings' | 'settings';

const NAV: { id: Section; icon: typeof FileText; label: string; desc: string }[] = [
  { id: 'news',               icon: FileText,      label: 'News & Articles',    desc: 'Publish school news' },
  { id: 'events',             icon: Calendar,      label: 'Events',             desc: 'Upcoming school events' },
  { id: 'hero',               icon: Image,         label: 'Hero Slides',        desc: 'Homepage banner slides' },
  { id: 'gallery',            icon: Camera,        label: 'Gallery Images',     desc: 'School photo albums' },
  { id: 'academic-levels',    icon: GraduationCap, label: 'Academic Levels',    desc: 'Classes & subjects' },
  { id: 'academics-page',     icon: BookMarked,    label: 'Academics Page',     desc: 'Curriculum & teaching' },
  { id: 'admissions',         icon: ClipboardList, label: 'Admissions',         desc: 'Student applications' },
  { id: 'admission-settings', icon: Sliders,       label: 'Admission Settings', desc: 'Requirements & term dates' },
  { id: 'messages',           icon: MessageSquare, label: 'Contact Messages',   desc: 'Messages from visitors' },
  { id: 'homepage',           icon: Home,          label: 'Homepage Content',   desc: 'Welcome text & mission' },
  { id: 'about',              icon: BookOpen,      label: 'About Page',         desc: 'School background & values' },
  { id: 'settings',           icon: Settings,      label: 'School Settings',    desc: 'Footer & contact info' },
];

// ─── Shared UI helpers ────────────────────────────────────────────────────────

function Pill({ children, green }: { children: React.ReactNode; green?: boolean }) {
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 999,
      color: green ? '#065f46' : '#92400e',
      background: green ? '#d1fae5' : '#fef3c7',
    }}>{children}</span>
  );
}

function Btn({ children, onClick, variant = 'primary', small, disabled, type = 'button' }: {
  children: React.ReactNode; onClick?: () => void;
  variant?: 'primary' | 'danger' | 'ghost' | 'gold'; small?: boolean;
  disabled?: boolean; type?: 'button' | 'submit';
}) {
  const bg: Record<string, string> = { primary: T, danger: '#ef4444', ghost: '#f3f4f6', gold: GOLD };
  const col: Record<string, string> = { primary: '#fff', danger: '#fff', ghost: '#374151', gold: '#fff' };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        background: bg[variant], color: col[variant],
        border: 'none', borderRadius: 8, cursor: disabled ? 'not-allowed' : 'pointer',
        padding: small ? '6px 14px' : '10px 20px',
        fontSize: small ? 12 : 13, fontWeight: 700,
        display: 'inline-flex', alignItems: 'center', gap: 6,
        opacity: disabled ? 0.6 : 1, transition: 'opacity 0.15s',
      }}
    >{children}</button>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: DARK, marginBottom: 5 }}>
        {label}{required && <span style={{ color: '#ef4444', marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const INPUT = {
  width: '100%', padding: '10px 12px', borderRadius: 8,
  border: '1px solid #e5e7eb', fontSize: 13, color: DARK,
  background: '#fff', boxSizing: 'border-box' as const,
  outline: 'none', fontFamily: 'inherit',
};

const TEXTAREA = { ...INPUT, resize: 'vertical' as const, minHeight: 100 };

// ─── Modal ────────────────────────────────────────────────────────────────────

function Modal({ title, onClose, onSave, saving, children, wide }: {
  title: string; onClose: () => void; onSave?: () => void;
  saving?: boolean; children: React.ReactNode; wide?: boolean;
}) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.5)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: '1rem',
    }} onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 16, width: '100%',
          maxWidth: wide ? 740 : 540, maxHeight: '90vh',
          overflow: 'auto', boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
        }}
      >
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontWeight: 800, fontSize: 16, color: DARK, margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: 4 }}>
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>
        <div style={{ padding: '1.5rem' }}>{children}</div>
        {onSave && (
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #f3f4f6', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
            <Btn onClick={onSave} disabled={saving}>
              {saving ? <><Loader2 style={{ width: 14, height: 14 }} className="spin" /> Saving…</> : <><Check style={{ width: 14, height: 14 }} /> Save</>}
            </Btn>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Delete confirm ───────────────────────────────────────────────────────────

function DeleteConfirm({ label, onConfirm, onCancel }: { label: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal title="Confirm Delete" onClose={onCancel}>
      <div style={{ textAlign: 'center', padding: '1rem 0' }}>
        <AlertCircle style={{ width: 40, height: 40, color: '#ef4444', margin: '0 auto 12px' }} />
        <p style={{ color: DARK, fontSize: 14, lineHeight: 1.6 }}>
          Are you sure you want to delete <strong>"{label}"</strong>?<br />
          This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: '1.25rem' }}>
          <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>
          <Btn variant="danger" onClick={onConfirm}><Trash2 style={{ width: 13, height: 13 }} /> Delete</Btn>
        </div>
      </div>
    </Modal>
  );
}

// ─── Section header ───────────────────────────────────────────────────────────

function SectionHeader({ title, desc, onAdd, addLabel }: { title: string; desc: string; onAdd: () => void; addLabel: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 10 }}>
      <div>
        <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: DARK, margin: 0 }}>{title}</h1>
        <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>{desc}</p>
      </div>
      <Btn onClick={onAdd}><Plus style={{ width: 14, height: 14 }} />{addLabel}</Btn>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function Empty({ icon: Icon, label }: { icon: typeof FileText; label: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#9ca3af' }}>
      <Icon style={{ width: 40, height: 40, margin: '0 auto 12px', opacity: 0.3 }} />
      <p style={{ fontSize: 14 }}>{label}</p>
    </div>
  );
}

// ─── Image preview ────────────────────────────────────────────────────────────

function ImgThumb({ src }: { src: string }) {
  if (!src) return null;
  return (
    <img src={src} alt="" style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8, border: '1px solid #e5e7eb', flexShrink: 0 }} />
  );
}

// ─── NEWS SECTION ─────────────────────────────────────────────────────────────

interface NewsItem { id: number; title: string; slug: string; content: string; image_url: string; is_active: boolean; is_featured: boolean; published: string; }

function NewsSection({ base }: { base: string }) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [deleting, setDeleting] = useState<NewsItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', image_url: '', is_active: true, is_featured: false });
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => {
    setLoading(true);
    adminGetNews(base).then(r => setItems(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [base]);

  const openAdd = () => { setForm({ title: '', content: '', image_url: '', is_active: true, is_featured: false }); setEditing(null); setModal('add'); };
  const openEdit = (n: NewsItem) => { setForm({ title: n.title, content: n.content, image_url: n.image_url, is_active: n.is_active, is_featured: n.is_featured }); setEditing(n); setModal('edit'); };

  const save = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('content', form.content);
      fd.append('image_url', form.image_url);
      fd.append('is_active', String(form.is_active));
      fd.append('is_featured', String(form.is_featured));
      if (fileRef.current?.files?.[0]) fd.append('image', fileRef.current.files[0]);
      if (editing) await adminUpdateNews(base, editing.id, fd);
      else await adminCreateNews(base, fd);
      setModal(null);
      load();
    } finally { setSaving(false); }
  };

  const remove = async () => {
    if (!deleting) return;
    await adminDeleteNews(base, deleting.id);
    setDeleting(null);
    load();
  };

  const F = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <SectionHeader title="News & Articles" desc="Publish news and announcements for your school community." onAdd={openAdd} addLabel="Add Article" />
      {loading ? <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div> : items.length === 0 ? <Empty icon={FileText} label="No news articles yet. Add your first one!" /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map(n => (
            <div key={n.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 14 }}>
              <ImgThumb src={n.image_url} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: DARK, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title}</div>
                <div style={{ color: '#9ca3af', fontSize: 11, marginTop: 3, display: 'flex', gap: 8, alignItems: 'center' }}>{n.published}
                  <Pill green={n.is_active}>{n.is_active ? 'Published' : 'Draft'}</Pill>
                  {n.is_featured && <Pill green>Featured</Pill>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <Btn small variant="ghost" onClick={() => openEdit(n)}><Pencil style={{ width: 12, height: 12 }} /> Edit</Btn>
                <Btn small variant="danger" onClick={() => setDeleting(n)}><Trash2 style={{ width: 12, height: 12 }} /></Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add News Article' : 'Edit Article'} onClose={() => setModal(null)} onSave={save} saving={saving} wide>
          <Field label="Title" required><input style={INPUT} value={form.title} onChange={F('title')} placeholder="e.g. School Annual Sports Day 2025" /></Field>
          <Field label="Content" required><textarea style={TEXTAREA} value={form.content} onChange={F('content')} rows={6} placeholder="Write the full article content here…" /></Field>
          <Field label="Cover Image URL"><input style={INPUT} value={form.image_url} onChange={F('image_url')} placeholder="https://example.com/image.jpg" /></Field>
          <Field label="Or upload an image">
            <input ref={fileRef} type="file" accept="image/*" style={{ fontSize: 13, color: DARK }} />
          </Field>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: DARK, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
              Published (visible to public)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: DARK, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))} />
              Mark as featured
            </label>
          </div>
        </Modal>
      )}

      {deleting && <DeleteConfirm label={deleting.title} onConfirm={remove} onCancel={() => setDeleting(null)} />}
    </>
  );
}

// ─── EVENTS SECTION ───────────────────────────────────────────────────────────

interface EventItem { id: number; title: string; slug: string; date: string; time: string; location: string; description: string; image_url: string; }

function EventsSection({ base }: { base: string }) {
  const [items, setItems] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState<EventItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', date: '', time: '', location: '', description: '', image_url: '' });

  const load = () => { setLoading(true); adminGetEvents(base).then(r => setItems(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [base]);

  const openAdd = () => { setForm({ title: '', date: '', time: '', location: '', description: '', image_url: '' }); setEditing(null); setModal('add'); };
  const openEdit = (e: EventItem) => { setForm({ title: e.title, date: e.date, time: e.time, location: e.location, description: e.description, image_url: e.image_url }); setEditing(e); setModal('edit'); };

  const save = async () => {
    if (!form.title.trim() || !form.date) return;
    setSaving(true);
    try {
      if (editing) await adminUpdateEvent(base, editing.id, form);
      else await adminCreateEvent(base, form);
      setModal(null);
      load();
    } finally { setSaving(false); }
  };

  const remove = async () => {
    if (!deleting) return;
    await adminDeleteEvent(base, deleting.id);
    setDeleting(null);
    load();
  };

  const F = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <SectionHeader title="Events" desc="Manage upcoming school events and activities." onAdd={openAdd} addLabel="Add Event" />
      {loading ? <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div> : items.length === 0 ? <Empty icon={Calendar} label="No events yet. Add your first one!" /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map(ev => (
            <div key={ev.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 14 }}>
              {ev.image_url ? <ImgThumb src={ev.image_url} /> : (
                <div style={{ width: 52, height: 52, borderRadius: 8, background: `${T}18`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: 14, fontWeight: 900, color: T }}>{new Date(ev.date).getDate()}</span>
                  <span style={{ fontSize: 9, color: T, fontWeight: 700, textTransform: 'uppercase' }}>{new Date(ev.date).toLocaleString('default', { month: 'short' })}</span>
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: DARK, fontSize: 14 }}>{ev.title}</div>
                <div style={{ color: '#9ca3af', fontSize: 11, marginTop: 3 }}>
                  {ev.date}{ev.time && ` · ${ev.time}`}{ev.location && ` · ${ev.location}`}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <Btn small variant="ghost" onClick={() => openEdit(ev)}><Pencil style={{ width: 12, height: 12 }} /> Edit</Btn>
                <Btn small variant="danger" onClick={() => setDeleting(ev)}><Trash2 style={{ width: 12, height: 12 }} /></Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add Event' : 'Edit Event'} onClose={() => setModal(null)} onSave={save} saving={saving} wide>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Field label="Event Title" required><input style={INPUT} value={form.title} onChange={F('title')} placeholder="e.g. Annual Prize Giving Day" /></Field>
            <Field label="Date" required><input style={INPUT} type="date" value={form.date} onChange={F('date')} /></Field>
            <Field label="Time"><input style={INPUT} value={form.time} onChange={F('time')} placeholder="e.g. 9:00 AM – 3:00 PM" /></Field>
            <Field label="Location"><input style={INPUT} value={form.location} onChange={F('location')} placeholder="e.g. School Hall" /></Field>
          </div>
          <Field label="Banner Image URL"><input style={INPUT} value={form.image_url} onChange={F('image_url')} placeholder="https://..." /></Field>
          <Field label="Description"><textarea style={TEXTAREA} value={form.description} onChange={F('description')} rows={5} placeholder="Describe the event…" /></Field>
        </Modal>
      )}

      {deleting && <DeleteConfirm label={deleting.title} onConfirm={remove} onCancel={() => setDeleting(null)} />}
    </>
  );
}

// ─── HERO SLIDES SECTION ──────────────────────────────────────────────────────

interface HeroItem { id: number; title: string; subtitle: string; image_url: string; button_text: string; button_link: string; }

function HeroSection({ base }: { base: string }) {
  const [items, setItems] = useState<HeroItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [editing, setEditing] = useState<HeroItem | null>(null);
  const [deleting, setDeleting] = useState<HeroItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', subtitle: '', image_url: '', button_text: '', button_link: '' });
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => { setLoading(true); adminGetHeroSlides(base).then(r => setItems(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [base]);

  const openAdd = () => { setForm({ title: '', subtitle: '', image_url: '', button_text: '', button_link: '' }); setEditing(null); setModal('add'); };
  const openEdit = (s: HeroItem) => { setForm({ title: s.title, subtitle: s.subtitle, image_url: s.image_url, button_text: s.button_text, button_link: s.button_link }); setEditing(s); setModal('edit'); };

  const save = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (fileRef.current?.files?.[0]) fd.append('image', fileRef.current.files[0]);
      if (editing) await adminUpdateHeroSlide(base, editing.id, fd);
      else await adminCreateHeroSlide(base, fd);
      setModal(null);
      load();
    } finally { setSaving(false); }
  };

  const remove = async () => {
    if (!deleting) return;
    await adminDeleteHeroSlide(base, deleting.id);
    setDeleting(null);
    load();
  };

  const F = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <SectionHeader title="Hero Slides" desc="Manage the banner slides shown on your school's homepage." onAdd={openAdd} addLabel="Add Slide" />
      {loading ? <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div> : items.length === 0 ? <Empty icon={Image} label="No slides yet. Add your first banner!" /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {items.map(s => (
            <div key={s.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
              {s.image_url ? (
                <div style={{ height: 120, background: `url(${s.image_url}) center/cover`, position: 'relative' }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(1,42,74,0.7), transparent)' }} />
                  <div style={{ position: 'absolute', bottom: 10, left: 12, right: 12 }}>
                    <div style={{ color: '#fff', fontWeight: 800, fontSize: 13, textShadow: '0 1px 3px rgba(0,0,0,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</div>
                  </div>
                </div>
              ) : (
                <div style={{ height: 120, background: `linear-gradient(135deg, ${DARK}, #013a63)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Image style={{ width: 28, height: 28, color: 'rgba(255,255,255,0.3)' }} />
                </div>
              )}
              <div style={{ padding: '0.85rem 1rem' }}>
                <div style={{ fontWeight: 700, color: DARK, fontSize: 13, marginBottom: 3 }}>{s.title}</div>
                {s.subtitle && <div style={{ color: '#6b7280', fontSize: 11, marginBottom: 8 }}>{s.subtitle}</div>}
                {s.button_text && <div style={{ fontSize: 11, color: T, fontWeight: 600 }}>Button: {s.button_text}</div>}
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  <Btn small variant="ghost" onClick={() => openEdit(s)}><Pencil style={{ width: 11, height: 11 }} /> Edit</Btn>
                  <Btn small variant="danger" onClick={() => setDeleting(s)}><Trash2 style={{ width: 11, height: 11 }} /></Btn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add Hero Slide' : 'Edit Hero Slide'} onClose={() => setModal(null)} onSave={save} saving={saving}>
          <Field label="Slide Heading" required><input style={INPUT} value={form.title} onChange={F('title')} placeholder="e.g. Excellence in Education" /></Field>
          <Field label="Subheading"><input style={INPUT} value={form.subtitle} onChange={F('subtitle')} placeholder="e.g. Nurturing the leaders of tomorrow" /></Field>
          <Field label="Background Image URL"><input style={INPUT} value={form.image_url} onChange={F('image_url')} placeholder="https://…" /></Field>
          <Field label="Or upload an image">
            <input ref={fileRef} type="file" accept="image/*" style={{ fontSize: 13, color: DARK }} />
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Button Label"><input style={INPUT} value={form.button_text} onChange={F('button_text')} placeholder="e.g. Learn More" /></Field>
            <Field label="Button Link"><input style={INPUT} value={form.button_link} onChange={F('button_link')} placeholder="/admissions" /></Field>
          </div>
        </Modal>
      )}

      {deleting && <DeleteConfirm label={deleting.title} onConfirm={remove} onCancel={() => setDeleting(null)} />}
    </>
  );
}

// ─── GALLERY SECTION ──────────────────────────────────────────────────────────

interface GalImg { id: number; title: string; image_url: string; order: number; }
interface GalCat { id: number; name: string; description: string; order: number; images: GalImg[]; }

function GallerySection({ base }: { base: string }) {
  const [cats, setCats] = useState<GalCat[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState<GalCat | null>(null);
  const [addImgModal, setAddImgModal] = useState(false);
  const [addCatModal, setAddCatModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [delImg, setDelImg] = useState<GalImg | null>(null);
  const [imgForm, setImgForm] = useState({ title: '', image_url: '' });
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => { setLoading(true); adminGetGallery(base).then(r => { setCats(r.data); }).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [base]);

  useEffect(() => {
    if (activeCat) {
      const fresh = cats.find(c => c.id === activeCat.id);
      if (fresh) setActiveCat(fresh);
    }
  }, [cats]);

  const addImage = async () => {
    if (!activeCat) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('category_id', String(activeCat.id));
      fd.append('title', imgForm.title);
      fd.append('image_url', imgForm.image_url);
      if (fileRef.current?.files?.[0]) fd.append('image', fileRef.current.files[0]);
      await adminAddGalleryImage(base, fd);
      setAddImgModal(false);
      setImgForm({ title: '', image_url: '' });
      load();
    } finally { setSaving(false); }
  };

  const addCat = async () => {
    if (!catForm.name.trim()) return;
    setSaving(true);
    try {
      await adminAddGalleryCategory(base, catForm.name, catForm.description);
      setAddCatModal(false);
      setCatForm({ name: '', description: '' });
      load();
    } finally { setSaving(false); }
  };

  const removeImg = async () => {
    if (!delImg) return;
    await adminDeleteGalleryImage(base, delImg.id);
    setDelImg(null);
    load();
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div>;

  if (activeCat) {
    return (
      <>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.5rem' }}>
          <button onClick={() => setActiveCat(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <ArrowLeft style={{ width: 16, height: 16 }} /> All Albums
          </button>
          <span style={{ color: '#d1d5db' }}>›</span>
          <span style={{ fontWeight: 700, color: DARK, fontSize: 15 }}>{activeCat.name}</span>
          <span style={{ color: '#9ca3af', fontSize: 12 }}>({activeCat.images.length} photos)</span>
          <div style={{ marginLeft: 'auto' }}>
            <Btn onClick={() => { setImgForm({ title: '', image_url: '' }); setAddImgModal(true); }}><Plus style={{ width: 14, height: 14 }} /> Add Photo</Btn>
          </div>
        </div>

        {activeCat.images.length === 0 ? (
          <Empty icon={Camera} label="No photos in this album yet." />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
            {activeCat.images.map(img => (
              <div key={img.id} style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1px solid #e5e7eb', aspectRatio: '1', background: '#f3f4f6' }}>
                {img.image_url ? (
                  <img src={img.image_url} alt={img.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e5e7eb' }}>
                    <Camera style={{ width: 24, height: 24, color: '#9ca3af' }} />
                  </div>
                )}
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)', transition: '0.2s', display: 'flex', alignItems: 'flex-end', padding: 8 }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.45)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0)')}>
                  <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {img.title && <span style={{ fontSize: 11, color: '#fff', fontWeight: 600, textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>{img.title}</span>}
                    <button onClick={() => setDelImg(img)} style={{ background: '#ef4444', border: 'none', borderRadius: 6, padding: 4, cursor: 'pointer', color: '#fff', display: 'flex', marginLeft: 'auto' }}>
                      <Trash2 style={{ width: 11, height: 11 }} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {addImgModal && (
          <Modal title="Add Photo" onClose={() => setAddImgModal(false)} onSave={addImage} saving={saving}>
            <Field label="Photo Title"><input style={INPUT} value={imgForm.title} onChange={e => setImgForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Sports Day 2024" /></Field>
            <Field label="Image URL"><input style={INPUT} value={imgForm.image_url} onChange={e => setImgForm(f => ({ ...f, image_url: e.target.value }))} placeholder="https://…" /></Field>
            <Field label="Or upload file"><input ref={fileRef} type="file" accept="image/*" style={{ fontSize: 13, color: DARK }} /></Field>
          </Modal>
        )}
        {delImg && <DeleteConfirm label={delImg.title || 'this photo'} onConfirm={removeImg} onCancel={() => setDelImg(null)} />}
      </>
    );
  }

  return (
    <>
      <SectionHeader title="Photo Gallery" desc="Organise photos into albums for your school gallery." onAdd={() => setAddCatModal(true)} addLabel="New Album" />
      {cats.length === 0 ? (
        <Empty icon={Camera} label="No albums yet. Create your first photo album!" />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
          {cats.map(cat => {
            const cover = cat.images[0]?.image_url;
            return (
              <button key={cat.id} onClick={() => setActiveCat(cat)} style={{ textAlign: 'left', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, overflow: 'hidden', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', transition: 'box-shadow 0.15s' }}>
                <div style={{ height: 130, background: cover ? `url(${cover}) center/cover` : `linear-gradient(135deg, ${T}22, ${T}44)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {!cover && <Camera style={{ width: 32, height: 32, color: T, opacity: 0.5 }} />}
                </div>
                <div style={{ padding: '0.85rem 1rem' }}>
                  <div style={{ fontWeight: 700, color: DARK, fontSize: 14 }}>{cat.name}</div>
                  <div style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }}>{cat.images.length} photo{cat.images.length !== 1 ? 's' : ''}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {addCatModal && (
        <Modal title="Create New Album" onClose={() => setAddCatModal(false)} onSave={addCat} saving={saving}>
          <Field label="Album Name" required><input style={INPUT} value={catForm.name} onChange={e => setCatForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Sports Day 2024" /></Field>
          <Field label="Description"><textarea style={TEXTAREA} value={catForm.description} onChange={e => setCatForm(f => ({ ...f, description: e.target.value }))} rows={3} placeholder="Briefly describe this album…" /></Field>
        </Modal>
      )}
    </>
  );
}

// ─── SETTINGS SECTION ─────────────────────────────────────────────────────────

function SettingsSection({ base }: { base: string }) {
  const [data, setData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoErr, setLogoErr] = useState('');
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [primaryColor, setPrimaryColor] = useState('#012a4a');
  const [secondaryColor, setSecondaryColor] = useState('#c8960c');
  const [colorSaving, setColorSaving] = useState(false);
  const [colorSaved, setColorSaved] = useState(false);

  useEffect(() => {
    adminGetFooter(base).then(r => {
      setData(r.data);
      setLogoUrl(r.data.logo_url || null);
      setPrimaryColor(r.data.primary_color || '#012a4a');
      setSecondaryColor(r.data.secondary_color || '#c8960c');
    }).finally(() => setLoading(false));
  }, [base]);

  const F = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setData(d => ({ ...d, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      await adminUpdateFooter(base, data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally { setSaving(false); }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoErr('');
    setLogoUploading(true);
    try {
      const res = await adminUploadLogo(base, file);
      setLogoUrl(res.data.logo_url);
    } catch {
      setLogoErr('Upload failed. Please try a different image.');
    } finally {
      setLogoUploading(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const handleLogoDelete = async () => {
    setLogoUploading(true);
    try {
      await adminDeleteLogo(base);
      setLogoUrl(null);
    } finally { setLogoUploading(false); }
  };

  const saveColors = async () => {
    setColorSaving(true);
    try {
      await adminUpdateFooter(base, { ...data, primary_color: primaryColor, secondary_color: secondaryColor });
      applyBrandingVars(primaryColor, secondaryColor);
      setColorSaved(true);
      setTimeout(() => setColorSaved(false), 2500);
    } finally { setColorSaving(false); }
  };

  const fontColor = getContrastColor(primaryColor);
  const secondaryFontColor = getContrastColor(secondaryColor);

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div>;

  const G = (fields: { icon: typeof Globe; key: string; label: string; placeholder: string }[]) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
      {fields.map(({ icon: Icon, key, label, placeholder }) => (
        <div key={key}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: DARK, marginBottom: 5 }}>
            <Icon style={{ width: 13, height: 13, color: T }} />{label}
          </label>
          <input style={INPUT} value={data[key] || ''} onChange={F(key)} placeholder={placeholder} />
        </div>
      ))}
    </div>
  );

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: DARK, margin: 0 }}>School Settings</h1>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>Update your school branding, contact details and social links.</p>
        </div>
        <Btn onClick={save} disabled={saving} variant={saved ? 'gold' : 'primary'}>
          {saving ? <><Loader2 style={{ width: 13, height: 13 }} /> Saving…</> : saved ? <><Check style={{ width: 13, height: 13 }} /> Saved!</> : <><Check style={{ width: 13, height: 13 }} /> Save Changes</>}
        </Btn>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* ── Branding ───────────────────────────────────────────────── */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', border: `2px solid ${T}22` }}>
          <h3 style={{ fontWeight: 800, color: DARK, fontSize: 14, marginBottom: '1.25rem', marginTop: 0, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Palette style={{ width: 15, height: 15, color: T }} /> School Branding
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '1.5rem', alignItems: 'start' }}>
            {/* Logo */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 90, height: 90, borderRadius: 12, overflow: 'hidden', border: '2px dashed #e5e7eb', background: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {logoUrl
                  ? <img src={logoUrl} alt="School logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  : <Upload style={{ width: 28, height: 28, color: '#d1d5db' }} />
                }
              </div>
              <input ref={logoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogoUpload} />
              <button
                onClick={() => logoInputRef.current?.click()}
                disabled={logoUploading}
                style={{ fontSize: 12, fontWeight: 700, color: T, background: `${T}0d`, border: `1px solid ${T}33`, borderRadius: 7, padding: '5px 12px', cursor: logoUploading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 5, opacity: logoUploading ? 0.6 : 1 }}
              >
                {logoUploading ? <Loader2 style={{ width: 12, height: 12 }} /> : <Upload style={{ width: 12, height: 12 }} />}
                {logoUploading ? 'Uploading…' : logoUrl ? 'Change Logo' : 'Upload Logo'}
              </button>
              {logoUrl && (
                <button
                  onClick={handleLogoDelete}
                  disabled={logoUploading}
                  style={{ fontSize: 11, fontWeight: 600, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', padding: '2px 6px' }}
                >
                  Remove
                </button>
              )}
              {logoErr && <p style={{ color: '#ef4444', fontSize: 11, margin: 0, textAlign: 'center' }}>{logoErr}</p>}
            </div>

            {/* Colors */}
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 16 }}>

                {/* Primary (dominant) */}
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Dominant Color
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={e => setPrimaryColor(e.target.value)}
                      style={{ width: 40, height: 40, borderRadius: 8, border: '2px solid #e5e7eb', cursor: 'pointer', padding: 2 }}
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={e => { if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) setPrimaryColor(e.target.value); }}
                      style={{ ...INPUT, width: 90, fontFamily: 'monospace', fontSize: 13 }}
                    />
                  </div>
                  <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 5 }}>Navbar & footer background</p>
                </div>

                {/* Secondary (minor) */}
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Accent Color
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={e => setSecondaryColor(e.target.value)}
                      style={{ width: 40, height: 40, borderRadius: 8, border: '2px solid #e5e7eb', cursor: 'pointer', padding: 2 }}
                    />
                    <input
                      type="text"
                      value={secondaryColor}
                      onChange={e => { if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) setSecondaryColor(e.target.value); }}
                      style={{ ...INPUT, width: 90, fontFamily: 'monospace', fontSize: 13 }}
                    />
                  </div>
                  <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 5 }}>Highlights, buttons & links</p>
                </div>

                {/* Auto font color */}
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Font Color (auto)
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, border: '2px solid #e5e7eb', background: primaryColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ color: fontColor, fontWeight: 900, fontSize: 16 }}>A</span>
                      </div>
                      <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#374151' }}>{fontColor}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, border: '2px solid #e5e7eb', background: secondaryColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ color: secondaryFontColor, fontWeight: 900, fontSize: 16 }}>A</span>
                      </div>
                      <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#374151' }}>{secondaryFontColor}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 5 }}>Auto-computed for readability</p>
                </div>
              </div>

              {/* Live preview strip */}
              <div style={{ borderRadius: 10, overflow: 'hidden', marginBottom: 14, border: '1px solid #e5e7eb' }}>
                <div style={{ background: primaryColor, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ color: fontColor, fontWeight: 800, fontSize: 13 }}>Your School Name</span>
                  <span style={{ flex: 1 }} />
                  <span style={{ background: secondaryColor, color: secondaryFontColor, fontWeight: 700, fontSize: 11, borderRadius: 6, padding: '3px 10px' }}>Apply Now</span>
                </div>
                <div style={{ background: '#f9fafb', padding: '8px 16px', display: 'flex', gap: 14 }}>
                  {['Home', 'About', 'News', 'Contact'].map(l => (
                    <span key={l} style={{ fontSize: 12, color: '#374151', fontWeight: 500 }}>{l}</span>
                  ))}
                  <span style={{ fontSize: 12, color: secondaryColor, fontWeight: 700, borderBottom: `2px solid ${secondaryColor}`, paddingBottom: 2 }}>Admissions</span>
                </div>
              </div>

              <button
                onClick={saveColors}
                disabled={colorSaving}
                style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 18px', borderRadius: 9, border: 'none', background: colorSaved ? GOLD : T, color: '#fff', fontWeight: 700, fontSize: 13, cursor: colorSaving ? 'not-allowed' : 'pointer', opacity: colorSaving ? 0.7 : 1 }}
              >
                {colorSaving ? <><Loader2 style={{ width: 13, height: 13 }} /> Saving…</> : colorSaved ? <><Check style={{ width: 13, height: 13 }} /> Colors Saved!</> : <><Palette style={{ width: 13, height: 13 }} /> Apply Brand Colors</>}
              </button>
            </div>
          </div>
        </div>

        {/* School Info */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', border: '1px solid #e5e7eb' }}>
          <h3 style={{ fontWeight: 700, color: DARK, fontSize: 14, marginBottom: '1rem', marginTop: 0 }}>School Information</h3>
          <Field label="School Name"><input style={INPUT} value={data.school_name || ''} onChange={F('school_name')} placeholder="e.g. Torrential Academy" /></Field>
          <Field label="Tagline / Description"><textarea style={TEXTAREA} value={data.description || ''} onChange={F('description')} rows={3} placeholder="Brief description of the school…" /></Field>
          <Field label="Address"><input style={INPUT} value={data.address || ''} onChange={F('address')} placeholder="e.g. 12 School Road, Accra, Ghana" /></Field>
          <Field label="Copyright Text"><input style={INPUT} value={data.copyright_text || ''} onChange={F('copyright_text')} placeholder="e.g. © 2025 Torrential Academy. All rights reserved." /></Field>
        </div>

        {/* Contact */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', border: '1px solid #e5e7eb' }}>
          <h3 style={{ fontWeight: 700, color: DARK, fontSize: 14, marginBottom: '1rem', marginTop: 0 }}>Contact Details</h3>
          {G([
            { icon: Phone, key: 'phone', label: 'Phone Number', placeholder: '+233 20 000 0000' },
            { icon: Mail, key: 'email', label: 'Email Address', placeholder: 'info@school.edu.gh' },
            { icon: Phone, key: 'whatsapp', label: 'WhatsApp', placeholder: '+233 20 000 0000' },
            { icon: MapPin, key: 'address', label: 'Address', placeholder: 'Street, City, Region' },
          ])}
        </div>

        {/* Social */}
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', border: '1px solid #e5e7eb' }}>
          <h3 style={{ fontWeight: 700, color: DARK, fontSize: 14, marginBottom: '1rem', marginTop: 0 }}>Social Media Links</h3>
          {G([
            { icon: Link2, key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/…' },
            { icon: Link2, key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/…' },
            { icon: Link2, key: 'twitter', label: 'X / Twitter', placeholder: 'https://x.com/…' },
            { icon: Link2, key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/…' },
          ])}
        </div>
      </div>
    </>
  );
}

// ─── ACADEMIC LEVELS SECTION ──────────────────────────────────────────────────

interface SubjectItem { id: number; name: string; }
interface LevelItem { id: number; name: string; order: number; subjects: SubjectItem[]; }

function AcademicLevelsSection({ base }: { base: string }) {
  const [levels, setLevels] = useState<LevelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [addLevelModal, setAddLevelModal] = useState(false);
  const [editLevel, setEditLevel] = useState<LevelItem | null>(null);
  const [delLevel, setDelLevel] = useState<LevelItem | null>(null);
  const [levelForm, setLevelForm] = useState({ name: '', order: '0' });
  const [addSubjModal, setAddSubjModal] = useState<number | null>(null);
  const [subjName, setSubjName] = useState('');
  const [delSubj, setDelSubj] = useState<{ id: number; name: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => { setLoading(true); adminGetAcademicLevels(base).then(r => setLevels(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [base]);

  const createLevel = async () => {
    if (!levelForm.name.trim()) return;
    setSaving(true);
    try {
      await adminCreateAcademicLevel(base, { name: levelForm.name.trim(), order: Number(levelForm.order) });
      setAddLevelModal(false);
      setLevelForm({ name: '', order: '0' });
      load();
    } finally { setSaving(false); }
  };

  const saveLevel = async () => {
    if (!editLevel || !levelForm.name.trim()) return;
    setSaving(true);
    try {
      await adminUpdateAcademicLevel(base, editLevel.id, { name: levelForm.name.trim(), order: Number(levelForm.order) });
      setEditLevel(null);
      load();
    } finally { setSaving(false); }
  };

  const deleteLevel = async () => {
    if (!delLevel) return;
    await adminDeleteAcademicLevel(base, delLevel.id);
    setDelLevel(null);
    load();
  };

  const addSubject = async () => {
    if (!addSubjModal || !subjName.trim()) return;
    setSaving(true);
    try {
      await adminCreateSubject(base, subjName.trim(), addSubjModal);
      setAddSubjModal(null);
      setSubjName('');
      load();
    } finally { setSaving(false); }
  };

  const deleteSubject = async () => {
    if (!delSubj) return;
    await adminDeleteSubject(base, delSubj.id);
    setDelSubj(null);
    load();
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: DARK, margin: 0 }}>Academic Levels</h1>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>Manage your school's academic levels and their subjects.</p>
        </div>
        <Btn onClick={() => { setLevelForm({ name: '', order: '0' }); setAddLevelModal(true); }}>
          <Plus style={{ width: 14, height: 14 }} /> Add Level
        </Btn>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div>
        : levels.length === 0 ? <Empty icon={GraduationCap} label="No academic levels yet. Add your first one!" />
        : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {levels.map(lv => {
            const isOpen = expanded === lv.id;
            return (
              <div key={lv.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '1rem 1.25rem' }}>
                  <div
                    style={{ flex: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}
                    onClick={() => setExpanded(isOpen ? null : lv.id)}
                  >
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: `${T}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <GraduationCap style={{ width: 16, height: 16, color: T }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: DARK, fontSize: 14 }}>{lv.name}</div>
                      <div style={{ color: '#9ca3af', fontSize: 11, marginTop: 1 }}>{lv.subjects.length} subject{lv.subjects.length !== 1 ? 's' : ''} · Order: {lv.order}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Btn small onClick={() => { setEditLevel(lv); setLevelForm({ name: lv.name, order: String(lv.order) }); }}><Pencil style={{ width: 11, height: 11 }} /></Btn>
                    <Btn small variant="danger" onClick={() => setDelLevel(lv)}><Trash2 style={{ width: 11, height: 11 }} /></Btn>
                  </div>
                </div>

                {isOpen && (
                  <div style={{ borderTop: '1px solid #f3f4f6', padding: '1rem 1.25rem', background: '#fafafa' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Subjects</span>
                      <Btn small onClick={() => { setAddSubjModal(lv.id); setSubjName(''); }}><Plus style={{ width: 11, height: 11 }} /> Add Subject</Btn>
                    </div>
                    {lv.subjects.length === 0 ? (
                      <p style={{ color: '#9ca3af', fontSize: 12, margin: 0 }}>No subjects yet for this level.</p>
                    ) : (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {lv.subjects.map(s => (
                          <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#e0f2fe', borderRadius: 8, padding: '4px 10px' }}>
                            <span style={{ fontSize: 12, fontWeight: 600, color: '#0369a1' }}>{s.name}</span>
                            <button onClick={() => setDelSubj({ id: s.id, name: s.name })} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: '#0369a1', opacity: 0.6 }}>
                              <X style={{ width: 10, height: 10 }} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {addLevelModal && (
        <Modal title="Add Academic Level" onClose={() => setAddLevelModal(false)} onSave={createLevel} saving={saving}>
          <Field label="Level Name"><input style={INPUT} value={levelForm.name} onChange={e => setLevelForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Primary, JHS, Nursery" /></Field>
          <Field label="Display Order"><input style={INPUT} type="number" value={levelForm.order} onChange={e => setLevelForm(f => ({ ...f, order: e.target.value }))} /></Field>
        </Modal>
      )}
      {editLevel && (
        <Modal title={`Edit: ${editLevel.name}`} onClose={() => setEditLevel(null)} onSave={saveLevel} saving={saving}>
          <Field label="Level Name"><input style={INPUT} value={levelForm.name} onChange={e => setLevelForm(f => ({ ...f, name: e.target.value }))} /></Field>
          <Field label="Display Order"><input style={INPUT} type="number" value={levelForm.order} onChange={e => setLevelForm(f => ({ ...f, order: e.target.value }))} /></Field>
        </Modal>
      )}
      {addSubjModal !== null && (
        <Modal title="Add Subject" onClose={() => setAddSubjModal(null)} onSave={addSubject} saving={saving}>
          <Field label="Subject Name"><input style={INPUT} value={subjName} onChange={e => setSubjName(e.target.value)} placeholder="e.g. Mathematics, Science, English" autoFocus /></Field>
        </Modal>
      )}
      {delLevel && <DeleteConfirm label={`academic level "${delLevel.name}" and all its subjects`} onConfirm={deleteLevel} onCancel={() => setDelLevel(null)} />}
      {delSubj && <DeleteConfirm label={`subject "${delSubj.name}"`} onConfirm={deleteSubject} onCancel={() => setDelSubj(null)} />}
    </>
  );
}

// ─── ACADEMICS PAGE SECTION ───────────────────────────────────────────────────

function AcademicsPageSection({ base }: { base: string }) {
  const [data, setData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { adminGetAcademicsPage(base).then(r => setData(r.data)).finally(() => setLoading(false)); }, [base]);

  const F = (k: string) => (e: React.ChangeEvent<HTMLTextAreaElement>) => setData(d => ({ ...d, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try { await adminUpdateAcademicsPage(base, data); setSaved(true); setTimeout(() => setSaved(false), 2500); }
    finally { setSaving(false); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div>;

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: DARK, margin: 0 }}>Academics Page</h1>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>Edit the curriculum, teaching approach, and class structure shown on the Academics page.</p>
        </div>
        <Btn onClick={save} disabled={saving} variant={saved ? 'gold' : 'primary'}>
          {saving ? <><Loader2 style={{ width: 13, height: 13 }} /> Saving…</> : saved ? <><Check style={{ width: 13, height: 13 }} /> Saved!</> : <><Check style={{ width: 13, height: 13 }} /> Save Changes</>}
        </Btn>
      </div>
      <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', border: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Field label="Curriculum Overview">
          <textarea style={TEXTAREA} value={data.curriculum || ''} onChange={F('curriculum')} rows={6} placeholder="Describe your school's curriculum…" />
        </Field>
        <Field label="Teaching Approach">
          <textarea style={TEXTAREA} value={data.teaching_approach || ''} onChange={F('teaching_approach')} rows={6} placeholder="How do teachers approach learning at your school?" />
        </Field>
        <Field label="Class Structure">
          <textarea style={TEXTAREA} value={data.class_structure || ''} onChange={F('class_structure')} rows={5} placeholder="Describe class sizes, groupings, or structure…" />
        </Field>
      </div>
    </>
  );
}

// ─── ADMISSION SETTINGS SECTION ───────────────────────────────────────────────

interface AdmSnItem { id: number; class_name: string; requirements: string; term_start: string; term_end: string; }

function AdmissionSettingsSection({ base }: { base: string }) {
  const [items, setItems] = useState<AdmSnItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [addModal, setAddModal] = useState(false);
  const [editItem, setEditItem] = useState<AdmSnItem | null>(null);
  const [delItem, setDelItem] = useState<AdmSnItem | null>(null);
  const [form, setForm] = useState({ class_name: '', requirements: '', term_start: '', term_end: '' });
  const [saving, setSaving] = useState(false);

  const load = () => { setLoading(true); adminGetAdmissionSettings(base).then(r => setItems(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [base]);

  const FF = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const create = async () => {
    if (!form.class_name.trim() || !form.term_start || !form.term_end) return;
    setSaving(true);
    try { await adminCreateAdmissionSetting(base, form); setAddModal(false); setForm({ class_name: '', requirements: '', term_start: '', term_end: '' }); load(); }
    finally { setSaving(false); }
  };

  const save = async () => {
    if (!editItem) return;
    setSaving(true);
    try { await adminUpdateAdmissionSetting(base, editItem.id, form); setEditItem(null); load(); }
    finally { setSaving(false); }
  };

  const remove = async () => {
    if (!delItem) return;
    await adminDeleteAdmissionSetting(base, delItem.id);
    setDelItem(null);
    load();
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: DARK, margin: 0 }}>Admission Settings</h1>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>Set requirements and term dates for each class offered.</p>
        </div>
        <Btn onClick={() => { setForm({ class_name: '', requirements: '', term_start: '', term_end: '' }); setAddModal(true); }}>
          <Plus style={{ width: 14, height: 14 }} /> Add Setting
        </Btn>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div>
        : items.length === 0 ? <Empty icon={Sliders} label="No admission settings yet. Add requirements for your classes!" />
        : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map(it => (
            <div key={it.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '1rem 1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: DARK, fontSize: 14, marginBottom: 4 }}>{it.class_name}</div>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, color: '#6b7280' }}>Term: <strong>{it.term_start}</strong> → <strong>{it.term_end}</strong></span>
                  </div>
                  {it.requirements && (
                    <p style={{ fontSize: 12, color: '#374151', margin: 0, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{it.requirements}</p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <Btn small onClick={() => { setEditItem(it); setForm({ class_name: it.class_name, requirements: it.requirements, term_start: it.term_start, term_end: it.term_end }); }}>
                    <Pencil style={{ width: 11, height: 11 }} />
                  </Btn>
                  <Btn small variant="danger" onClick={() => setDelItem(it)}><Trash2 style={{ width: 11, height: 11 }} /></Btn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {addModal && (
        <Modal title="Add Admission Setting" onClose={() => setAddModal(false)} onSave={create} saving={saving}>
          <Field label="Class Name"><input style={INPUT} value={form.class_name} onChange={FF('class_name')} placeholder="e.g. Primary 1, Creche, KG 1" /></Field>
          <Field label="Requirements"><textarea style={TEXTAREA} value={form.requirements} onChange={FF('requirements')} rows={4} placeholder="List of documents / requirements for this class…" /></Field>
          <Field label="Term Start Date"><input style={INPUT} type="date" value={form.term_start} onChange={FF('term_start')} /></Field>
          <Field label="Term End Date"><input style={INPUT} type="date" value={form.term_end} onChange={FF('term_end')} /></Field>
        </Modal>
      )}
      {editItem && (
        <Modal title={`Edit: ${editItem.class_name}`} onClose={() => setEditItem(null)} onSave={save} saving={saving}>
          <Field label="Class Name"><input style={INPUT} value={form.class_name} onChange={FF('class_name')} /></Field>
          <Field label="Requirements"><textarea style={TEXTAREA} value={form.requirements} onChange={FF('requirements')} rows={4} /></Field>
          <Field label="Term Start Date"><input style={INPUT} type="date" value={form.term_start} onChange={FF('term_start')} /></Field>
          <Field label="Term End Date"><input style={INPUT} type="date" value={form.term_end} onChange={FF('term_end')} /></Field>
        </Modal>
      )}
      {delItem && <DeleteConfirm label={`admission setting for "${delItem.class_name}"`} onConfirm={remove} onCancel={() => setDelItem(null)} />}
    </>
  );
}

// ─── ADMISSIONS SECTION ───────────────────────────────────────────────────────

interface AdmissionItem {
  id: number; full_name: string; phone: string; email: string;
  child_name: string; class_applying: string; status: string;
  passport_photo: string | null; created_at: string;
}

const STATUS_OPTS = ['pending', 'accepted', 'rejected', 'reviewing'] as const;
const STATUS_STYLE: Record<string, { text: string; bg: string }> = {
  pending:   { text: '#92400e', bg: '#fef3c7' },
  accepted:  { text: '#065f46', bg: '#d1fae5' },
  rejected:  { text: '#991b1b', bg: '#fee2e2' },
  reviewing: { text: '#1e40af', bg: '#dbeafe' },
};

function AdmissionsSection({ base }: { base: string }) {
  const [items, setItems] = useState<AdmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [updating, setUpdating] = useState<number | null>(null);

  const load = () => { setLoading(true); adminGetAdmissions(base).then(r => setItems(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [base]);

  const changeStatus = async (id: number, newStatus: string) => {
    setUpdating(id);
    try {
      await adminUpdateAdmissionStatus(base, id, newStatus);
      setItems(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    } finally { setUpdating(null); }
  };

  const pending = items.filter(a => a.status === 'pending').length;

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: DARK, margin: 0 }}>Admissions</h1>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>Review and update student admission applications.</p>
        </div>
        {pending > 0 && (
          <span style={{ fontSize: 12, fontWeight: 700, color: '#92400e', background: '#fef3c7', padding: '5px 14px', borderRadius: 999 }}>
            {pending} pending review
          </span>
        )}
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div>
        : items.length === 0 ? <Empty icon={ClipboardList} label="No admission applications yet." />
        : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map(a => {
            const sc = STATUS_STYLE[a.status] || STATUS_STYLE.pending;
            const isOpen = expanded === a.id;
            return (
              <div key={a.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '1rem 1.25rem', cursor: 'pointer' }}
                  onClick={() => setExpanded(isOpen ? null : a.id)}
                >
                  {a.passport_photo
                    ? <img src={a.passport_photo} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: '2px solid #e5e7eb' }} />
                    : <div style={{ width: 40, height: 40, borderRadius: '50%', background: `${T}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <ClipboardList style={{ width: 18, height: 18, color: T }} />
                      </div>
                  }
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: DARK, fontSize: 14 }}>{a.child_name}</div>
                    <div style={{ color: '#9ca3af', fontSize: 11, marginTop: 2 }}>
                      Applying for {a.class_applying} · Parent: {a.full_name} · {a.created_at}
                    </div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: sc.text, background: sc.bg, borderRadius: 999, padding: '3px 10px', textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                    {a.status}
                  </span>
                </div>

                {isOpen && (
                  <div style={{ borderTop: '1px solid #f3f4f6', padding: '1rem 1.25rem', background: '#fafafa' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, marginBottom: '1rem' }}>
                      {[
                        ['Child Name', a.child_name],
                        ['Class Applying', a.class_applying],
                        ['Parent / Guardian', a.full_name],
                        ['Phone', a.phone],
                        ['Email', a.email || '—'],
                      ].map(([label, val]) => (
                        <div key={label}>
                          <div style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 2 }}>{label}</div>
                          <div style={{ fontSize: 13, color: DARK, fontWeight: 600 }}>{val}</div>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', marginBottom: 8 }}>Update Status:</div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {STATUS_OPTS.map(s => (
                          <button
                            key={s}
                            onClick={() => changeStatus(a.id, s)}
                            disabled={a.status === s || updating === a.id}
                            style={{
                              padding: '6px 14px', borderRadius: 8, border: '2px solid',
                              borderColor: a.status === s ? STATUS_STYLE[s].text : '#e5e7eb',
                              background: a.status === s ? STATUS_STYLE[s].bg : '#fff',
                              color: a.status === s ? STATUS_STYLE[s].text : '#6b7280',
                              fontWeight: 700, fontSize: 12, cursor: a.status === s ? 'default' : 'pointer',
                              textTransform: 'capitalize', opacity: updating === a.id ? 0.6 : 1,
                            }}
                          >
                            {updating === a.id && a.status !== s ? <Loader2 style={{ width: 11, height: 11, display: 'inline' }} /> : null}
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

// ─── CONTACT MESSAGES SECTION ─────────────────────────────────────────────────

interface MsgItem { id: number; full_name: string; email: string; phone: string; subject: string; message: string; created_at: string; }

function MessagesSection({ base }: { base: string }) {
  const [items, setItems] = useState<MsgItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<MsgItem | null>(null);

  const load = () => { setLoading(true); adminGetContactMessages(base).then(r => setItems(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [base]);

  const remove = async () => {
    if (!deleting) return;
    await adminDeleteContactMessage(base, deleting.id);
    setDeleting(null);
    load();
  };

  return (
    <>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: DARK, margin: 0 }}>Contact Messages</h1>
        <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>Messages sent through your school's contact form.</p>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div>
        : items.length === 0 ? <Empty icon={MessageSquare} label="No messages yet." />
        : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map(m => {
            const isOpen = expanded === m.id;
            return (
              <div key={m.id} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '1rem 1.25rem', cursor: 'pointer' }} onClick={() => setExpanded(isOpen ? null : m.id)}>
                  <div style={{ width: 38, height: 38, borderRadius: '50%', background: `${T}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Mail style={{ width: 16, height: 16, color: T }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: DARK, fontSize: 14 }}>{m.full_name}</div>
                    <div style={{ color: '#9ca3af', fontSize: 11, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {m.subject || m.message.slice(0, 60)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <span style={{ color: '#9ca3af', fontSize: 11 }}>{m.created_at}</span>
                    <Btn small variant="danger" onClick={() => setDeleting(m)}><Trash2 style={{ width: 11, height: 11 }} /></Btn>
                  </div>
                </div>
                {isOpen && (
                  <div style={{ borderTop: '1px solid #f3f4f6', padding: '1rem 1.25rem', background: '#fafafa' }}>
                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: 12, color: '#6b7280' }}><strong>Email:</strong> <a href={`mailto:${m.email}`} style={{ color: T }}>{m.email}</a></span>
                      {m.phone && <span style={{ fontSize: 12, color: '#6b7280' }}><strong>Phone:</strong> {m.phone}</span>}
                    </div>
                    {m.subject && <div style={{ fontSize: 12, fontWeight: 700, color: DARK, marginBottom: 6 }}>{m.subject}</div>}
                    <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>{m.message}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {deleting && <DeleteConfirm label={`message from ${deleting.full_name}`} onConfirm={remove} onCancel={() => setDeleting(null)} />}
    </>
  );
}

// ─── HOMEPAGE CONTENT SECTION ─────────────────────────────────────────────────

function HomepageContentSection({ base }: { base: string }) {
  const [data, setData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { adminGetHomepage(base).then(r => setData(r.data)).finally(() => setLoading(false)); }, [base]);

  const F = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setData(d => ({ ...d, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try { await adminUpdateHomepage(base, data); setSaved(true); setTimeout(() => setSaved(false), 2500); }
    finally { setSaving(false); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div>;

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: DARK, margin: 0 }}>Homepage Content</h1>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>Edit the welcome message, mission and vision shown on your homepage.</p>
        </div>
        <Btn onClick={save} disabled={saving} variant={saved ? 'gold' : 'primary'}>
          {saving ? <><Loader2 style={{ width: 13, height: 13 }} /> Saving…</> : saved ? <><Check style={{ width: 13, height: 13 }} /> Saved!</> : <><Check style={{ width: 13, height: 13 }} /> Save Changes</>}
        </Btn>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', border: '1px solid #e5e7eb' }}>
          <Field label="Welcome Title"><input style={INPUT} value={data.welcome_title || ''} onChange={F('welcome_title')} placeholder="e.g. Welcome to Torrential Academy" /></Field>
          <Field label="Welcome Text"><textarea style={TEXTAREA} value={data.welcome_text || ''} onChange={F('welcome_text')} rows={4} placeholder="Introductory paragraph shown on the homepage…" /></Field>
        </div>
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', border: '1px solid #e5e7eb' }}>
          <Field label="Mission Statement"><textarea style={TEXTAREA} value={data.mission || ''} onChange={F('mission')} rows={4} placeholder="Our mission is…" /></Field>
          <Field label="Vision Statement"><textarea style={TEXTAREA} value={data.vision || ''} onChange={F('vision')} rows={4} placeholder="Our vision is…" /></Field>
          <Field label="Core Values (comma-separated)"><input style={INPUT} value={data.core_values || ''} onChange={F('core_values')} placeholder="e.g. Integrity, Discipline, Excellence, Respect" /></Field>
        </div>
      </div>
    </>
  );
}

// ─── ABOUT PAGE SECTION ───────────────────────────────────────────────────────

function AboutPageSection({ base }: { base: string }) {
  const [data, setData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { adminGetAbout(base).then(r => setData(r.data)).finally(() => setLoading(false)); }, [base]);

  const F = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setData(d => ({ ...d, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try { await adminUpdateAbout(base, data); setSaved(true); setTimeout(() => setSaved(false), 2500); }
    finally { setSaving(false); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 style={{ width: 24, height: 24, margin: '0 auto', opacity: 0.4 }} /></div>;

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: DARK, margin: 0 }}>About Page</h1>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>Edit the school background, values, and proprietor message.</p>
        </div>
        <Btn onClick={save} disabled={saving} variant={saved ? 'gold' : 'primary'}>
          {saving ? <><Loader2 style={{ width: 13, height: 13 }} /> Saving…</> : saved ? <><Check style={{ width: 13, height: 13 }} /> Saved!</> : <><Check style={{ width: 13, height: 13 }} /> Save Changes</>}
        </Btn>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', border: '1px solid #e5e7eb' }}>
          <h3 style={{ fontWeight: 700, color: DARK, fontSize: 14, marginTop: 0, marginBottom: '1rem' }}>School Story</h3>
          <Field label="School Background"><textarea style={TEXTAREA} value={data.school_background || ''} onChange={F('school_background')} rows={5} placeholder="History and background of the school…" /></Field>
          <Field label="Mission"><textarea style={TEXTAREA} value={data.mission || ''} onChange={F('mission')} rows={4} placeholder="Our mission…" /></Field>
          <Field label="Vision"><textarea style={TEXTAREA} value={data.vision || ''} onChange={F('vision')} rows={4} placeholder="Our vision…" /></Field>
          <Field label="Core Values (comma-separated)"><input style={INPUT} value={data.core_values || ''} onChange={F('core_values')} placeholder="e.g. Integrity, Discipline, Excellence" /></Field>
          <Field label="Why Choose Us"><textarea style={TEXTAREA} value={data.why_choose_us || ''} onChange={F('why_choose_us')} rows={4} placeholder="Reasons why parents choose us…" /></Field>
        </div>
        <div style={{ background: '#fff', borderRadius: 14, padding: '1.5rem', border: '1px solid #e5e7eb' }}>
          <h3 style={{ fontWeight: 700, color: DARK, fontSize: 14, marginTop: 0, marginBottom: '1rem' }}>Proprietor / Head Teacher</h3>
          <Field label="Name"><input style={INPUT} value={data.proprietor_name || ''} onChange={F('proprietor_name')} placeholder="e.g. Mr. John Mensah" /></Field>
          <Field label="Message"><textarea style={TEXTAREA} value={data.proprietor_message || ''} onChange={F('proprietor_message')} rows={5} placeholder="Message from the proprietor or head teacher…" /></Field>
        </div>
      </div>
    </>
  );
}

// ─── MAIN LAYOUT ──────────────────────────────────────────────────────────────

export default function SchoolCMS() {
  const { schoolApiBase, schema } = useTenant();
  const navigate = useNavigate();
  const location = useLocation();
  const [section, setSection] = useState<Section>(() => {
    const params = new URLSearchParams(location.search);
    const s = params.get('section');
    const valid: Section[] = ['news', 'events', 'hero', 'gallery', 'admissions', 'messages', 'homepage', 'about', 'academic-levels', 'academics-page', 'admission-settings', 'settings'];
    if (s && valid.includes(s as Section)) return s as Section;
    return 'news';
  });
  const [me, setMe] = useState<{ email: string; school: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('school_access_token');
    if (!token) { navigate('/school-admin/login'); return; }
    schoolApi(schoolApiBase).get('/auth/me/')
      .then(r => setMe(r.data))
      .catch(() => navigate('/school-admin/login'));
  }, [schoolApiBase, navigate]);

  if (!me) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6' }}>
      <Loader2 style={{ width: 32, height: 32, color: T, animation: 'spin 1s linear infinite' }} />
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'Inter, system-ui, sans-serif', background: '#f3f4f6' }}>

      {/* Top bar */}
      <header style={{ background: DARK, height: 58, display: 'flex', alignItems: 'center', padding: '0 1.5rem', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 2px 12px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button onClick={() => navigate('/school-admin/dashboard')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.55)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, padding: '6px 10px', borderRadius: 7, transition: '0.15s' }}>
            <ChevronLeft style={{ width: 15, height: 15 }} /> Dashboard
          </button>
          <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.15)' }} />
          <div style={{ color: '#fff', fontWeight: 800, fontSize: 14 }}>Content Manager</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {schema && (
            <a href={`/?school=${schema}`} target="_blank" rel="noreferrer" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5, padding: '5px 11px', borderRadius: 7, background: 'rgba(255,255,255,0.07)' }}>
              <Globe style={{ width: 13, height: 13 }} /> View Site
            </a>
          )}
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12 }}>{me.email}</div>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar */}
        <nav style={{ width: 230, background: '#fff', borderRight: '1px solid #e5e7eb', padding: '1.25rem 0.75rem', display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto', flexShrink: 0 }}>
          <p style={{ fontSize: 10, fontWeight: 800, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 8px', marginBottom: 8 }}>Content Sections</p>
          {NAV.map(({ id, icon: Icon, label, desc }) => {
            const isActive = section === id;
            return (
              <button
                key={id}
                onClick={() => setSection(id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 11,
                  padding: '10px 12px', borderRadius: 10, border: 'none',
                  cursor: 'pointer', width: '100%', textAlign: 'left',
                  background: isActive ? `${T}15` : 'transparent',
                  transition: 'background 0.15s',
                }}
              >
                <div style={{ width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: isActive ? T : '#f3f4f6' }}>
                  <Icon style={{ width: 15, height: 15, color: isActive ? '#fff' : '#6b7280' }} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: isActive ? T : DARK }}>{label}</div>
                  <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 1 }}>{desc}</div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Main content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '2rem 1.75rem' }}>
          {section === 'news'               && <NewsSection base={schoolApiBase} />}
          {section === 'events'             && <EventsSection base={schoolApiBase} />}
          {section === 'hero'               && <HeroSection base={schoolApiBase} />}
          {section === 'gallery'            && <GallerySection base={schoolApiBase} />}
          {section === 'academic-levels'    && <AcademicLevelsSection base={schoolApiBase} />}
          {section === 'academics-page'     && <AcademicsPageSection base={schoolApiBase} />}
          {section === 'admissions'         && <AdmissionsSection base={schoolApiBase} />}
          {section === 'admission-settings' && <AdmissionSettingsSection base={schoolApiBase} />}
          {section === 'messages'           && <MessagesSection base={schoolApiBase} />}
          {section === 'homepage'           && <HomepageContentSection base={schoolApiBase} />}
          {section === 'about'              && <AboutPageSection base={schoolApiBase} />}
          {section === 'settings'           && <SettingsSection base={schoolApiBase} />}
        </main>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
}
