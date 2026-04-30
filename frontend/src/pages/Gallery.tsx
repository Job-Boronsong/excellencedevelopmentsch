import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getGallery } from '../api';
import { useTenant } from '../contexts/TenantContext';
import { X, ChevronRight, ChevronLeft, Images } from 'lucide-react';
import type { GalleryCategory, GalleryImage } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';
const WRAP = { maxWidth: '1100px', margin: '0 auto' } as const;

function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '30vh' }}>
      <div className="spinner" />
    </div>
  );
}

export default function Gallery() {
  const { schoolApiBase } = useTenant();
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    getGallery(schoolApiBase)
      .then(r => { setCategories(r.data.categories || []); setImages(r.data.images || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [schoolApiBase]);

  const filter = (id: number | null) => {
    setActiveId(id);
    setFilterLoading(true);
    getGallery(schoolApiBase, id ?? undefined)
      .then(r => { setImages(r.data.images || []); setFilterLoading(false); })
      .catch(() => setFilterLoading(false));
  };

  const openLightbox = (idx: number) => setLightboxIdx(idx);
  const closeLightbox = () => setLightboxIdx(null);
  const prevImg = () => setLightboxIdx(i => (i !== null && i > 0 ? i - 1 : i));
  const nextImg = () => setLightboxIdx(i => (i !== null && i < images.length - 1 ? i + 1 : i));

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prevImg();
    if (e.key === 'ArrowRight') nextImg();
  };

  if (loading) return <Spinner />;

  return (
    <div className="fade-up" onKeyDown={handleKey} tabIndex={-1}>

      {/* ══════════ HERO ══════════ */}
      <section style={{ background: `linear-gradient(135deg, ${DARK} 0%, #0a1a1a 60%, #122828 100%)`, paddingTop: '5rem', paddingBottom: '5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '380px', height: '380px', borderRadius: '50%', border: '1px solid rgba(13,148,136,0.12)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(13,148,136,0.07) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

        <div className="rw" style={{ ...WRAP, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.4)' }} className="hover:text-white transition-colors">Home</Link>
            <ChevronRight style={{ width: 14, height: 14 }} />
            <span style={{ color: T }}>Gallery</span>
          </div>

          <div className="rg-hero resp-gap" style={{ alignItems: 'center' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(13,148,136,0.12)', border: '1px solid rgba(13,148,136,0.25)', borderRadius: '999px', padding: '0.35rem 1rem', marginBottom: '1.5rem' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: T, display: 'inline-block' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, color: T, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Our World</span>
              </div>
              <h1 className="hero-title" style={{ fontSize: '3.5rem', fontWeight: 900, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
                Photo<br /><span style={{ color: T }}>Gallery</span>
              </h1>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, maxWidth: '420px' }}>
                A glimpse into the vibrant life, activities, and community at Torrential Academy.
              </p>
            </div>

            <div className="rg4" style={{ gap: '1rem' }}>
              {[
                { n: images.length || '0', label: 'Photos' },
                { n: categories.length || '0', label: 'Categories' },
                { n: '❤', label: 'Made with Love' },
                { n: '✦', label: 'School Memories' },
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

      {/* ══════════ GALLERY ══════════ */}
      <section style={{ backgroundColor: '#f8fafb', paddingTop: '4rem', paddingBottom: '5rem' }}>
        <div className="rw" style={WRAP}>

          {/* Filter tabs */}
          {categories.length > 0 && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
              <button
                onClick={() => filter(null)}
                style={{ padding: '0.6rem 1.4rem', borderRadius: '999px', border: 'none', fontWeight: 700, fontSize: '14px', cursor: 'pointer', backgroundColor: activeId === null ? DARK : '#fff', color: activeId === null ? '#fff' : '#374151', boxShadow: activeId === null ? `0 4px 14px rgba(15,32,32,0.25)` : '0 1px 4px rgba(0,0,0,0.08)', transition: 'all 0.2s' }}
              >
                All Photos
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => filter(cat.id)}
                  style={{ padding: '0.6rem 1.4rem', borderRadius: '999px', border: 'none', fontWeight: 700, fontSize: '14px', cursor: 'pointer', backgroundColor: activeId === cat.id ? T : '#fff', color: activeId === cat.id ? '#fff' : '#374151', boxShadow: activeId === cat.id ? `0 4px 14px rgba(13,148,136,0.3)` : '0 1px 4px rgba(0,0,0,0.08)', transition: 'all 0.2s' }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {/* Grid */}
          {filterLoading ? (
            <Spinner />
          ) : images.length > 0 ? (
            <div className="rg3" style={{ gap: '1rem' }}>
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => openLightbox(idx)}
                  style={{ position: 'relative', height: idx % 5 === 0 ? '280px' : '220px', borderRadius: '16px', overflow: 'hidden', border: 'none', padding: 0, cursor: 'pointer', display: 'block', width: '100%' }}
                >
                  <img
                    src={img.image}
                    alt={img.title || 'Gallery'}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                    loading="lazy"
                    onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.06)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(15,32,32,0.8) 0%, transparent 55%)', opacity: 0, transition: 'opacity 0.3s' }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
                  >
                    {img.title && (
                      <p style={{ position: 'absolute', bottom: '0.875rem', left: '0.875rem', right: '0.875rem', color: '#fff', fontSize: '13px', fontWeight: 600, textAlign: 'left' }}>{img.title}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '5rem 0', color: '#9ca3af' }}>
              <Images style={{ width: 48, height: 48, margin: '0 auto 1rem', opacity: 0.3 }} />
              <p style={{ fontSize: '16px' }}>No images found in this category.</p>
            </div>
          )}

        </div>
      </section>

      {/* ══════════ LIGHTBOX ══════════ */}
      {lightboxIdx !== null && images[lightboxIdx] && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.95)', padding: '1.5rem' }}
          onClick={closeLightbox}
        >
          {/* Close */}
          <button
            onClick={closeLightbox}
            style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', width: '44px', height: '44px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
          >
            <X style={{ width: 20, height: 20 }} />
          </button>

          {/* Prev */}
          {lightboxIdx > 0 && (
            <button
              onClick={e => { e.stopPropagation(); prevImg(); }}
              style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
            >
              <ChevronLeft style={{ width: 22, height: 22 }} />
            </button>
          )}

          {/* Image */}
          <img
            src={images[lightboxIdx].image}
            alt={images[lightboxIdx].title || 'Gallery'}
            style={{ maxHeight: '88vh', maxWidth: '88vw', borderRadius: '16px', objectFit: 'contain' }}
            onClick={e => e.stopPropagation()}
          />

          {/* Next */}
          {lightboxIdx < images.length - 1 && (
            <button
              onClick={e => { e.stopPropagation(); nextImg(); }}
              style={{ position: 'absolute', right: '1.25rem', top: '50%', transform: 'translateY(-50%)', width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
            >
              <ChevronRight style={{ width: 22, height: 22 }} />
            </button>
          )}

          {/* Caption + counter */}
          <div style={{ position: 'absolute', bottom: '1.5rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {images[lightboxIdx].title && (
              <span style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: '#fff', fontSize: '13px', fontWeight: 600, padding: '0.35rem 1rem', borderRadius: '999px' }}>
                {images[lightboxIdx].title}
              </span>
            )}
            <span style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: 'rgba(255,255,255,0.6)', fontSize: '12px', padding: '0.35rem 0.875rem', borderRadius: '999px' }}>
              {lightboxIdx + 1} / {images.length}
            </span>
          </div>
        </div>
      )}

    </div>
  );
}
