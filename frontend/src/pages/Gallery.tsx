import { useState, useEffect } from 'react';
import { getGallery } from '../api';
import type { GalleryCategory, GalleryImage } from '../types';

export default function Gallery() {
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [activeCat, setActiveCat] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    getGallery().then(r => { setCategories(r.data.categories); setImages(r.data.images); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filterCategory = (id: number | null) => {
    setActiveCat(id);
    setLoading(true);
    getGallery(id ?? undefined).then(r => { setImages(r.data.images); setLoading(false); }).catch(() => setLoading(false));
  };

  return (
    <div className="page-transition">
      {/* Hero */}
      <div className="py-20 px-4 text-white" style={{ background: 'linear-gradient(135deg, #1e2a2a 0%, #0a524a 100%)' }}>
        <div className="max-w-4xl mx-auto">
          <h1 className="font-black text-4xl md:text-5xl mb-4">Photo Gallery</h1>
          <p className="text-lg" style={{ color: 'rgba(255,255,255,0.8)' }}>A glimpse into the life and activities at Excellence &amp; Development School.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Filter tabs */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-10">
            <button onClick={() => filterCategory(null)}
                    className="px-5 py-2 rounded-full text-sm font-bold transition-all"
                    style={activeCat === null ? { background: '#1e2a2a', color: '#fff' } : { background: '#f8faf9', color: '#555', border: '1px solid #e2e8f0' }}>
              All
            </button>
            {categories.map(cat => (
              <button key={cat.id} onClick={() => filterCategory(cat.id)}
                      className="px-5 py-2 rounded-full text-sm font-bold transition-all"
                      style={activeCat === cat.id ? { background: '#6fbfb8', color: '#1e2a2a' } : { background: '#f8faf9', color: '#555', border: '1px solid #e2e8f0' }}>
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64" style={{ color: '#6fbfb8' }}><div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: '#6fbfb8', borderTopColor: 'transparent' }} /></div>
        ) : images.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map(img => (
              <div key={img.id} className="relative group rounded-xl overflow-hidden cursor-pointer"
                   style={{ height: 220 }}
                   onClick={() => setLightbox(img.image)}>
                <img src={img.image} alt={img.title || 'Gallery image'} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
                {img.title && (
                  <div className="absolute inset-x-0 bottom-0 px-3 py-2 translate-y-full group-hover:translate-y-0 transition-transform"
                       style={{ background: 'linear-gradient(0deg,rgba(30,42,42,0.9),transparent)' }}>
                    <p className="text-white text-xs font-medium">{img.title}</p>
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                     style={{ background: 'rgba(30,42,42,0.5)' }}>
                  <span className="text-white text-2xl">🔍</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16" style={{ color: '#999' }}>
            <p className="text-lg">No images found.</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
             style={{ backgroundColor: 'rgba(0,0,0,0.92)' }}
             onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Gallery" className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain" />
          <button className="absolute top-5 right-5 text-white text-3xl font-bold" onClick={() => setLightbox(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
