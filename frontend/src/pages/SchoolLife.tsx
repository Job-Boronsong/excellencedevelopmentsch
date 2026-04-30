import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getSchoolLife } from '../api';
import { useTenant } from '../contexts/TenantContext';
import { Calendar, MapPin, Clock } from 'lucide-react';
import type { GalleryCategory, Event } from '../types';

export default function SchoolLife() {
  const { schoolApiBase } = useTenant();
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    getSchoolLife(schoolApiBase).then(r => { setCategories(r.data.categories); setEvents(r.data.events); setLoading(false); })
      .catch(() => setLoading(false));
  }, [schoolApiBase]);

  if (loading) return <div className="flex items-center justify-center h-64" style={{ color: '#0096c7' }}><div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: '#0096c7', borderTopColor: 'transparent' }} /></div>;

  return (
    <div className="page-transition">
      {/* Hero */}
      <div className="py-20 px-4 text-white" style={{ background: 'linear-gradient(135deg, #012a4a 0%, #0096c7 100%)' }}>
        <div className="max-w-4xl mx-auto">
          <h1 className="font-black text-4xl md:text-5xl mb-4">School Life</h1>
          <p className="text-lg" style={{ color: 'rgba(255,255,255,0.85)' }}>Explore the vibrant life at Torrential Academy — events, sports, arts, and more.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16 space-y-16">

        {/* Events */}
        {events.length > 0 && (
          <section>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#0096c7' }}>Calendar</p>
            <h2 className="font-black text-3xl mb-8" style={{ color: '#012a4a' }}>Upcoming Events</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map(ev => (
                <div key={ev.id} className="rounded-2xl overflow-hidden border flex flex-col" style={{ borderColor: '#e2e8f0', background: '#fff' }}>
                  {/* Date header */}
                  <div className="flex items-center gap-4 px-6 py-4" style={{ background: '#012a4a' }}>
                    <div className="text-center w-14 h-14 rounded-xl flex flex-col items-center justify-center flex-shrink-0"
                         style={{ background: 'rgba(0,150,199,0.2)' }}>
                      <span className="text-xs font-bold uppercase" style={{ color: '#0096c7' }}>
                        {new Date(ev.date).toLocaleDateString('en-GB', { month: 'short' })}
                      </span>
                      <span className="text-xl font-black text-white">{new Date(ev.date).getDate()}</span>
                    </div>
                    <h5 className="text-white font-bold leading-snug">{ev.title}</h5>
                  </div>

                  {/* Body */}
                  <div className="px-6 py-4 flex flex-col gap-2 flex-1">
                    {ev.time && (
                      <div className="flex items-center gap-2 text-sm" style={{ color: '#555' }}>
                        <Clock className="w-4 h-4 flex-shrink-0" style={{ color: '#0096c7' }} />
                        <span>{ev.time}</span>
                      </div>
                    )}
                    {ev.location && (
                      <div className="flex items-center gap-2 text-sm" style={{ color: '#555' }}>
                        <MapPin className="w-4 h-4 flex-shrink-0" style={{ color: '#0096c7' }} />
                        <span>{ev.location}</span>
                      </div>
                    )}
                    {ev.description && (
                      <p className="text-sm leading-relaxed mt-1" style={{ color: '#666' }}>
                        {ev.description.slice(0, 100)}{ev.description.length > 100 ? '…' : ''}
                      </p>
                    )}
                    {ev.slug && (
                      <div className="mt-auto pt-3">
                        <Link
                          to={`/school-life/events/${ev.slug}`}
                          className="inline-flex items-center gap-1 text-sm font-semibold transition-colors"
                          style={{ color: '#0096c7' }}
                        >
                          More details →
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Gallery by category */}
        {categories.map(cat => cat.images.length > 0 && (
          <section key={cat.id}>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#0096c7' }}>{cat.name}</p>
            {cat.description && <p className="text-sm mb-6" style={{ color: '#666' }}>{cat.description}</p>}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {cat.images.map(img => (
                <div key={img.id} className="relative group rounded-xl overflow-hidden cursor-pointer"
                     style={{ height: 200 }}
                     onClick={() => setLightbox(img.image)}>
                  <img src={img.image} alt={img.title || cat.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                       style={{ background: 'rgba(1,42,74,0.65)', backdropFilter: 'blur(2px)' }}>
                    <span className="text-white font-bold text-sm">View</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {categories.length === 0 && events.length === 0 && (
          <div className="text-center py-16" style={{ color: '#999' }}>
            <Calendar className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg">School life content coming soon.</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
             style={{ backgroundColor: 'rgba(0,0,0,0.9)' }}
             onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Gallery" className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain" />
        </div>
      )}
    </div>
  );
}
