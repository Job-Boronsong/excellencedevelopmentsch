import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getNewsDetail } from '../api';
import { ArrowLeft, Calendar } from 'lucide-react';
import type { News } from '../types';

export default function NewsDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<News | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    getNewsDetail(slug)
      .then(r => { setPost(r.data); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [slug]);

  if (loading) return <div className="flex items-center justify-center h-64" style={{ color: '#6fbfb8' }}><div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: '#6fbfb8', borderTopColor: 'transparent' }} /></div>;
  if (notFound || !post) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <h2 className="text-2xl font-bold mb-4" style={{ color: '#1e2a2a' }}>Article Not Found</h2>
      <Link to="/news" className="inline-flex items-center gap-2 font-bold" style={{ color: '#6fbfb8' }}><ArrowLeft className="w-4 h-4" /> Back to News</Link>
    </div>
  );

  return (
    <div className="page-transition">
      <div className="py-16 px-4 text-white" style={{ background: 'linear-gradient(135deg, #1e2a2a 0%, #0a524a 100%)' }}>
        <div className="max-w-3xl mx-auto">
          <Link to="/news" className="inline-flex items-center gap-2 text-sm font-medium mb-6 transition-colors"
                style={{ color: 'rgba(255,255,255,0.7)' }}>
            <ArrowLeft className="w-4 h-4" /> Back to News
          </Link>
          <h1 className="font-black text-3xl md:text-4xl mb-4">{post.title}</h1>
          <p className="flex items-center gap-2 text-sm" style={{ color: '#6fbfb8' }}>
            <Calendar className="w-4 h-4" />
            {new Date(post.published).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-14">
        <div className="prose max-w-none text-base leading-relaxed" style={{ color: '#444' }}>
          {post.content.split('\n').map((p, i) => p.trim() && <p key={i} className="mb-5">{p}</p>)}
        </div>
        <div className="mt-12 pt-8 border-t" style={{ borderColor: '#e2e8f0' }}>
          <Link to="/news" className="inline-flex items-center gap-2 font-bold" style={{ color: '#6fbfb8' }}>
            <ArrowLeft className="w-4 h-4" /> Back to All News
          </Link>
        </div>
      </div>
    </div>
  );
}
