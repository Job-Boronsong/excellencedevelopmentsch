import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getNews } from '../api';
import { ArrowRight, Calendar } from 'lucide-react';
import type { News as NewsType, Event } from '../types';

const T = '#0d9488';
const DARK = '#0f2020';

function formatDate(d: string, opts: Intl.DateTimeFormatOptions) {
  return new Date(d).toLocaleDateString('en-GB', opts);
}

function Spinner() {
  return <div className="flex items-center justify-center h-64"><div className="spinner" /></div>;
}

export default function News() {
  const [posts, setPosts] = useState<NewsType[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getNews()
      .then(r => { setPosts(r.data.posts || []); setEvents(r.data.events || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const featured = posts.find(p => p.is_featured);
  const rest = posts.filter(p => !p.is_featured);

  return (
    <div className="fade-up">
      {/* Hero */}
      <div className="py-16 px-4 text-white" style={{ background: `linear-gradient(135deg, ${DARK} 0%, #1a3a3a 100%)` }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: T }}>Stay Informed</p>
          <h1 className="text-4xl md:text-5xl font-black mb-4">News &amp; Events</h1>
          <p className="text-lg max-w-xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
            The latest happenings, announcements, and upcoming events at Excellence &amp; Development School.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid lg:grid-cols-3 gap-10">

          {/* News list */}
          <div className="lg:col-span-2 space-y-6">

            {featured && (
              <div className="rounded-xl border border-gray-100 bg-white overflow-hidden">
                <div className="p-7">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-4 text-white" style={{ backgroundColor: T }}>Featured</span>
                  <p className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(featured.published, { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                  <h2 className="text-2xl font-black text-gray-900 mb-3">{featured.title}</h2>
                  <p className="text-sm text-gray-600 leading-relaxed mb-5">{featured.content.slice(0, 220)}…</p>
                  <Link to={`/news/${featured.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: T }}>
                    Read Full Story <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}

            {rest.length > 0 && (
              <div className="grid sm:grid-cols-2 gap-5">
                {rest.map(post => (
                  <Link
                    key={post.id}
                    to={`/news/${post.slug}`}
                    className="block rounded-xl border border-gray-100 bg-white p-6 hover:shadow-md transition-shadow"
                  >
                    <p className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(post.published, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                    <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{post.title}</h3>
                    <p className="text-sm text-gray-500 line-clamp-3">{post.content}</p>
                    <span className="inline-flex items-center gap-1 mt-4 text-xs font-semibold" style={{ color: T }}>
                      Read More <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>
                ))}
              </div>
            )}

            {posts.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <p className="text-lg">No news posts yet. Check back soon!</p>
              </div>
            )}
          </div>

          {/* Events sidebar */}
          <div className="lg:col-span-1">
            <div className="rounded-xl p-6 sticky top-24" style={{ background: '#f8fafb' }}>
              <h3 className="font-bold text-gray-900 mb-5">Upcoming Events</h3>
              {events.length > 0 ? (
                <div className="space-y-5">
                  {events.map(ev => (
                    <div key={ev.id} className="flex gap-4">
                      <div
                        className="w-14 h-14 rounded-xl flex flex-col items-center justify-center flex-shrink-0 text-white"
                        style={{ backgroundColor: DARK }}
                      >
                        <span className="text-[10px] font-bold uppercase" style={{ color: T }}>
                          {formatDate(ev.date, { month: 'short' })}
                        </span>
                        <span className="text-xl font-black">{new Date(ev.date).getDate()}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-gray-900 mb-0.5">{ev.title}</h4>
                        {ev.description && (
                          <p className="text-xs text-gray-500 leading-relaxed">{ev.description.slice(0, 90)}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic">No upcoming events scheduled.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
