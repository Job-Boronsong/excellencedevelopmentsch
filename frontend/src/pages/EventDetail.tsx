import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getEventDetail } from '../api';
import { useTenant } from '../contexts/TenantContext';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
import type { Event } from '../types';

const T = '#c8960c';
const DARK = '#012a4a';
const BLUE = '#0096c7';

function Spinner() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, border: `3px solid ${BLUE}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );
}

export default function EventDetail() {
  const { schoolApiBase } = useTenant();
  const { slug } = useParams<{ slug: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    getEventDetail(schoolApiBase, slug)
      .then(r => { setEvent(r.data); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [slug, schoolApiBase]);

  if (loading) return <Spinner />;

  if (notFound || !event) {
    return (
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: DARK, marginBottom: '1rem' }}>Event Not Found</h2>
        <Link to="/school-life" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: BLUE, textDecoration: 'none' }}>
          <ArrowLeft style={{ width: 16, height: 16 }} /> Back to School Life
        </Link>
      </div>
    );
  }

  const paragraphs = event.description.split('\n').filter(p => p.trim());

  const dateStr = (() => {
    const d = new Date(event.date);
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  })();

  return (
    <div className="fade-up" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* ── Hero ── */}
      <div style={{
        background: `linear-gradient(135deg, ${DARK} 0%, #013a63 100%)`,
        padding: '3.5rem 1.5rem 4rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {event.image_url && (
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `url(${event.image_url})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.18,
          }} />
        )}
        <div style={{ maxWidth: 780, margin: '0 auto', position: 'relative' }}>
          <Link
            to="/school-life"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.65)', fontSize: 13, fontWeight: 600, textDecoration: 'none', marginBottom: '1.75rem' }}
          >
            <ArrowLeft style={{ width: 15, height: 15 }} /> Back to School Life
          </Link>

          <span style={{ display: 'inline-block', backgroundColor: T, color: '#fff', fontSize: 11, fontWeight: 800, letterSpacing: '0.07em', textTransform: 'uppercase', borderRadius: 999, padding: '3px 12px', marginBottom: '1rem' }}>
            Event
          </span>

          <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 900, color: '#fff', lineHeight: 1.25, marginBottom: '1.5rem', letterSpacing: '-0.01em' }}>
            {event.title}
          </h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: T, fontSize: 13, fontWeight: 600 }}>
              <Calendar style={{ width: 14, height: 14 }} />
              {dateStr}
            </span>
            {event.time && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 500 }}>
                <Clock style={{ width: 14, height: 14 }} />
                {event.time}
              </span>
            )}
            {event.location && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 500 }}>
                <MapPin style={{ width: 14, height: 14 }} />
                {event.location}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Banner Image ── */}
      {event.image_url && (
        <div style={{ background: '#f1f5f9' }}>
          <div style={{ maxWidth: 780, margin: '0 auto', padding: '0 1.5rem' }}>
            <img
              src={event.image_url}
              alt={event.title}
              style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: '0 0 16px 16px', display: 'block' }}
            />
          </div>
        </div>
      )}

      {/* ── Details Card ── */}
      <div style={{ background: '#f8fafc', minHeight: '40vh', padding: '3rem 1.5rem 5rem' }}>
        <div style={{ maxWidth: 780, margin: '0 auto' }}>

          {/* Quick-info pill row */}
          {(event.time || event.location) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: '2.5rem' }}>
              {event.time && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#e0f4fc', borderRadius: 999, padding: '8px 16px', fontSize: 13, fontWeight: 600, color: DARK }}>
                  <Clock style={{ width: 14, height: 14, color: BLUE }} />
                  {event.time}
                </div>
              )}
              {event.location && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#e0f4fc', borderRadius: 999, padding: '8px 16px', fontSize: 13, fontWeight: 600, color: DARK }}>
                  <MapPin style={{ width: 14, height: 14, color: BLUE }} />
                  {event.location}
                </div>
              )}
            </div>
          )}

          {/* Divider */}
          <div style={{ width: 48, height: 4, backgroundColor: T, borderRadius: 999, marginBottom: '2.5rem' }} />

          {/* Description paragraphs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {paragraphs.map((para, i) => (
              <p key={i} style={{ fontSize: '1.0625rem', lineHeight: 1.85, color: '#334155', margin: 0 }}>
                {para}
              </p>
            ))}
          </div>

          {/* Footer */}
          <div style={{ marginTop: '3.5rem', paddingTop: '2rem', borderTop: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <Link
              to="/school-life"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14, color: BLUE, textDecoration: 'none', padding: '10px 20px', background: '#e0f4fc', borderRadius: 9 }}
            >
              <ArrowLeft style={{ width: 15, height: 15 }} /> Back to School Life
            </Link>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>
              Torrential Academy · Events
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
