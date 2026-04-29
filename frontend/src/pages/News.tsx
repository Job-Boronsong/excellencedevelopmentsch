import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getNews } from '../api';
import { ArrowRight, Calendar } from 'lucide-react';
import type { News as NewsType, Event } from '../types';

export default function News() {
  const [posts, setPosts] = useState<NewsType[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getNews().then(r => { setPosts(r.data.posts); setEvents(r.data.events); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64" style={{ color: '#6fbfb8' }}><div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: '#6fbfb8', borderTopColor: 'transparent' }} /></div>;

  const featured = posts.find(p => p.is_featured);
  const rest = posts.filter(p => !p.is_featured);

  return (
    <div className="page-transition">
      {/* Hero */}
      <div className="py-20 px-4 text-white" style={{ background: 'linear-gradient(135deg, #1e2a2a 0%, #0a524a 100%)' }}>
        <div className="max-w-4xl mx-auto">
          <h1 className="font-black text-4xl md:text-5xl mb-4">News &amp; Events</h1>
          <p className="text-lg" style={{ color: 'rgba(255,255,255,0.8)' }}>Stay up to date with the latest happenings at Excellence &amp; Development School.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-3 gap-10">

          {/* News list */}
          <div className="lg:col-span-2 space-y-8">
            {featured && (
              <div className="rounded-2xl overflow-hidden shadow-md" style={{ background: '#fff' }}>
                <div className="p-8">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-4"
                        style={{ background: 'rgba(111,191,184,0.15)', color: '#0f766e' }}>Featured</span>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-2 flex items-center gap-2" style={{ color: '#6fbfb8' }}>
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(featured.published).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                  <h2 className="font-black text-2xl mb-3" style={{ color: '#1e2a2a' }}>{featured.title}</h2>
                  <p className="text-sm leading-relaxed mb-5" style={{ color: '#555' }}>{featured.content.slice(0, 200)}...</p>
                  <Link to={`/news/${featured.slug}`} className="inline-flex items-center gap-2 font-bold text-sm"
                        style={{ color: '#6fbfb8' }}>
                    Read Full Story <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {rest.map(post => (
                <div key={post.id} className="rounded-2xl p-6 border transition-all duration-300"
                     style={{ background: '#fff', borderColor: '#e2e8f0' }}
                     onMouseEnter={e => { (e.currentTarget).style.transform = 'translateY(-4px)'; (e.currentTarget).style.boxShadow = '0 12px 30px rgba(0,0,0,0.08)'; }}
                     onMouseLeave={e => { (e.currentTarget).style.transform = ''; (e.currentTarget).style.boxShadow = ''; }}>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-2 flex items-center gap-2" style={{ color: '#6fbfb8' }}>
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(post.published).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <h5 className="font-bold mb-2" style={{ color: '#1e2a2a' }}>{post.title}</h5>
                  <p className="text-sm leading-relaxed mb-4" style={{ color: '#555' }}>{post.content.slice(0, 100)}...</p>
                  <Link to={`/news/${post.slug}`} className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide"
                        style={{ color: '#6fbfb8' }}>
                    Read More <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>

            {posts.length === 0 && (
              <div className="text-center py-16" style={{ color: '#999' }}>
                <p className="text-lg">No news posts available yet.</p>
              </div>
            )}
          </div>

          {/* Events sidebar */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl p-6 sticky top-28" style={{ background: '#f8faf9' }}>
              <h3 className="font-bold text-lg mb-5" style={{ color: '#1e2a2a' }}>Upcoming Events</h3>
              {events.length > 0 ? (
                <div className="space-y-4">
                  {events.map(ev => (
                    <div key={ev.id} className="flex gap-4 pb-4 border-b" style={{ borderColor: '#e2e8f0' }}>
                      <div className="flex-shrink-0 text-center w-14 h-14 rounded-xl flex flex-col items-center justify-center"
                           style={{ background: '#1e2a2a' }}>
                        <span className="text-xs font-bold uppercase" style={{ color: '#6fbfb8' }}>
                          {new Date(ev.date).toLocaleDateString('en-GB', { month: 'short' })}
                        </span>
                        <span className="text-xl font-black text-white">
                          {new Date(ev.date).getDate()}
                        </span>
                      </div>
                      <div>
                        <h5 className="font-bold text-sm mb-1" style={{ color: '#1e2a2a' }}>{ev.title}</h5>
                        {ev.description && <p className="text-xs leading-relaxed" style={{ color: '#666' }}>{ev.description.slice(0, 80)}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm italic" style={{ color: '#999' }}>No upcoming events.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
