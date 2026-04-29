import { useState, useEffect } from 'react';
import { getGallery } from '../api';
import { X } from 'lucide-react';
import type { GalleryCategory, GalleryImage } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';

function Spinner() {
  return <div className="flex items-center justify-center h-64"><div className="spinner" /></div>;
}

export default function Gallery() {
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<GalleryImage | null>(null);

  useEffect(() => {
    getGallery()
      .then(r => { setCategories(r.data.categories || []); setImages(r.data.images || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filter = (id: number | null) => {
    setActive(id);
    setLoading(true);
    getGallery(id ?? undefined)
      .then(r => { setImages(r.data.images || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  return (
    <div className="fade-up">
      {/* Hero */}
      <div className="py-16 px-4 text-white" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)` }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: T }}>Our World</p>
          <h1 className="text-4xl md:text-5xl font-black mb-4">Photo Gallery</h1>
          <p className="text-lg max-w-xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
            A glimpse into the vibrant life, activities, and community at Excellence &amp; Development School.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">

        {/* Filter tabs */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2.5 mb-10">
            <button
              onClick={() => filter(null)}
              className="px-5 py-2 rounded-full text-sm font-semibold transition-colors"
              style={
                active === null
                  ? { backgroundColor: DARK, color: '#fff' }
                  : { backgroundColor: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb' }
              }
            >
              All Photos
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => filter(cat.id)}
                className="px-5 py-2 rounded-full text-sm font-semibold transition-colors"
                style={
                  active === cat.id
                    ? { backgroundColor: T, color: '#fff' }
                    : { backgroundColor: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb' }
                }
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <Spinner />
        ) : images.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {images.map(img => (
              <button
                key={img.id}
                className="relative group rounded-xl overflow-hidden focus:outline-none"
                style={{ height: 220 }}
                onClick={() => setLightbox(img)}
              >
                <img
                  src={img.image}
                  alt={img.title || 'Gallery'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end" style={{ background: 'linear-gradient(0deg,rgba(15,32,32,0.75) 0%,transparent 60%)' }}>
                  {img.title && <p className="text-white text-xs font-medium p-3">{img.title}</p>}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg">No images found in this category.</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.93)' }}
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-5 right-5 w-10 h-10 flex items-center justify-center rounded-full text-white"
            style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
            onClick={() => setLightbox(null)}
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightbox.image}
            alt={lightbox.title || 'Gallery'}
            className="max-h-[88vh] max-w-[90vw] rounded-xl object-contain"
            onClick={e => e.stopPropagation()}
          />
          {lightbox.title && (
            <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white text-sm font-medium bg-black/50 px-4 py-2 rounded-full">
              {lightbox.title}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
